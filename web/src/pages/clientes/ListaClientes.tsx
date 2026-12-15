import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../../api';
import { useAuth } from '../../auth/AuthContext';
import type { ClienteFila, Vendedor } from './tipos';

// Lista de clientes con búsqueda y filtro por vendedor (RF-07)
export function ListaClientes() {
  const { usuario } = useAuth();
  const navegar = useNavigate();
  const esGerencia = usuario?.rol === 'ADMIN' || usuario?.rol === 'GERENTE';

  const [clientes, setClientes] = useState<ClienteFila[]>([]);
  const [vendedores, setVendedores] = useState<Vendedor[]>([]);
  const [buscar, setBuscar] = useState('');
  const [vendedorId, setVendedorId] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (esGerencia) api<Vendedor[]>('/usuarios/vendedores').then(setVendedores).catch(() => {});
  }, [esGerencia]);

  useEffect(() => {
    const t = setTimeout(() => {
      setCargando(true);
      const q = new URLSearchParams();
      if (buscar) q.set('buscar', buscar);
      if (vendedorId) q.set('vendedorId', vendedorId);
      api<ClienteFila[]>(`/clientes?${q}`)
        .then((d) => {
          setClientes(d);
          setError('');
        })
        .catch((e: Error) => setError(e.message))
        .finally(() => setCargando(false));
    }, 300); // espera a que el usuario deje de escribir
    return () => clearTimeout(t);
  }, [buscar, vendedorId]);

  const columnas = esGerencia ? 5 : 4;

  return (
    <div className="pila">
      <div className="encabezado">
        <div>
          <span className="lbl">{usuario?.rol === 'VENDEDOR' ? 'MIS CLIENTES' : 'CLIENTES'}</span>
          <h1>Clientes</h1>
        </div>
        <Link className="btn btn-principal enlace-btn" to="/clientes/nuevo">
          + Nuevo cliente
        </Link>
      </div>

      <div className="filtros">
        <label className="buscador">
          <span className="sr">Buscar cliente</span>
          <input value={buscar} onChange={(e) => setBuscar(e.target.value)} placeholder="Buscar por nombre, NIT o contacto" />
        </label>
        {esGerencia && (
          <label>
            <span className="sr">Filtrar por vendedor</span>
            <select value={vendedorId} onChange={(e) => setVendedorId(e.target.value)}>
              <option value="">Todos los vendedores</option>
              {vendedores.map((v) => (
                <option key={v.id} value={v.id}>{v.nombre}</option>
              ))}
            </select>
          </label>
        )}
      </div>

      {error && <p className="error">{error}</p>}

      <div className="tabla-caja">
        <table>
          <thead>
            <tr>
              <th>CLIENTE</th>
              <th>CONTACTO PRINCIPAL</th>
              <th>SECTOR</th>
              {esGerencia && <th>VENDEDOR</th>}
              <th className="derecha">OPORT. ABIERTAS</th>
            </tr>
          </thead>
          <tbody>
            {cargando && (
              <tr><td colSpan={columnas} className="tenue">Cargando…</td></tr>
            )}
            {!cargando && clientes.length === 0 && (
              <tr>
                <td colSpan={columnas} className="tenue">
                  {buscar || vendedorId ? 'Ningún cliente coincide con la búsqueda.' : 'Aún no hay clientes. Crea el primero con “+ Nuevo cliente”.'}
                </td>
              </tr>
            )}
            {!cargando &&
              clientes.map((c) => {
                const contacto = c.contactos[0];
                return (
                  <tr key={c.id} className="fila-enlace" onClick={() => navegar(`/clientes/${c.id}`)}>
                    <td>
                      <Link to={`/clientes/${c.id}`} className="nombre-enlace" onClick={(e) => e.stopPropagation()}>
                        {c.razonSocial}
                      </Link>
                      <div className="mono pequeno tenue">NIT {c.nit}</div>
                    </td>
                    <td>
                      {contacto ? contacto.nombre : <span className="tenue">—</span>}
                      <div className="mono pequeno tenue">{contacto?.telefono ?? c.telefono ?? ''}</div>
                    </td>
                    <td>{c.sector ?? <span className="tenue">—</span>}</td>
                    {esGerencia && <td>{c.vendedor.nombre}</td>}
                    <td className="derecha mono">{c._count.oportunidades}</td>
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>
      {!cargando && clientes.length > 0 && <p className="tenue pequeno">{clientes.length} cliente(s)</p>}
    </div>
  );
}
