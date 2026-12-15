import { useEffect, useState } from 'react';
import { api } from '../api';

interface Cliente {
  id: number;
  razonSocial: string;
  nit: string;
  sector: string | null;
  telefono: string | null;
  contactos: { nombre: string; telefono: string | null }[];
}

// Lista de clientes con búsqueda. El alta y la edición llegan en el resto del incremento 1.
export function Clientes() {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [buscar, setBuscar] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const t = setTimeout(() => {
      setCargando(true);
      api<Cliente[]>(`/clientes${buscar ? `?buscar=${encodeURIComponent(buscar)}` : ''}`)
        .then((d) => {
          setClientes(d);
          setError('');
        })
        .catch((e: Error) => setError(e.message))
        .finally(() => setCargando(false));
    }, 300); // espera a que el usuario deje de escribir
    return () => clearTimeout(t);
  }, [buscar]);

  return (
    <div className="pila">
      <div className="encabezado">
        <div>
          <span className="lbl">CLIENTES</span>
          <h1>Clientes</h1>
        </div>
        <button className="btn btn-principal" disabled title="Se habilita en el siguiente sprint">
          + Nuevo cliente
        </button>
      </div>

      <label className="buscador">
        <span className="sr">Buscar cliente</span>
        <input value={buscar} onChange={(e) => setBuscar(e.target.value)} placeholder="Buscar por nombre o NIT" />
      </label>

      {error && <p className="error">{error}</p>}

      <div className="tabla-caja">
        <table>
          <thead>
            <tr>
              <th>CLIENTE</th>
              <th>NIT</th>
              <th>SECTOR</th>
              <th>CONTACTO PRINCIPAL</th>
              <th>TELÉFONO</th>
            </tr>
          </thead>
          <tbody>
            {cargando && (
              <tr>
                <td colSpan={5} className="tenue">Cargando…</td>
              </tr>
            )}
            {!cargando && clientes.length === 0 && (
              <tr>
                <td colSpan={5} className="tenue">
                  {buscar ? 'Ningún cliente coincide con la búsqueda.' : 'Aún no hay clientes registrados.'}
                </td>
              </tr>
            )}
            {!cargando &&
              clientes.map((c) => (
                <tr key={c.id}>
                  <td><strong>{c.razonSocial}</strong></td>
                  <td className="mono">{c.nit}</td>
                  <td>{c.sector ?? '—'}</td>
                  <td>{c.contactos[0]?.nombre ?? '—'}</td>
                  <td className="mono">{c.contactos[0]?.telefono ?? c.telefono ?? '—'}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
