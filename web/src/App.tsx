import { useEffect, useState } from 'react';
import { api } from './api';

type Salud = { api: string; baseDeDatos: string; detalle?: string };

// Pantalla de prueba: confirma que frontend → API → Supabase están conectados.
// Se reemplaza por el login y el resto de pantallas en el sprint 1.
export default function App() {
  const [salud, setSalud] = useState<Salud | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<Salud>('/salud').then(setSalud).catch((e: Error) => setError(e.message));
  }, []);

  return (
    <main className="pantalla">
      <section className="tarjeta">
        <p className="etiqueta">// CRM</p>
        <h1>CRM Techworld</h1>
        <p className="sub">Prueba de conexión entre las tres capas del sistema.</p>
        <ul>
          <Fila nombre="Frontend (React)" ok />
          <Fila nombre="API (NestJS)" ok={salud?.api === 'ok'} cargando={!salud && !error} />
          <Fila nombre="Base de datos (Supabase)" ok={salud?.baseDeDatos === 'ok'} cargando={!salud && !error} />
        </ul>
        {error && <p className="aviso">No se pudo llegar a la API. ¿Está corriendo <code>npm run start:dev</code> en la carpeta api?</p>}
        {salud?.detalle && <p className="aviso">Error de base de datos: {salud.detalle}</p>}
      </section>
    </main>
  );
}

function Fila({ nombre, ok, cargando }: { nombre: string; ok?: boolean; cargando?: boolean }) {
  const estado = cargando ? 'Revisando…' : ok ? 'Conectado' : 'Sin conexión';
  return (
    <li>
      <span>{nombre}</span>
      <span className={cargando ? 'chip' : ok ? 'chip ok' : 'chip mal'}>{estado}</span>
    </li>
  );
}
