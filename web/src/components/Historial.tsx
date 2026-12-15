import { useState, type FormEvent } from 'react';
import { api } from '../api';
import { etiqueta, fechaHora } from '../utils';

export interface Actividad {
  id: number;
  tipo: string;
  notas: string | null;
  fecha: string;
  usuario: { nombre: string };
}

const TIPOS = ['LLAMADA', 'WHATSAPP', 'CORREO', 'VISITA', 'NOTA'];

// Historial de seguimiento (RF-35): se usa en la ficha del cliente y en la del prospecto
export function Historial({ endpoint, actividades, alCambiar, deshabilitado }: {
  endpoint: string;
  actividades: Actividad[];
  alCambiar: () => void;
  deshabilitado?: boolean;
}) {
  const [tipo, setTipo] = useState('LLAMADA');
  const [notas, setNotas] = useState('');
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  const registrar = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setGuardando(true);
    try {
      await api(endpoint, { method: 'POST', body: JSON.stringify({ tipo, notas }) });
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
      {!deshabilitado && (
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
      )}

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
