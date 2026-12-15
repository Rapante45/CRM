import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { UsuarioToken } from './roles';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async login(correo: string, contrasena: string) {
    const usuario = await this.prisma.usuario.findUnique({ where: { correo: correo.trim().toLowerCase() } });

    // Mismo mensaje si no existe o si la contraseña falla: no revela qué correos existen
    const valida = usuario ? await bcrypt.compare(contrasena, usuario.hashContrasena) : false;
    if (!usuario || !valida) throw new UnauthorizedException('Correo o contraseña incorrectos');
    if (!usuario.activo) throw new UnauthorizedException('Tu usuario está desactivado. Habla con el administrador.');

    const datos: UsuarioToken = { sub: usuario.id, correo: usuario.correo, nombre: usuario.nombre, rol: usuario.rol };
    const token = await this.jwt.signAsync(datos);

    // Bitácora de auditoría (RF-40)
    await this.prisma.auditoria.create({
      data: { usuarioId: usuario.id, accion: 'LOGIN', entidad: 'usuario', entidadId: usuario.id },
    });

    return { token, usuario: { id: usuario.id, nombre: usuario.nombre, correo: usuario.correo, rol: usuario.rol } };
  }
}
