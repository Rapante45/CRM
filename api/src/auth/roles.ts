// Roles del sistema (deben coincidir con el enum Rol de schema.prisma)
export const ROLES = ['ADMIN', 'GERENTE', 'VENDEDOR', 'TECNICO'] as const;
export type Rol = (typeof ROLES)[number];

// Datos que viajan dentro del token y quedan disponibles en cada petición
export interface UsuarioToken {
  sub: number; // id del usuario
  correo: string;
  nombre: string;
  rol: Rol;
}
