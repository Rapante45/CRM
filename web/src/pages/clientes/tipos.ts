export interface Contacto {
  id: number;
  nombre: string;
  cargo: string | null;
  correo: string | null;
  telefono: string | null;
  principal: boolean;
}

export interface ClienteFila {
  id: number;
  razonSocial: string;
  nit: string;
  sector: string | null;
  telefono: string | null;
  vendedor: { id: number; nombre: string };
  contactos: Contacto[];
  _count: { oportunidades: number };
}

export interface Actividad {
  id: number;
  tipo: string;
  notas: string | null;
  fecha: string;
  usuario: { nombre: string };
}

export interface ClienteFicha {
  id: number;
  razonSocial: string;
  nit: string;
  sector: string | null;
  direccion: string | null;
  telefono: string | null;
  createdAt: string;
  vendedor: { id: number; nombre: string };
  contactos: Contacto[];
  oportunidades: {
    id: number;
    titulo: string;
    lineaServicio: string;
    montoEstimado: string;
    etapa: string;
    fechaCierre: string | null;
    cotizaciones: { id: number; numero: string; version: number; estado: string; total: string; createdAt: string }[];
  }[];
  proyectos: { id: number; nombre: string; estado: string; fechaInicio: string | null }[];
  tickets: { id: number; asunto: string; prioridad: string; estado: string; createdAt: string }[];
  actividades: Actividad[];
}

export interface Vendedor {
  id: number;
  nombre: string;
}
