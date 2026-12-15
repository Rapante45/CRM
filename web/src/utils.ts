// Utilidades compartidas por las pantallas

// NIT de Guatemala (misma regla que la API, para avisar antes de enviar)
export function nitEsValido(nit: string): boolean {
  const limpio = nit.replace(/[\s-]/g, '').toUpperCase();
  if (!/^\d{1,12}[\dK]$/.test(limpio)) return false;
  const cuerpo = limpio.slice(0, -1);
  let suma = 0;
  for (let i = 0; i < cuerpo.length; i++) suma += Number(cuerpo[i]) * (cuerpo.length + 1 - i);
  const r = (11 - (suma % 11)) % 11;
  return limpio.slice(-1) === (r === 10 ? 'K' : String(r));
}

export const quetzales = (n: number | string) =>
  'Q ' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const fecha = (f: string) => new Date(f).toLocaleDateString('es-GT', { day: '2-digit', month: 'short', year: 'numeric' });

export const fechaHora = (f: string) =>
  new Date(f).toLocaleString('es-GT', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

export const SECTORES = ['Comercio', 'Industria', 'Salud', 'Educación', 'Hotelería', 'Servicios', 'Gobierno', 'Financiero', 'Construcción', 'Transporte', 'ONG'];

// Textos legibles para los valores de la base de datos
export const ETIQUETAS: Record<string, string> = {
  NUEVA: 'Nueva', CALIFICADA: 'Calificada', COTIZADO: 'Cotizado', NEGOCIACION: 'Negociación', GANADA: 'Ganada', PERDIDA: 'Perdida',
  BORRADOR: 'Borrador', ENVIADA: 'Enviada', ACEPTADA: 'Aceptada', RECHAZADA: 'Rechazada',
  PLANIFICADO: 'Planificado', EN_CURSO: 'En curso', ENTREGADO: 'Entregado', CANCELADO: 'Cancelado',
  ABIERTO: 'Abierto', EN_PROCESO: 'En proceso', RESUELTO: 'Resuelto', CERRADO: 'Cerrado',
  BAJA: 'Baja', MEDIA: 'Media', ALTA: 'Alta',
  LLAMADA: 'Llamada', VISITA: 'Visita', CORREO: 'Correo', WHATSAPP: 'WhatsApp', NOTA: 'Nota', TAREA: 'Tarea',
  NUEVO: 'Nuevo', CONTACTADO: 'Contactado', CALIFICADO: 'Calificado', DESCARTADO: 'Descartado', CONVERTIDO: 'Convertido',
  SITIO_WEB: 'Sitio web', REFERIDO: 'Referido', REDES: 'Redes sociales',
  CENTRALES: 'Centrales', CABLEADO: 'Cableado', NETWORKING: 'Networking', WIFI: 'WiFi', VIDEOVIGILANCIA: 'Videovigilancia', INTERNET: 'Internet', COMPUTO: 'Cómputo',
};
export const etiqueta = (v: string) => ETIQUETAS[v] ?? v;

export const LINEAS = ['CENTRALES', 'CABLEADO', 'NETWORKING', 'WIFI', 'VIDEOVIGILANCIA', 'INTERNET', 'COMPUTO'];

// Tiempo relativo corto: "hace 2 h", "hace 3 d"
export function hace(f: string) {
  const min = Math.round((Date.now() - new Date(f).getTime()) / 60000);
  if (min < 1) return 'ahora';
  if (min < 60) return `hace ${min} min`;
  if (min < 60 * 24) return `hace ${Math.round(min / 60)} h`;
  return `hace ${Math.round(min / 1440)} d`;
}
