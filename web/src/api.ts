// Cliente HTTP: todas las pantallas llaman a la API a través de esta función.
// Agrega el token de sesión y avisa si la sesión venció.
const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api';
export const CLAVE_TOKEN = 'crm_token';

export class ErrorApi extends Error {
  constructor(public estado: number, mensaje: string, public datos: Record<string, unknown> = {}) {
    super(mensaje);
  }
}

export async function api<T>(ruta: string, opciones: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem(CLAVE_TOKEN);
  const res = await fetch(`${API_URL}${ruta}`, {
    ...opciones,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...opciones.headers,
    },
  });

  if (res.status === 401 && token) {
    // Sesión vencida o usuario desactivado: se cierra la sesión en toda la app
    window.dispatchEvent(new Event('crm:sesion-expirada'));
  }

  if (!res.ok) {
    const cuerpo = await res.json().catch(() => ({}));
    const mensaje = Array.isArray(cuerpo.message) ? cuerpo.message.join('. ') : cuerpo.message;
    throw new ErrorApi(res.status, mensaje ?? `Error ${res.status}`, cuerpo);
  }
  return res.json() as Promise<T>;
}
