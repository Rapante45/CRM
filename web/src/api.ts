// Cliente HTTP: todas las pantallas llaman a la API a través de esta función
const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api';

export async function api<T>(ruta: string, opciones?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${ruta}`, {
    headers: { 'Content-Type': 'application/json' },
    ...opciones,
  });
  if (!res.ok) throw new Error(`Error ${res.status} en ${ruta}`);
  return res.json() as Promise<T>;
}
