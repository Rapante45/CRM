import type { Actividad } from '../../components/Historial';

export interface Prospecto {
  id: number;
  nombre: string;
  empresa: string | null;
  correo: string | null;
  telefono: string | null;
  origen: string;
  servicioInteres: string | null;
  mensaje: string | null;
  estado: 'NUEVO' | 'CONTACTADO' | 'CALIFICADO' | 'DESCARTADO' | 'CONVERTIDO';
  vendedorId: number | null;
  clienteId: number | null;
  createdAt: string;
  vendedor: { id: number; nombre: string } | null;
}

export interface FichaProspecto extends Prospecto {
  actividades: Actividad[];
}

export const ORIGENES = ['WHATSAPP', 'LLAMADA', 'CORREO', 'REFERIDO', 'VISITA', 'REDES'];
