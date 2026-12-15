import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { ES_PUBLICO } from './decoradores';
import { UsuarioToken } from './roles';

// Guarda global: toda ruta exige un token válido, salvo las marcadas con @Publico()
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwt: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const esPublico = this.reflector.getAllAndOverride<boolean>(ES_PUBLICO, [ctx.getHandler(), ctx.getClass()]);
    if (esPublico) return true;

    const req = ctx.switchToHttp().getRequest();
    const [tipo, token] = (req.headers.authorization ?? '').split(' ');
    if (tipo !== 'Bearer' || !token) throw new UnauthorizedException('Debes iniciar sesión');

    let datos: UsuarioToken;
    try {
      datos = await this.jwt.verifyAsync<UsuarioToken>(token);
    } catch {
      throw new UnauthorizedException('Sesión vencida o inválida');
    }

    // Si el administrador desactivó al usuario, se le corta el acceso de inmediato
    const usuario = await this.prisma.usuario.findUnique({ where: { id: datos.sub } });
    if (!usuario || !usuario.activo) throw new UnauthorizedException('Usuario desactivado');

    req.usuario = { sub: usuario.id, correo: usuario.correo, nombre: usuario.nombre, rol: usuario.rol } as UsuarioToken;
    return true;
  }
}
