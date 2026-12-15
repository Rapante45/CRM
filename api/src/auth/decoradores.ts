import { createParamDecorator, ExecutionContext, SetMetadata } from '@nestjs/common';
import { Rol, UsuarioToken } from './roles';

export const ES_PUBLICO = 'esPublico';
export const ROLES_PERMITIDOS = 'rolesPermitidos';

// @Publico(): la ruta no exige iniciar sesión (ej. login, salud)
export const Publico = () => SetMetadata(ES_PUBLICO, true);

// @Roles('ADMIN', 'GERENTE'): solo esos roles pueden usar la ruta
export const Roles = (...roles: Rol[]) => SetMetadata(ROLES_PERMITIDOS, roles);

// @UsuarioActual() usuario: inyecta el usuario que hizo la petición
export const UsuarioActual = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): UsuarioToken => ctx.switchToHttp().getRequest().usuario,
);
