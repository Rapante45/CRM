import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { formatearNit } from '../comun/nit';
import { UsuarioToken } from '../auth/roles';
import { aJson } from '../comun/json';
import { PrismaService } from '../prisma/prisma.service';
import {
  ActualizarClienteDto,
  ActualizarContactoDto,
  ContactoDto,
  CrearActividadDto,
  CrearClienteDto,
} from './dto/cliente.dto';

const ETAPAS_ABIERTAS = ['NUEVA', 'CALIFICADA', 'COTIZADO', 'NEGOCIACION'] as const;
const ROLES_COMERCIALES = ['ADMIN', 'GERENTE', 'VENDEDOR'] as const;

export interface FiltrosClientes {
  buscar?: string;
  vendedorId?: number;
  sector?: string;
}

// Capa de servicios: reglas de negocio de clientes y contactos (RF-05 a RF-08)
@Injectable()
export class ClientesService {
  constructor(private readonly prisma: PrismaService) {}

  // Regla de visibilidad: el vendedor solo ve sus clientes; gerente y admin ven todos
  private alcance(usuario: UsuarioToken): Prisma.ClienteWhereInput {
    return usuario.rol === 'VENDEDOR' ? { vendedorId: usuario.sub } : {};
  }

  listar(usuario: UsuarioToken, filtros: FiltrosClientes) {
    const { buscar, vendedorId, sector } = filtros;
    return this.prisma.cliente.findMany({
      where: {
        deletedAt: null,
        ...this.alcance(usuario),
        ...(vendedorId && usuario.rol !== 'VENDEDOR' && { vendedorId }),
        ...(sector && { sector }),
        ...(buscar && {
          OR: [
            { razonSocial: { contains: buscar, mode: 'insensitive' } },
            { nit: { contains: buscar.toUpperCase() } },
            { contactos: { some: { nombre: { contains: buscar, mode: 'insensitive' } } } },
          ],
        }),
      },
      include: {
        vendedor: { select: { id: true, nombre: true } },
        contactos: { where: { principal: true }, take: 1 },
        _count: { select: { oportunidades: { where: { deletedAt: null, etapa: { in: [...ETAPAS_ABIERTAS] } } } } },
      },
      orderBy: { razonSocial: 'asc' },
    });
  }

  // Ficha 360°: todo lo que tiene que ver con el cliente en una sola consulta (RF-08)
  async obtener(id: number, usuario: UsuarioToken) {
    const cliente = await this.prisma.cliente.findFirst({
      where: { id, deletedAt: null, ...this.alcance(usuario) },
      include: {
        vendedor: { select: { id: true, nombre: true } },
        contactos: { orderBy: [{ principal: 'desc' }, { nombre: 'asc' }] },
        oportunidades: {
          where: { deletedAt: null },
          orderBy: { createdAt: 'desc' },
          include: {
            cotizaciones: {
              select: { id: true, numero: true, version: true, estado: true, total: true, createdAt: true },
              orderBy: { createdAt: 'desc' },
            },
          },
        },
        proyectos: { orderBy: { createdAt: 'desc' } },
        tickets: { orderBy: { createdAt: 'desc' }, take: 20 },
      },
    });
    if (!cliente) throw new NotFoundException('Cliente no encontrado');

    const actividades = await this.prisma.actividad.findMany({
      where: { entidadTipo: 'cliente', entidadId: id },
      include: { usuario: { select: { nombre: true } } },
      orderBy: { fecha: 'desc' },
      take: 50,
    });
    return { ...cliente, actividades };
  }

  async crear(dto: CrearClienteDto, usuario: UsuarioToken) {
    const nit = formatearNit(dto.nit);
    await this.validarNitLibre(nit);
    const vendedorId = await this.resolverVendedor(dto.vendedorId, usuario);

    const { contactoPrincipal, ...datos } = dto;
    const cliente = await this.prisma.cliente.create({
      data: {
        ...datos,
        razonSocial: datos.razonSocial.trim(),
        nit,
        vendedorId,
        ...(contactoPrincipal && { contactos: { create: { ...contactoPrincipal, principal: true } } }),
      },
    });
    await this.auditar(usuario.sub, 'CREAR', cliente.id, { razonSocial: cliente.razonSocial, nit });
    return cliente;
  }

  async actualizar(id: number, dto: ActualizarClienteDto, usuario: UsuarioToken) {
    await this.verificarAcceso(id, usuario);
    const datos: Prisma.ClienteUncheckedUpdateInput = { ...dto };

    if (dto.nit) {
      datos.nit = formatearNit(dto.nit);
      await this.validarNitLibre(datos.nit as string, id);
    }
    if (dto.vendedorId !== undefined) {
      if (usuario.rol === 'VENDEDOR') throw new BadRequestException('Solo gerencia puede reasignar clientes');
      datos.vendedorId = await this.resolverVendedor(dto.vendedorId, usuario);
    }

    const cliente = await this.prisma.cliente.update({ where: { id }, data: datos });
    await this.auditar(usuario.sub, 'ACTUALIZAR', id, dto);
    return cliente;
  }

  // Borrado lógico: el cliente desaparece de las listas pero su historial se conserva
  async eliminar(id: number, usuario: UsuarioToken) {
    await this.verificarAcceso(id, usuario);
    await this.prisma.cliente.update({ where: { id }, data: { deletedAt: new Date() } });
    await this.auditar(usuario.sub, 'ELIMINAR', id, {});
    return { eliminado: true };
  }

  // ---------- Contactos (RF-06) ----------

  async agregarContacto(clienteId: number, dto: ContactoDto, usuario: UsuarioToken) {
    await this.verificarAcceso(clienteId, usuario);
    const total = await this.prisma.contacto.count({ where: { clienteId } });
    const principal = total === 0 || Boolean(dto.principal); // el primero siempre es principal

    return this.prisma.$transaction(async (tx) => {
      if (principal) await tx.contacto.updateMany({ where: { clienteId }, data: { principal: false } });
      return tx.contacto.create({ data: { ...dto, clienteId, principal } });
    });
  }

  async actualizarContacto(clienteId: number, contactoId: number, dto: ActualizarContactoDto, usuario: UsuarioToken) {
    await this.verificarAcceso(clienteId, usuario);
    await this.contactoDelCliente(clienteId, contactoId);

    return this.prisma.$transaction(async (tx) => {
      if (dto.principal) await tx.contacto.updateMany({ where: { clienteId }, data: { principal: false } });
      return tx.contacto.update({ where: { id: contactoId }, data: dto });
    });
  }

  async eliminarContacto(clienteId: number, contactoId: number, usuario: UsuarioToken) {
    await this.verificarAcceso(clienteId, usuario);
    const contacto = await this.contactoDelCliente(clienteId, contactoId);

    await this.prisma.$transaction(async (tx) => {
      await tx.contacto.delete({ where: { id: contactoId } });
      // Si se borró el principal, el siguiente pasa a serlo
      if (contacto.principal) {
        const siguiente = await tx.contacto.findFirst({ where: { clienteId }, orderBy: { createdAt: 'asc' } });
        if (siguiente) await tx.contacto.update({ where: { id: siguiente.id }, data: { principal: true } });
      }
    });
    return { eliminado: true };
  }

  // ---------- Historial de actividades (RF-35) ----------

  async agregarActividad(clienteId: number, dto: CrearActividadDto, usuario: UsuarioToken) {
    await this.verificarAcceso(clienteId, usuario);
    return this.prisma.actividad.create({
      data: {
        tipo: dto.tipo,
        notas: dto.notas.trim(),
        fecha: dto.fecha ? new Date(dto.fecha) : new Date(),
        completada: true,
        usuarioId: usuario.sub,
        entidadTipo: 'cliente',
        entidadId: clienteId,
      },
      include: { usuario: { select: { nombre: true } } },
    });
  }

  // ---------- Ayudas internas ----------

  private async verificarAcceso(id: number, usuario: UsuarioToken) {
    const cliente = await this.prisma.cliente.findFirst({ where: { id, deletedAt: null, ...this.alcance(usuario) } });
    // Mismo mensaje si no existe o si es de otro vendedor: no se revela que existe
    if (!cliente) throw new NotFoundException('Cliente no encontrado');
    return cliente;
  }

  private async contactoDelCliente(clienteId: number, contactoId: number) {
    const contacto = await this.prisma.contacto.findFirst({ where: { id: contactoId, clienteId } });
    if (!contacto) throw new NotFoundException('Contacto no encontrado');
    return contacto;
  }

  private async validarNitLibre(nit: string, excluirId?: number) {
    const existente = await this.prisma.cliente.findUnique({ where: { nit } });
    if (existente && existente.id !== excluirId) {
      throw new ConflictException(
        existente.deletedAt
          ? `El NIT ${nit} pertenece a un cliente eliminado. Pide al administrador que lo restaure.`
          : `Ya existe un cliente con el NIT ${nit}: ${existente.razonSocial}`,
      );
    }
  }

  private async resolverVendedor(vendedorId: number | undefined, usuario: UsuarioToken) {
    if (usuario.rol === 'VENDEDOR' || !vendedorId) return usuario.sub;
    const vendedor = await this.prisma.usuario.findUnique({ where: { id: vendedorId } });
    if (!vendedor || !vendedor.activo || !(ROLES_COMERCIALES as readonly string[]).includes(vendedor.rol)) {
      throw new BadRequestException('El vendedor asignado no es válido');
    }
    return vendedorId;
  }

  private auditar(usuarioId: number, accion: string, entidadId: number, cambios: object) {
    return this.prisma.auditoria.create({
      data: { usuarioId, accion, entidad: 'cliente', entidadId, cambios: aJson(cambios) },
    });
  }
}
