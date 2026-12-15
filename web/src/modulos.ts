import type { Rol } from './auth/tipos';

// Menú principal: qué módulos ve cada rol y en qué sprint se construye cada uno.
// Si cambias permisos aquí, cámbialos también en la API (@Roles en el controlador).
export interface Modulo {
  ruta: string;
  nombre: string;
  roles: Rol[];
  listo: boolean;
  incremento?: string; // para los módulos aún no construidos
}

const TODOS: Rol[] = ['ADMIN', 'GERENTE', 'VENDEDOR', 'TECNICO'];
const COMERCIAL: Rol[] = ['ADMIN', 'GERENTE', 'VENDEDOR'];

export const MODULOS: Modulo[] = [
  { ruta: '/', nombre: 'Inicio', roles: TODOS, listo: true },
  { ruta: '/prospectos', nombre: 'Prospectos', roles: COMERCIAL, listo: false, incremento: 'Incremento 1' },
  { ruta: '/clientes', nombre: 'Clientes', roles: COMERCIAL, listo: true },
  { ruta: '/oportunidades', nombre: 'Oportunidades', roles: COMERCIAL, listo: false, incremento: 'Incremento 2' },
  { ruta: '/tickets', nombre: 'Tickets', roles: TODOS, listo: false, incremento: 'Incremento 2' },
  { ruta: '/cotizaciones', nombre: 'Cotizaciones', roles: COMERCIAL, listo: false, incremento: 'Incremento 3' },
  { ruta: '/proyectos', nombre: 'Proyectos', roles: TODOS, listo: false, incremento: 'Incremento 3' },
  { ruta: '/reportes', nombre: 'Reportes', roles: ['ADMIN', 'GERENTE'], listo: false, incremento: 'Incremento 4' },
  { ruta: '/usuarios', nombre: 'Usuarios', roles: ['ADMIN'], listo: true },
];
