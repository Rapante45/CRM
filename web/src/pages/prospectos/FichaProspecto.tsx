import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, ErrorApi } from '../../api';
import { useAuth } from '../../auth/AuthContext';
import { Historial } from '../../components/Historial';
import { etiqueta, fechaHora, LINEAS, nitEsValido, SECTORES } from '../../utils';
import type { ClienteFila, Vendedor } from '../clientes/tipos';
import type { FichaProspecto as Ficha } from './tipos';

// Ficha del prospecto: calificar, asignar, dar seguimiento y convertir en cliente (RF-10 a RF-13)
export function FichaProspecto() {
  const { id } = useParams();
  const { usuario } = useAuth();
  const esGerencia = usuario?.rol === 'ADMIN' || usuario?.rol === 'GERENTE';

  const [p, setP] = useState<Ficha | null>(null);
  const [vendedores, setVendedores] = useState<Vendedor[]>([]);
  const [error, setError] = useState('');
  const [convirtiendo, setConvirtiendo] = useState(false);

  const cargar = useCallback(() => {
    api<Ficha>(`/prospectos/${id}`).then(setP).catch((e: Error) => setError(e.message));
  }, [id]);
  useEffect(cargar, [cargar]);
  useEffect(() => {
    if (esGerencia) api<Vendedor[]>('/usuarios/vendedores').then(setVendedores).catch(() => {});
  }, [esGerencia]);

  const actualizar = async (cambios: object) => {
    setError('');
    try {
      await api(`/prospectos/${id}`, { method: 'PATCH', body: JSON.stringify(cambios) });
      cargar();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  if (error && !p) {
    return (
      <section className="caja vacio">
        <span className="lbl">// PROSPECTO</span>
        <h2>{error}</h2>
        <Link to="/prospectos">← Volver a prospectos</Link>
      </section>
    );
  }
  if (!p) return <p className="tenue">Cargando…</p>;

  const cerrado = p.estado === 'CONVERTIDO';
  const contacto = [p.telefono, p.correo].filter(Boolean);

  return (
    <div className="pila">
      <div className="encabezado">
        <div>
          <Link to="/prospectos" className="volver">← Prospectos</Link>
          <h1>{p.nombre}</h1>
          <div className="meta">
            {p.empresa && <strong>{p.empresa}</strong>}
            <span className={p.origen === 'SITIO_WEB' ? 'chip web' : 'chip'}>{etiqueta(p.origen)}</span>
            <span className={`chip estado-${p.estado.toLowerCase()}`}>{etiqueta(p.estado)}</span>
            <span className="tenue">Llegó el {fechaHora(p.createdAt)}</span>
          </div>
        </div>
        {!cerrado && p.estado !== 'DESCARTADO' && (
          <button className="btn btn-principal" onClick={() => setConvirtiendo(!convirtiendo)}>
            {convirtiendo ? 'Cancelar' : 'Convertir en cliente →'}
          </button>
        )}
      </div>

      {error && <p className="error">{error}</p>}

      {cerrado && p.clienteId && (
        <p className="exito">
          Este prospecto ya es cliente. <Link to={`/clientes/${p.clienteId}`}>Abrir la ficha del cliente →</Link>
        </p>
      )}

      {convirtiendo && <Convertir prospecto={p} />}

      <div className="dos-columnas">
        <div className="pila">
          <section className="caja">
            <span className="lbl">// DATOS</span>
            <dl className="datos">
              <dt>Contacto</dt>
              <dd>{contacto.length ? contacto.join(' · ') : '—'}</dd>
              <dt>Interés</dt>
              <dd>
                {cerrado ? (
                  p.servicioInteres ? etiqueta(p.servicioInteres) : '—'
                ) : (
                  <select aria-label="Servicio de interés" value={p.servicioInteres ?? ''} onChange={(e) => actualizar({ servicioInteres: e.target.value || undefined })}>
                    <option value="">Sin definir</option>
                    {LINEAS.map((l) => <option key={l} value={l}>{etiqueta(l)}</option>)}
                  </select>
                )}
              </dd>
              <dt>Asignado a</dt>
              <dd>
                {esGerencia && !cerrado ? (
                  <select aria-label="Vendedor asignado" value={p.vendedorId ?? ''} onChange={(e) => e.target.value && actualizar({ vendedorId: Number(e.target.value) })}>
                    {!p.vendedorId && <option value="">Sin asignar</option>}
                    {vendedores.map((v) => <option key={v.id} value={v.id}>{v.nombre}</option>)}
                  </select>
                ) : (
                  p.vendedor?.nombre ?? <span className="sin-asignar">Sin asignar (se asigna a quien lo atienda)</span>
                )}
              </dd>
            </dl>
            {p.mensaje && (
              <blockquote className="mensaje">
                <span className="lbl gris">MENSAJE</span>
                <p>{p.mensaje}</p>
              </blockquote>
            )}
          </section>

          {!cerrado && (
            <section className="caja">
              <span className="lbl">// CALIFICAR</span>
              <div className="acciones">
                {p.estado === 'DESCARTADO' ? (
                  <button className="btn btn-borde pequeno" onClick={() => actualizar({ estado: 'CONTACTADO' })}>Reactivar</button>
                ) : (
                  <>
                    {(['NUEVO', 'CONTACTADO', 'CALIFICADO'] as const).map((e) => (
                      <button key={e} className={p.estado === e ? 'tipo activo' : 'tipo'} aria-pressed={p.estado === e} onClick={() => actualizar({ estado: e })}>
                        {etiqueta(e)}
                      </button>
                    ))}
                    <button className="btn btn-peligro pequeno" onClick={() => window.confirm('¿Descartar este prospecto?') && actualizar({ estado: 'DESCARTADO' })}>
                      Descartar
                    </button>
                  </>
                )}
              </div>
              <p className="tenue pequeno">Al registrar la primera llamada o mensaje, el prospecto pasa solo a “Contactado”.</p>
            </section>
          )}
        </div>
        <Historial endpoint={`/prospectos/${p.id}/actividades`} actividades={p.actividades} alCambiar={cargar} deshabilitado={cerrado} />
      </div>
    </div>
  );
}

// ---------- Conversión a cliente ----------

function Convertir({ prospecto: p }: { prospecto: Ficha }) {
  const navegar = useNavigate();
  const [modo, setModo] = useState<'nuevo' | 'existente'>('nuevo');
  const [razonSocial, setRazonSocial] = useState(p.empresa ?? '');
  const [nit, setNit] = useState('');
  const [sector, setSector] = useState('');
  const [buscar, setBuscar] = useState(p.empresa ?? '');
  const [clientes, setClientes] = useState<ClienteFila[]>([]);
  const [clienteId, setClienteId] = useState<number | null>(null);
  const [crearOportunidad, setCrearOportunidad] = useState(Boolean(p.servicioInteres));
  const [monto, setMonto] = useState('');
  const [error, setError] = useState('');
  const [clienteRepetido, setClienteRepetido] = useState<number | null>(null);
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    if (modo !== 'existente') return;
    const t = setTimeout(() => {
      api<ClienteFila[]>(`/clientes?buscar=${encodeURIComponent(buscar)}`).then(setClientes).catch(() => {});
    }, 300);
    return () => clearTimeout(t);
  }, [modo, buscar]);

  const nitMal = nit.trim() !== '' && !nitEsValido(nit);

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setClienteRepetido(null);
    setEnviando(true);
    const cuerpo = {
      ...(modo === 'nuevo' ? { razonSocial, nit, ...(sector && { sector }) } : { clienteExistenteId: clienteId }),
      crearOportunidad,
      ...(crearOportunidad && monto && { montoEstimado: Number(monto) }),
    };
    try {
      const r = await api<{ clienteId: number }>(`/prospectos/${p.id}/convertir`, { method: 'POST', body: JSON.stringify(cuerpo) });
      navegar(`/clientes/${r.clienteId}`);
    } catch (err) {
      setError((err as Error).message);
      if (err instanceof ErrorApi && typeof err.datos.clienteId === 'number') setClienteRepetido(err.datos.clienteId);
      setEnviando(false);
    }
  };

  const listo = modo === 'nuevo' ? razonSocial.trim().length >= 2 && nit.trim() !== '' && !nitMal : clienteId !== null;

  return (
    <form className="caja formulario resaltada" onSubmit={enviar}>
      <span className="lbl">// CONVERTIR EN CLIENTE</span>
      <div className="tipos" role="group" aria-label="Tipo de cliente">
        <button type="button" className={modo === 'nuevo' ? 'tipo activo' : 'tipo'} aria-pressed={modo === 'nuevo'} onClick={() => setModo('nuevo')}>Cliente nuevo</button>
        <button type="button" className={modo === 'existente' ? 'tipo activo' : 'tipo'} aria-pressed={modo === 'existente'} onClick={() => setModo('existente')}>Ya es cliente</button>
      </div>

      {modo === 'nuevo' ? (
        <div className="campos">
          <label className="doble">Razón social *<input value={razonSocial} onChange={(e) => setRazonSocial(e.target.value)} required /></label>
          <label>
            NIT *
            <input value={nit} onChange={(e) => setNit(e.target.value)} placeholder="576937-K" className={nitMal ? 'invalido' : ''} aria-invalid={nitMal} />
            {nitMal && <span className="ayuda-error">El dígito verificador no coincide</span>}
          </label>
          <label>
            Sector
            <input value={sector} onChange={(e) => setSector(e.target.value)} list="sectores-conv" />
            <datalist id="sectores-conv">{SECTORES.map((s) => <option key={s} value={s} />)}</datalist>
          </label>
        </div>
      ) : (
        <div className="pila">
          <input aria-label="Buscar cliente" value={buscar} onChange={(e) => setBuscar(e.target.value)} placeholder="Buscar cliente por nombre o NIT" />
          <div className="opciones-cliente">
            {clientes.length === 0 && <p className="tenue pequeno">Ningún cliente coincide.</p>}
            {clientes.slice(0, 6).map((c) => (
              <label key={c.id} className={clienteId === c.id ? 'opcion activa' : 'opcion'}>
                <input type="radio" name="cliente" checked={clienteId === c.id} onChange={() => setClienteId(c.id)} />
                <span><strong>{c.razonSocial}</strong> <span className="mono pequeno tenue">NIT {c.nit}</span></span>
              </label>
            ))}
          </div>
        </div>
      )}

      <p className="tenue pequeno">
        {p.nombre} quedará como contacto{modo === 'nuevo' ? ' principal' : ''} del cliente, y su historial pasará a la ficha del cliente.
      </p>

      <label className="casilla">
        <input type="checkbox" checked={crearOportunidad} disabled={!p.servicioInteres} onChange={(e) => setCrearOportunidad(e.target.checked)} />
        Abrir una oportunidad de {p.servicioInteres ? etiqueta(p.servicioInteres) : '…'} en el pipeline
        {!p.servicioInteres && <span className="tenue pequeno"> (define primero el servicio de interés)</span>}
      </label>
      {crearOportunidad && (
        <label className="monto">
          Monto estimado (Q)
          <input type="number" min={0} step="0.01" value={monto} onChange={(e) => setMonto(e.target.value)} placeholder="0.00" />
        </label>
      )}

      {error && (
        <p className="error">
          {error}{' '}
          {clienteRepetido && (
            <button type="button" className="enlace" onClick={() => { setModo('existente'); setClienteId(clienteRepetido); setBuscar(nit); setError(''); }}>
              Usar ese cliente
            </button>
          )}
        </p>
      )}
      <button className="btn btn-principal" type="submit" disabled={!listo || enviando}>
        {enviando ? 'Convirtiendo…' : 'Convertir en cliente'}
      </button>
    </form>
  );
}
