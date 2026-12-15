import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { aJson } from '../comun/json';
import { PrismaService } from '../prisma/prisma.service';
import { ActualizarUsuarioDto, CrearUsuarioDto } from './dto/usuario.dto';

// Nunca se devuelve el hash de la contraseña
const CAMPOS_PUBLICOS = { id: true, nombre: true, correo: true, rol: true, activo: true, createdAt: true };

@Injectable()
export class UsuariosService {
  constructor(private readonly prisma: PrismaService) {}

  listar() {
    return this.prisma.usuario.findMany({ select: CAMPOS_PUBLICOS, orderBy: { nombre: 'asc' } });
  }

  // Usuarios activos que pueden tener clientes asignados
  vendedores() {
    return this.prisma.usuario.findMany({
      where: { activo: true, rol: { in: ['ADMIN', 'GERENTE', 'VENDEDOR'] } },
      select: { id: true, nombre: true, rol: true },
      orderBy: { nombre: 'asc' },
    });
  }

  async crear(dto: CrearUsuarioDto, autorId: number) {
    const correo = dto.correo.trim().toLowerCase();
    const existe = await this.prisma.usuario.findUnique({ where: { correo } });
    if (existe) throw new ConflictException('Ya existe un usuario con ese correo');

    const usuario = await this.prisma.usuario.create({
      data: { nombre: dto.nombre.trim(), correo, rol: dto.rol, hashContrasena: await bcrypt.hash(dto.contrasena, 10) },
      select: CAMPOS_PUBLICOS,
    });
    await this.auditar(autorId, 'CREAR', usuario.id, { nombre: usuario.nombre, correo, rol: usuario.rol });
    return usuario;
  }

  async actualizar(id: number, dto: ActualizarUsuarioDto, autorId: number) {
    const actual = await this.prisma.usuario.findUnique({ where: { id } });
    if (!actual) throw new NotFoundException('Usuario no encontrado');

    // Evita que el administrador se quite a sí mismo el acceso por error
    if (id === autorId && (dto.activo === false || (dto.rol && dto.rol !== 'ADMIN'))) {
      throw new BadRequestException('No puedes desactivarte ni quitarte el rol de administrador');
    }

    const { contrasena, ...resto } = dto;
    const usuario = await this.prisma.usuario.update({
      where: { id },
      data: { ...resto, ...(contrasena && { hashContrasena: await bcrypt.hash(contrasena, 10) }) },
      select: CAMPOS_PUBLICOS,
    });
    await this.auditar(autorId, 'ACTUALIZAR', id, { ...resto, cambioContrasena: Boolean(contrasena) });
    return usuario;
  }

  private auditar(usuarioId: number, accion: string, entidadId: number, cambios: object) {
    return this.prisma.auditoria.create({ data: { usuarioId, accion, entidad: 'usuario', entidadId, cambios: aJson(cambios) } });
  }
}
