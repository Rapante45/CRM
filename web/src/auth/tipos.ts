export type Rol = 'ADMIN' | 'GERENTE' | 'VENDEDOR' | 'TECNICO';

export interface Usuario {
  id: number;
  nombre: string;
  correo: string;
  rol: Rol;
}

export const NOMBRE_ROL: Record<Rol, string> = {
  ADMIN: 'Administrador',
  GERENTE: 'Gerente',
  VENDEDOR: 'Vendedor',
  TECNICO: 'Técnico',
};
