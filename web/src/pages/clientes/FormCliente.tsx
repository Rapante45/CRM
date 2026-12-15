import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../../api';
import { useAuth } from '../../auth/AuthContext';
import { nitEsValido, SECTORES } from '../../utils';
import type { ClienteFicha, Vendedor } from './tipos';

const VACIO = { razonSocial: '', nit: '', sector: '', telefono: '', direccion: '', vendedorId: '' };
const CONTACTO_VACIO = { nombre: '', cargo: '', correo: '', telefono: '' };

// Alta y edición de clientes (RF-05). En el alta se captura también el contacto principal (RF-06).
export function FormCliente() {
  const { id } = useParams();
  const editando = Boolean(id);
  const { usuario } = useAuth();
  const esGerencia = usuario?.rol === 'ADMIN' || usuario?.rol === 'GERENTE';
  const navegar = useNavigate();

  const [datos, setDatos] = useState(VACIO);
  const [contacto, setContacto] = useState(CONTACTO_VACIO);
  const [vendedores, setVendedores] = useState<Vendedor[]>([]);
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [cargando, setCargando] = useState(editando);

  useEffect(() => {
    if (esGerencia) api<Vendedor[]>('/usuarios/vendedores').then(setVendedores).catch(() => {});
  }, [esGerencia]);

  useEffect(() => {
    if (!id) return;
    api<ClienteFicha>(`/clientes/${id}`)
      .then((c) =>
        setDatos({
          razonSocial: c.razonSocial,
          nit: c.nit,
          sector: c.sector ?? '',
          telefono: c.telefono ?? '',
          direccion: c.direccion ?? '',
          vendedorId: String(c.vendedor.id),
        }),
      )
      .catch((e: Error) => setError(e.message))
      .finally(() => setCargando(false));
  }, [id]);

  const cambiar = (campo: keyof typeof VACIO) => (e: { target: { value: string } }) => setDatos({ ...datos, [campo]: e.target.value });
  const nitMal = datos.nit.trim() !== '' && !nitEsValido(datos.nit);

  const guardar = async (e: FormEvent) => {
    e.preventDefault();
    if (nitMal) return;
    setError('');
    setGuardando(true);

    // Solo se envían los campos con contenido
    const cuerpo: Record<string, unknown> = {
      razonSocial: datos.razonSocial,
      nit: datos.nit,
      ...(datos.sector && { sector: datos.sector }),
      ...(datos.telefono && { telefono: datos.telefono }),
      ...(datos.direccion && { direccion: datos.direccion }),
      ...(esGerencia && datos.vendedorId && { vendedorId: Number(datos.vendedorId) }),
    };
    if (!editando && contacto.nombre.trim()) {
      cuerpo.contactoPrincipal = Object.fromEntries(Object.entries(contacto).filter(([, v]) => v.trim() !== ''));
    }

    try {
      const cliente = await api<{ id: number }>(editando ? `/clientes/${id}` : '/clientes', {
        method: editando ? 'PATCH' : 'POST',
        body: JSON.stringify(cuerpo),
      });
      navegar(`/clientes/${cliente.id}`);
    } catch (err) {
      setError((err as Error).message);
      setGuardando(false);
    }
  };

  if (cargando) return <p className="tenue">Cargando…</p>;

  return (
    <form className="pila" onSubmit={guardar}>
      <div className="encabezado">
        <div>
          <Link to={editando ? `/clientes/${id}` : '/clientes'} className="volver">← {editando ? 'Volver a la ficha' : 'Clientes'}</Link>
          <h1>{editando ? 'Editar cliente' : 'Nuevo cliente'}</h1>
        </div>
      </div>

      {error && <p className="error">{error}</p>}

      <section className="caja formulario">
        <span className="lbl">// DATOS DE LA EMPRESA</span>
        <div className="campos">
          <label className="doble">
            Razón social *
            <input value={datos.razonSocial} onChange={cambiar('razonSocial')} required maxLength={150} placeholder="Distribuidora Ejemplo, S.A." />
          </label>
          <label>
            NIT *
            <input value={datos.nit} onChange={cambiar('nit')} required placeholder="576937-K" aria-invalid={nitMal} className={nitMal ? 'invalido' : ''} />
            {nitMal && <span className="ayuda-error">El dígito verificador no coincide</span>}
          </label>
          <label>
            Sector
            <input value={datos.sector} onChange={cambiar('sector')} list="sectores" placeholder="Elige o escribe" />
            <datalist id="sectores">
              {SECTORES.map((s) => <option key={s} value={s} />)}
            </datalist>
          </label>
          <label>
            Teléfono
            <input value={datos.telefono} onChange={cambiar('telefono')} placeholder="2222-3333" />
          </label>
          <label className="doble">
            Dirección
            <input value={datos.direccion} onChange={cambiar('direccion')} placeholder="12 calle 1-25, zona 10, Ciudad de Guatemala" />
          </label>
          {esGerencia && (
            <label>
              Vendedor asignado
              <select value={datos.vendedorId} onChange={cambiar('vendedorId')}>
                <option value="">Yo ({usuario?.nombre})</option>
                {vendedores.filter((v) => v.id !== usuario?.id).map((v) => (
                  <option key={v.id} value={v.id}>{v.nombre}</option>
                ))}
              </select>
            </label>
          )}
        </div>
      </section>

      {!editando && (
        <section className="caja formulario">
          <span className="lbl">// CONTACTO PRINCIPAL (OPCIONAL)</span>
          <div className="campos">
            <label>
              Nombre
              <input value={contacto.nombre} onChange={(e) => setContacto({ ...contacto, nombre: e.target.value })} placeholder="Ana López" />
            </label>
            <label>
              Cargo
              <input value={contacto.cargo} onChange={(e) => setContacto({ ...contacto, cargo: e.target.value })} placeholder="Gerente administrativa" />
            </label>
            <label>
              Correo
              <input type="email" value={contacto.correo} onChange={(e) => setContacto({ ...contacto, correo: e.target.value })} />
            </label>
            <label>
              Teléfono
              <input value={contacto.telefono} onChange={(e) => setContacto({ ...contacto, telefono: e.target.value })} />
            </label>
          </div>
        </section>
      )}

      <div className="acciones">
        <button className="btn btn-principal" type="submit" disabled={guardando || nitMal}>
          {guardando ? 'Guardando…' : editando ? 'Guardar cambios' : 'Crear cliente'}
        </button>
        <Link className="btn btn-borde enlace-btn" to={editando ? `/clientes/${id}` : '/clientes'}>Cancelar</Link>
      </div>
    </form>
  );
}
