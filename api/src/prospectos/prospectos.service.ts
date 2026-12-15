import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { UsuarioToken } from '../auth/roles';
import { formatearNit } from '../comun/nit';
import { aJson } from '../comun/json';
import { PrismaService } from '../prisma/prisma.service';
import { CrearActividadDto } from '../clientes/dto/cliente.dto';
import { ActualizarProspectoDto, ConvertirProspectoDto, CrearProspectoDto, ProspectoWebDto } from './dto/prospecto.dto';

const ABIERTOS = ['NUEVO', 'CONTACTADO', 'CALIFICADO'] as const;
const NOMBRE_LINEA: Record<string, string> = {
  CENTRALES: 'Central telefónica', CABLEADO: 'Cableado estructurado', NETWORKING: 'Networking', WIFI: 'Solución WiFi',
  VIDEOVIGILANCIA: 'Videovigilancia', INTERNET: 'Internet', COMPUTO: 'Equipo de cómputo',
};

export interface FiltrosProspectos {
  estado?: string;
  buscar?: string;
  vendedorId?: number;
}

// Prospectos: desde el primer contacto hasta convertirse en cliente (RF-09 a RF-13)
@Injectable()
export class ProspectosService {
  constructor(private readonly prisma: PrismaService) {}

  // El vendedor ve los suyos y los que aún no tienen dueño; gerencia ve todos
  private alcance(usuario: UsuarioToken): Prisma.ProspectoWhereInput {
    return usuario.rol === 'VENDEDOR' ? { OR: [{ vendedorId: usuario.sub }, { vendedorId: null }] } : {};
  }

  async listar(usuario: UsuarioToken, f: FiltrosProspectos) {
    const where: Prisma.ProspectoWhereInput = {
      AND: [
        this.alcance(usuario),
        f.estado === 'ABIERTOS' ? { estado: { in: [...ABIERTOS] } } : f.estado ? { estado: f.estado as never } : {},
        f.vendedorId && usuario.rol !== 'VENDEDOR' ? { vendedorId: f.vendedorId } : {},
        f.buscar
          ? {
              OR: [
                { nombre: { contains: f.buscar, mode: 'insensitive' } },
                { empresa: { contains: f.buscar, mode: 'insensitive' } },
                { correo: { contains: f.buscar, mode: 'insensitive' } },
                { telefono: { contains: f.buscar } },
              ],
            }
          : {},
      ],
    };
    const [prospectos, conteo] = await Promise.all([
      this.prisma.prospecto.findMany({ where, include: { vendedor: { select: { id: true, nombre: true } } }, orderBy: { createdAt: 'desc' } }),
      this.prisma.prospecto.groupBy({ by: ['estado'], where: this.alcance(usuario), _count: { _all: true } }),
    ]);
    const porEstado = Object.fromEntries(conteo.map((c) => [c.estado, c._count._all]));
    return { prospectos, porEstado };
  }

  async obtener(id: number, usuario: UsuarioToken) {
    const prospecto = await this.verificarAcceso(id, usuario);
    const [vendedor, actividades] = await Promise.all([
      prospecto.vendedorId ? this.prisma.usuario.findUnique({ where: { id: prospecto.vendedorId }, select: { id: true, nombre: true } }) : null,
      this.prisma.actividad.findMany({
        where: { entidadTipo: 'prospecto', entidadId: id },
        include: { usuario: { select: { nombre: true } } },
        orderBy: { fecha: 'desc' },
      }),
    ]);
    return { ...prospecto, vendedor, actividades };
  }

  async crear(dto: CrearProspectoDto, usuario: UsuarioToken) {
    if (!dto.correo && !dto.telefono) throw new BadRequestException('Escribe al menos un correo o un teléfono');
    const vendedorId = usuario.rol === 'VENDEDOR' || !dto.vendedorId ? usuario.sub : await this.validarVendedor(dto.vendedorId);
    const prospecto = await this.prisma.prospecto.create({ data: { ...dto, nombre: dto.nombre.trim(), vendedorId } });
    await this.auditar(usuario.sub, 'CREAR', prospecto.id, { origen: dto.origen });
    return prospecto;
  }

  // RF-09: llega desde el formulario del sitio web y se asigna solo (RF-11)
  async crearDesdeWeb(dto: ProspectoWebDto) {
    const vendedorId = await this.vendedorConMenosCarga();
    const prospecto = await this.prisma.prospecto.create({
      data: {
        nombre: dto.nombre.trim(),
        correo: dto.correo.trim().toLowerCase(),
        telefono: dto.telefono.trim(),
        empresa: dto.empresa?.trim() || null,
        mensaje: dto.mensaje?.trim() || null,
        servicioInteres: dto.servicio ?? null,
        origen: 'SITIO_WEB',
        vendedorId,
      },
    });
    await this.auditar(null, 'CREAR_WEB', prospecto.id, { servicio: dto.servicio ?? null });
    return prospecto;
  }

  async actualizar(id: number, dto: ActualizarProspectoDto, usuario: UsuarioToken) {
    const actual = await this.verificarAcceso(id, usuario);
    if (actual.estado === 'CONVERTIDO') throw new BadRequestException('Este prospecto ya es cliente; edita la ficha del cliente');

    const datos: Prisma.ProspectoUncheckedUpdateInput = { ...dto };
    if (dto.vendedorId !== undefined) {
      if (usuario.rol === 'VENDEDOR') throw new BadRequestException('Solo gerencia puede reasignar prospectos');
      datos.vendedorId = await this.validarVendedor(dto.vendedorId);
    }
    // Un vendedor que trabaja un prospecto sin dueño se lo queda
    if (usuario.rol === 'VENDEDOR' && actual.vendedorId === null) datos.vendedorId = usuario.sub;

    const prospecto = await this.prisma.prospecto.update({ where: { id }, data: datos });
    await this.auditar(usuario.sub, 'ACTUALIZAR', id, dto);
    return prospecto;
  }

  // RF-13: crea el cliente (o usa uno existente), pasa el historial y abre una oportunidad
  async convertir(id: number, dto: ConvertirProspectoDto, usuario: UsuarioToken) {
    const p = await this.verificarAcceso(id, usuario);
    if (p.estado === 'CONVERTIDO') throw new ConflictException('Este prospecto ya fue convertido');
    if (p.estado === 'DESCARTADO') throw new BadRequestException('Reactiva el prospecto antes de convertirlo');

    const vendedorId = usuario.rol === 'VENDEDOR' ? usuario.sub : (p.vendedorId ?? usuario.sub);
    const contacto = { nombre: p.nombre, correo: p.correo, telefono: p.telefono };

    let clienteId: number;
    if (dto.clienteExistenteId) {
      const existente = await this.prisma.cliente.findFirst({
        where: { id: dto.clienteExistenteId, deletedAt: null, ...(usuario.rol === 'VENDEDOR' && { vendedorId: usuario.sub }) },
      });
      if (!existente) throw new NotFoundException('Cliente no encontrado');
      clienteId = existente.id;
    } else {
      if (!dto.razonSocial || !dto.nit) throw new BadRequestException('Escribe la razón social y el NIT del nuevo cliente');
      const nit = formatearNit(dto.nit);
      const repetido = await this.prisma.cliente.findUnique({ where: { nit } });
      if (repetido) {
        throw new ConflictException({
          message: `Ya existe un cliente con el NIT ${nit}: ${repetido.razonSocial}. Conviértelo a ese cliente.`,
          clienteId: repetido.deletedAt ? undefined : repetido.id,
        });
      }
      clienteId = -1; // se crea dentro de la transacción
      dto.nit = nit;
    }

    const crearOportunidad = dto.crearOportunidad ?? Boolean(p.servicioInteres);
    if (crearOportunidad && !p.servicioInteres) throw new BadRequestException('Indica el servicio de interés para abrir la oportunidad');

    const resultado = await this.prisma.$transaction(async (tx) => {
      if (clienteId === -1) {
        const cliente = await tx.cliente.create({
          data: {
            razonSocial: dto.razonSocial!.trim(),
            nit: dto.nit!,
            sector: dto.sector,
            telefono: p.telefono,
            vendedorId,
            contactos: { create: { ...contacto, principal: true } },
          },
        });
        clienteId = cliente.id;
      } else {
        const hayPrincipal = await tx.contacto.count({ where: { clienteId, principal: true } });
        await tx.contacto.create({ data: { ...contacto, clienteId, principal: hayPrincipal === 0 } });
      }

      const oportunidad = crearOportunidad
        ? await tx.oportunidad.create({
            data: {
              titulo: `${NOMBRE_LINEA[p.servicioInteres!]} · ${dto.razonSocial ?? p.empresa ?? p.nombre}`,
              lineaServicio: p.servicioInteres!,
              montoEstimado: dto.montoEstimado ?? 0,
              etapa: p.estado === 'CALIFICADO' ? 'CALIFICADA' : 'NUEVA',
              clienteId,
              vendedorId,
            },
          })
        : null;

      // El historial del prospecto pasa a la ficha del cliente
      await tx.actividad.updateMany({ where: { entidadTipo: 'prospecto', entidadId: id }, data: { entidadTipo: 'cliente', entidadId: clienteId } });
      await tx.actividad.create({
        data: {
          tipo: 'NOTA', completada: true, fecha: new Date(), usuarioId: usuario.sub, entidadTipo: 'cliente', entidadId: clienteId,
          notas: `Convertido desde prospecto (${p.origen === 'SITIO_WEB' ? 'sitio web' : p.origen.toLowerCase()}).${p.mensaje ? ` Mensaje original: ${p.mensaje}` : ''}`,
        },
      });
      await tx.prospecto.update({ where: { id }, data: { estado: 'CONVERTIDO', clienteId } });
      return { clienteId, oportunidadId: oportunidad?.id ?? null };
    });

    await this.auditar(usuario.sub, 'CONVERTIR', id, resultado);
    return resultado;
  }

  async agregarActividad(id: number, dto: CrearActividadDto, usuario: UsuarioToken) {
    const p = await this.verificarAcceso(id, usuario);
    // Registrar el primer contacto avanza el estado y, si no tenía dueño, lo toma el vendedor
    if (p.estado === 'NUEVO' || (usuario.rol === 'VENDEDOR' && p.vendedorId === null)) {
      await this.prisma.prospecto.update({
        where: { id },
        data: {
          ...(p.estado === 'NUEVO' && dto.tipo !== 'NOTA' && { estado: 'CONTACTADO' }),
          ...(usuario.rol === 'VENDEDOR' && p.vendedorId === null && { vendedorId: usuario.sub }),
        },
      });
    }
    return this.prisma.actividad.create({
      data: {
        tipo: dto.tipo, notas: dto.notas.trim(), fecha: dto.fecha ? new Date(dto.fecha) : new Date(), completada: true,
        usuarioId: usuario.sub, entidadTipo: 'prospecto', entidadId: id,
      },
      include: { usuario: { select: { nombre: true } } },
    });
  }

  // ---------- Ayudas internas ----------

  private async verificarAcceso(id: number, usuario: UsuarioToken) {
    const p = await this.prisma.prospecto.findFirst({ where: { id, ...this.alcance(usuario) } });
    if (!p) throw new NotFoundException('Prospecto no encontrado');
    return p;
  }

  private async validarVendedor(id: number) {
    const v = await this.prisma.usuario.findUnique({ where: { id } });
    if (!v || !v.activo || !['ADMIN', 'GERENTE', 'VENDEDOR'].includes(v.rol)) throw new BadRequestException('El vendedor asignado no es válido');
    return id;
  }

  // Reparte los prospectos de la web: va al vendedor activo con menos prospectos abiertos.
  // Si no hay vendedores, queda sin asignar para que gerencia lo reparta.
  private async vendedorConMenosCarga(): Promise<number | null> {
    const vendedores = await this.prisma.usuario.findMany({ where: { activo: true, rol: 'VENDEDOR' }, select: { id: true }, orderBy: { id: 'asc' } });
    if (vendedores.length === 0) return null;
    const cargas = await Promise.all(
      vendedores.map(async (v) => ({ id: v.id, n: await this.prisma.prospecto.count({ where: { vendedorId: v.id, estado: { in: [...ABIERTOS] } } }) })),
    );
    return cargas.reduce((menor, c) => (c.n < menor.n ? c : menor)).id;
  }

  private auditar(usuarioId: number | null, accion: string, entidadId: number, cambios: object) {
    return this.prisma.auditoria.create({ data: { usuarioId, accion, entidad: 'prospecto', entidadId, cambios: aJson(cambios) } });
  }
}
