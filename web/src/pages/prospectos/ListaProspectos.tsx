import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../../api';
import { useAuth } from '../../auth/AuthContext';
import { etiqueta, hace, LINEAS } from '../../utils';
import type { Vendedor } from '../clientes/tipos';
import { ORIGENES, type Prospecto } from './tipos';

const PESTANAS = [
  { valor: 'ABIERTOS', nombre: 'Abiertos', estados: ['NUEVO', 'CONTACTADO', 'CALIFICADO'] },
  { valor: 'NUEVO', nombre: 'Nuevos', estados: ['NUEVO'] },
  { valor: 'CONTACTADO', nombre: 'Contactados', estados: ['CONTACTADO'] },
  { valor: 'CALIFICADO', nombre: 'Calificados', estados: ['CALIFICADO'] },
  { valor: 'CONVERTIDO', nombre: 'Convertidos', estados: ['CONVERTIDO'] },
  { valor: 'DESCARTADO', nombre: 'Descartados', estados: ['DESCARTADO'] },
];
const VACIO = { nombre: '', empresa: '', telefono: '', correo: '', origen: 'WHATSAPP', servicioInteres: '', mensaje: '' };

// Bandeja de prospectos (RF-09 a RF-12)
export function ListaProspectos() {
  const { usuario } = useAuth();
  const navegar = useNavigate();
  const esGerencia = usuario?.rol === 'ADMIN' || usuario?.rol === 'GERENTE';

  const [datos, setDatos] = useState<{ prospectos: Prospecto[]; porEstado: Record<string, number> }>({ prospectos: [], porEstado: {} });
  const [estado, setEstado] = useState('ABIERTOS');
  const [buscar, setBuscar] = useState('');
  const [vendedorId, setVendedorId] = useState('');
  const [vendedores, setVendedores] = useState<Vendedor[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [mostrarForm, setMostrarForm] = useState(false);
  const [form, setForm] = useState(VACIO);

  useEffect(() => {
    if (esGerencia) api<Vendedor[]>('/usuarios/vendedores').then(setVendedores).catch(() => {});
  }, [esGerencia]);

  const cargar = useCallback(() => {
    const q = new URLSearchParams({ estado });
    if (buscar) q.set('buscar', buscar);
    if (vendedorId) q.set('vendedorId', vendedorId);
    return api<typeof datos>(`/prospectos?${q}`)
      .then((d) => {
        setDatos(d);
        setError('');
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setCargando(false));
  }, [estado, buscar, vendedorId]);

  useEffect(() => {
    const t = setTimeout(cargar, 300);
    return () => clearTimeout(t);
  }, [cargar]);

  const crear = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    const cuerpo = Object.fromEntries(Object.entries(form).filter(([, v]) => v.trim() !== ''));
    try {
      const p = await api<{ id: number }>('/prospectos', { method: 'POST', body: JSON.stringify(cuerpo) });
      navegar(`/prospectos/${p.id}`);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const contar = (estados: string[]) => estados.reduce((s, e) => s + (datos.porEstado[e] ?? 0), 0);

  return (
    <div className="pila">
      <div className="encabezado">
        <div>
          <span className="lbl">PROSPECTOS</span>
          <h1>Prospectos</h1>
        </div>
        <button className="btn btn-principal" onClick={() => setMostrarForm(!mostrarForm)}>
          {mostrarForm ? 'Cancelar' : '+ Nuevo prospecto'}
        </button>
      </div>

      {error && <p className="error">{error}</p>}

      {mostrarForm && (
        <form className="caja formulario" onSubmit={crear}>
          <span className="lbl">// NUEVO PROSPECTO</span>
          <div className="campos">
            <label>Nombre *<input value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} required minLength={2} placeholder="Juan Pérez" /></label>
            <label>Empresa<input value={form.empresa} onChange={(e) => setForm({ ...form, empresa: e.target.value })} placeholder="Restaurante La Ceiba" /></label>
            <label>Teléfono<input value={form.telefono} onChange={(e) => setForm({ ...form, telefono: e.target.value })} placeholder="5555-0000" /></label>
            <label>Correo<input type="email" value={form.correo} onChange={(e) => setForm({ ...form, correo: e.target.value })} /></label>
            <label>
              ¿Cómo llegó? *
              <select value={form.origen} onChange={(e) => setForm({ ...form, origen: e.target.value })}>
                {ORIGENES.map((o) => <option key={o} value={o}>{etiqueta(o)}</option>)}
              </select>
            </label>
            <label>
              Servicio de interés
              <select value={form.servicioInteres} onChange={(e) => setForm({ ...form, servicioInteres: e.target.value })}>
                <option value="">Sin definir</option>
                {LINEAS.map((l) => <option key={l} value={l}>{etiqueta(l)}</option>)}
              </select>
            </label>
            <label className="doble">Qué necesita<input value={form.mensaje} onChange={(e) => setForm({ ...form, mensaje: e.target.value })} placeholder="Cámaras para el parqueo, unas 6" /></label>
          </div>
          <p className="tenue pequeno">Escribe al menos un teléfono o un correo.</p>
          <button className="btn btn-principal" type="submit" disabled={!form.nombre.trim() || (!form.telefono.trim() && !form.correo.trim())}>
            Guardar prospecto
          </button>
        </form>
      )}

      <div className="pestanas-estado" role="tablist">
        {PESTANAS.map((p) => (
          <button key={p.valor} role="tab" aria-selected={estado === p.valor} className={estado === p.valor ? 'activa' : ''} onClick={() => setEstado(p.valor)}>
            {p.nombre} <span className="mono">{contar(p.estados)}</span>
          </button>
        ))}
      </div>

      <div className="filtros">
        <label className="buscador">
          <span className="sr">Buscar prospecto</span>
          <input value={buscar} onChange={(e) => setBuscar(e.target.value)} placeholder="Buscar por nombre, empresa, correo o teléfono" />
        </label>
        {esGerencia && (
          <select aria-label="Filtrar por vendedor" value={vendedorId} onChange={(e) => setVendedorId(e.target.value)}>
            <option value="">Todos los vendedores</option>
            {vendedores.map((v) => <option key={v.id} value={v.id}>{v.nombre}</option>)}
          </select>
        )}
      </div>

      <div className="tabla-caja">
        <table>
          <thead>
            <tr><th>PROSPECTO</th><th>ORIGEN</th><th>INTERÉS</th><th>ESTADO</th><th>ASIGNADO A</th><th className="derecha">LLEGÓ</th></tr>
          </thead>
          <tbody>
            {cargando && <tr><td colSpan={6} className="tenue">Cargando…</td></tr>}
            {!cargando && datos.prospectos.length === 0 && (
              <tr><td colSpan={6} className="tenue">No hay prospectos en esta bandeja.</td></tr>
            )}
            {!cargando && datos.prospectos.map((p) => (
              <tr key={p.id} className="fila-enlace" onClick={() => navegar(`/prospectos/${p.id}`)}>
                <td>
                  <Link to={`/prospectos/${p.id}`} className="nombre-enlace" onClick={(e) => e.stopPropagation()}>{p.nombre}</Link>
                  <div className="pequeno tenue">{p.empresa ?? p.telefono ?? p.correo}</div>
                </td>
                <td><span className={p.origen === 'SITIO_WEB' ? 'chip web' : 'chip'}>{etiqueta(p.origen)}</span></td>
                <td>{p.servicioInteres ? etiqueta(p.servicioInteres) : <span className="tenue">—</span>}</td>
                <td><span className={`chip estado-${p.estado.toLowerCase()}`}>{etiqueta(p.estado)}</span></td>
                <td>{p.vendedor?.nombre ?? <span className="sin-asignar">Sin asignar</span>}</td>
                <td className="derecha mono pequeno">{hace(p.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
