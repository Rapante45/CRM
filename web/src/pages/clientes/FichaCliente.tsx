import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../../api';
import { useAuth } from '../../auth/AuthContext';
import { etiqueta, fecha, fechaHora, quetzales } from '../../utils';
import type { Actividad, ClienteFicha, Contacto } from './tipos';

const CONTACTO_VACIO = { nombre: '', cargo: '', correo: '', telefono: '' };
const TIPOS = ['LLAMADA', 'WHATSAPP', 'CORREO', 'VISITA', 'NOTA'];

// Ficha 360°: datos, contactos, historial y todo lo relacionado con el cliente (RF-08)
export function FichaCliente() {
  const { id } = useParams();
  const { usuario } = useAuth();
  const navegar = useNavigate();
  const esGerencia = usuario?.rol === 'ADMIN' || usuario?.rol === 'GERENTE';

  const [c, setC] = useState<ClienteFicha | null>(null);
  const [error, setError] = useState('');

  const cargar = useCallback(() => {
    api<ClienteFicha>(`/clientes/${id}`).then(setC).catch((e: Error) => setError(e.message));
  }, [id]);
  useEffect(cargar, [cargar]);

  const eliminar = async () => {
    if (!c || !window.confirm(`¿Eliminar a ${c.razonSocial}? Su historial se conserva, pero dejará de aparecer en la lista.`)) return;
    try {
      await api(`/clientes/${c.id}`, { method: 'DELETE' });
      navegar('/clientes');
    } catch (e) {
      setError((e as Error).message);
    }
  };

  if (error && !c) {
    return (
      <section className="caja vacio">
        <span className="lbl">// CLIENTE</span>
        <h2>{error}</h2>
        <Link to="/clientes">← Volver a clientes</Link>
      </section>
    );
  }
  if (!c) return <p className="tenue">Cargando…</p>;

  const abiertas = c.oportunidades.filter((o) => !['GANADA', 'PERDIDA'].includes(o.etapa));
  const cotizaciones = c.oportunidades.flatMap((o) => o.cotizaciones.map((q) => ({ ...q, oportunidad: o.titulo })));

  return (
    <div className="pila">
      <div className="encabezado">
        <div>
          <Link to="/clientes" className="volver">← Clientes</Link>
          <h1>{c.razonSocial}</h1>
          <div className="meta">
            <span className="mono">NIT {c.nit}</span>
            {c.sector && <span className="chip">{c.sector}</span>}
            <span className="tenue">Vendedor: {c.vendedor.nombre}</span>
            <span className="tenue">Cliente desde {fecha(c.createdAt)}</span>
          </div>
        </div>
        <div className="acciones">
          <Link className="btn btn-borde enlace-btn" to={`/clientes/${c.id}/editar`}>Editar</Link>
          {esGerencia && <button className="btn btn-peligro" onClick={eliminar}>Eliminar</button>}
        </div>
      </div>

      {error && <p className="error">{error}</p>}

      <div className="franja">
        <div><span className="lbl gris">OPORT. ABIERTAS</span><strong className="mono">{abiertas.length}</strong></div>
        <div><span className="lbl gris">EN PIPELINE</span><strong className="mono">{quetzales(abiertas.reduce((s, o) => s + Number(o.montoEstimado), 0))}</strong></div>
        <div><span className="lbl gris">COTIZACIONES</span><strong className="mono">{cotizaciones.length}</strong></div>
        <div><span className="lbl gris">TICKETS ABIERTOS</span><strong className="mono">{c.tickets.filter((t) => ['ABIERTO', 'EN_PROCESO'].includes(t.estado)).length}</strong></div>
      </div>

      <div className="dos-columnas">
        <div className="pila">
          <section className="caja">
            <span className="lbl">// DATOS</span>
            <dl className="datos">
              <dt>Teléfono</dt><dd>{c.telefono ?? '—'}</dd>
              <dt>Dirección</dt><dd>{c.direccion ?? '—'}</dd>
            </dl>
          </section>
          <Contactos clienteId={c.id} contactos={c.contactos} alCambiar={cargar} />
        </div>
        <Historial clienteId={c.id} actividades={c.actividades} alCambiar={cargar} />
      </div>

      <Seccion titulo="OPORTUNIDADES" vacio="Sin oportunidades. El pipeline se habilita en el incremento 2.">
        {c.oportunidades.map((o) => (
          <tr key={o.id}>
            <td><strong>{o.titulo}</strong></td>
            <td>{etiqueta(o.lineaServicio)}</td>
            <td><span className="chip">{etiqueta(o.etapa)}</span></td>
            <td className="mono derecha">{quetzales(o.montoEstimado)}</td>
          </tr>
        ))}
      </Seccion>
      <Seccion titulo="COTIZACIONES" vacio="Sin cotizaciones. Se habilitan en el incremento 3.">
        {cotizaciones.map((q) => (
          <tr key={q.id}>
            <td className="mono">{q.numero} v{q.version}</td>
            <td>{q.oportunidad}</td>
            <td><span className="chip">{etiqueta(q.estado)}</span></td>
            <td className="mono derecha">{quetzales(q.total)}</td>
          </tr>
        ))}
      </Seccion>
      <div className="dos-columnas">
        <Seccion titulo="PROYECTOS" vacio="Sin proyectos. Se habilitan en el incremento 3.">
          {c.proyectos.map((p) => (
            <tr key={p.id}><td><strong>{p.nombre}</strong></td><td><span className="chip">{etiqueta(p.estado)}</span></td></tr>
          ))}
        </Seccion>
        <Seccion titulo="TICKETS" vacio="Sin tickets. El soporte se habilita en el incremento 2.">
          {c.tickets.map((t) => (
            <tr key={t.id}><td><strong>{t.asunto}</strong></td><td><span className="chip">{etiqueta(t.estado)}</span></td><td className="mono pequeno">{fecha(t.createdAt)}</td></tr>
          ))}
        </Seccion>
      </div>
    </div>
  );
}

function Seccion({ titulo, vacio, children }: { titulo: string; vacio: string; children: React.ReactNode[] }) {
  return (
    <section className="caja">
      <span className="lbl">// {titulo}</span>
      {children.length === 0 ? (
        <p className="tenue pequeno">{vacio}</p>
      ) : (
        <div className="tabla-interna"><table><tbody>{children}</tbody></table></div>
      )}
    </section>
  );
}

// ---------- Contactos ----------

function Contactos({ clienteId, contactos, alCambiar }: { clienteId: number; contactos: Contacto[]; alCambiar: () => void }) {
  const [editando, setEditando] = useState<number | 'nuevo' | null>(null);
  const [form, setForm] = useState(CONTACTO_VACIO);
  const [error, setError] = useState('');

  const abrir = (ct?: Contacto) => {
    setError('');
    setEditando(ct ? ct.id : 'nuevo');
    setForm(ct ? { nombre: ct.nombre, cargo: ct.cargo ?? '', correo: ct.correo ?? '', telefono: ct.telefono ?? '' } : CONTACTO_VACIO);
  };

  const enviar = async (cuerpo: object, contactoId?: number, metodo = contactoId ? 'PATCH' : 'POST') => {
    setError('');
    try {
      await api(`/clientes/${clienteId}/contactos${contactoId ? `/${contactoId}` : ''}`, { method: metodo, body: metodo === 'DELETE' ? undefined : JSON.stringify(cuerpo) });
      setEditando(null);
      alCambiar();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const guardar = (e: FormEvent) => {
    e.preventDefault();
    const limpio = Object.fromEntries(Object.entries(form).filter(([k, v]) => v.trim() !== '' || k === 'nombre'));
    enviar(limpio, editando === 'nuevo' ? undefined : (editando as number));
  };

  return (
    <section className="caja">
      <div className="fila-titulo">
        <span className="lbl">// CONTACTOS ({contactos.length})</span>
        {editando === null && <button className="btn btn-borde pequeno" onClick={() => abrir()}>+ Agregar</button>}
      </div>
      {error && <p className="error">{error}</p>}

      {editando !== null && (
        <form className="formulario compacto" onSubmit={guardar}>
          <div className="campos">
            <label>Nombre *<input value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} required minLength={2} /></label>
            <label>Cargo<input value={form.cargo} onChange={(e) => setForm({ ...form, cargo: e.target.value })} /></label>
            <label>Correo<input type="email" value={form.correo} onChange={(e) => setForm({ ...form, correo: e.target.value })} /></label>
            <label>Teléfono<input value={form.telefono} onChange={(e) => setForm({ ...form, telefono: e.target.value })} /></label>
          </div>
          <div className="acciones">
            <button className="btn btn-principal pequeno" type="submit">Guardar</button>
            <button className="btn btn-borde pequeno" type="button" onClick={() => setEditando(null)}>Cancelar</button>
          </div>
        </form>
      )}

      {contactos.length === 0 && editando === null && <p className="tenue pequeno">Este cliente aún no tiene contactos.</p>}
      <ul className="lista-contactos">
        {contactos.map((ct) => (
          <li key={ct.id}>
            <div>
              <strong>{ct.nombre}</strong> {ct.principal && <span className="chip ok">Principal</span>}
              <div className="tenue pequeno">{[ct.cargo, ct.correo, ct.telefono].filter(Boolean).join(' · ') || 'Sin datos de contacto'}</div>
            </div>
            <div className="acciones-mini">
              {!ct.principal && <button className="enlace" onClick={() => enviar({ principal: true }, ct.id)}>Hacer principal</button>}
              <button className="enlace" onClick={() => abrir(ct)}>Editar</button>
              <button className="enlace peligro" onClick={() => window.confirm(`¿Eliminar a ${ct.nombre}?`) && enviar({}, ct.id, 'DELETE')}>Eliminar</button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

// ---------- Historial de seguimiento ----------

function Historial({ clienteId, actividades, alCambiar }: { clienteId: number; actividades: Actividad[]; alCambiar: () => void }) {
  const [tipo, setTipo] = useState('LLAMADA');
  const [notas, setNotas] = useState('');
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  const registrar = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setGuardando(true);
    try {
      await api(`/clientes/${clienteId}/actividades`, { method: 'POST', body: JSON.stringify({ tipo, notas }) });
      setNotas('');
      alCambiar();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <section className="caja">
      <span className="lbl">// HISTORIAL DE SEGUIMIENTO</span>
      <form className="registro" onSubmit={registrar}>
        <div className="tipos" role="group" aria-label="Tipo de actividad">
          {TIPOS.map((t) => (
            <button key={t} type="button" className={t === tipo ? 'tipo activo' : 'tipo'} onClick={() => setTipo(t)} aria-pressed={t === tipo}>
              {etiqueta(t)}
            </button>
          ))}
        </div>
        <label className="sr" htmlFor="notas">Notas</label>
        <textarea id="notas" rows={3} value={notas} onChange={(e) => setNotas(e.target.value)} placeholder="¿Qué se habló o qué se acordó?" required minLength={2} />
        {error && <p className="error">{error}</p>}
        <button className="btn btn-principal pequeno" type="submit" disabled={guardando || notas.trim().length < 2}>
          {guardando ? 'Guardando…' : 'Registrar'}
        </button>
      </form>

      {actividades.length === 0 ? (
        <p className="tenue pequeno">Sin actividades. Registra aquí cada llamada, mensaje o visita para no perder el hilo.</p>
      ) : (
        <ol className="linea-tiempo">
          {actividades.map((a) => (
            <li key={a.id}>
              <div className="lt-cabecera">
                <span className="chip">{etiqueta(a.tipo)}</span>
                <span className="mono pequeno tenue">{fechaHora(a.fecha)} · {a.usuario.nombre}</span>
              </div>
              <p>{a.notas}</p>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
