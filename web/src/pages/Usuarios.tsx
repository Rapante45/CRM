import { useEffect, useState, type FormEvent } from 'react';
import { api } from '../api';
import { useAuth } from '../auth/AuthContext';
import { NOMBRE_ROL, type Rol, type Usuario } from '../auth/tipos';

interface UsuarioFila extends Usuario {
  activo: boolean;
}

const ROLES: Rol[] = ['ADMIN', 'GERENTE', 'VENDEDOR', 'TECNICO'];
const VACIO = { nombre: '', correo: '', contrasena: '', rol: 'VENDEDOR' as Rol };

// Gestión de usuarios (solo administrador): crear, cambiar rol y activar/desactivar
export function Usuarios() {
  const { usuario: yo } = useAuth();
  const [usuarios, setUsuarios] = useState<UsuarioFila[]>([]);
  const [form, setForm] = useState(VACIO);
  const [mostrarForm, setMostrarForm] = useState(false);
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');

  const cargar = () => api<UsuarioFila[]>('/usuarios').then(setUsuarios).catch((e: Error) => setError(e.message));
  useEffect(() => {
    cargar();
  }, []);

  const crear = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await api('/usuarios', { method: 'POST', body: JSON.stringify(form) });
      setAviso(`Usuario ${form.correo} creado.`);
      setForm(VACIO);
      setMostrarForm(false);
      cargar();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const actualizar = async (id: number, cambios: Partial<UsuarioFila>) => {
    setError('');
    setAviso('');
    try {
      await api(`/usuarios/${id}`, { method: 'PATCH', body: JSON.stringify(cambios) });
      cargar();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <div className="pila">
      <div className="encabezado">
        <div>
          <span className="lbl">ADMINISTRACIÓN</span>
          <h1>Usuarios</h1>
        </div>
        <button className="btn btn-principal" onClick={() => setMostrarForm(!mostrarForm)}>
          {mostrarForm ? 'Cancelar' : '+ Nuevo usuario'}
        </button>
      </div>

      {aviso && <p className="exito">{aviso}</p>}
      {error && <p className="error">{error}</p>}

      {mostrarForm && (
        <form className="caja formulario" onSubmit={crear}>
          <span className="lbl">// NUEVO USUARIO</span>
          <div className="campos">
            <label>
              Nombre completo
              <input value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} required />
            </label>
            <label>
              Correo
              <input type="email" value={form.correo} onChange={(e) => setForm({ ...form, correo: e.target.value })} required />
            </label>
            <label>
              Contraseña inicial (mín. 8)
              <input type="password" minLength={8} value={form.contrasena} onChange={(e) => setForm({ ...form, contrasena: e.target.value })} required />
            </label>
            <label>
              Rol
              <select value={form.rol} onChange={(e) => setForm({ ...form, rol: e.target.value as Rol })}>
                {ROLES.map((r) => (
                  <option key={r} value={r}>{NOMBRE_ROL[r]}</option>
                ))}
              </select>
            </label>
          </div>
          <button className="btn btn-principal" type="submit">Crear usuario</button>
        </form>
      )}

      <div className="tabla-caja">
        <table>
          <thead>
            <tr>
              <th>NOMBRE</th>
              <th>CORREO</th>
              <th>ROL</th>
              <th>ESTADO</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {usuarios.map((u) => {
              const soyYo = u.id === yo?.id;
              return (
                <tr key={u.id} className={u.activo ? '' : 'inactivo'}>
                  <td><strong>{u.nombre}</strong>{soyYo && <span className="mono pequeno tenue"> (tú)</span>}</td>
                  <td className="mono">{u.correo}</td>
                  <td>
                    <select aria-label={`Rol de ${u.nombre}`} value={u.rol} disabled={soyYo} onChange={(e) => actualizar(u.id, { rol: e.target.value as Rol })}>
                      {ROLES.map((r) => (
                        <option key={r} value={r}>{NOMBRE_ROL[r]}</option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <span className={u.activo ? 'chip ok' : 'chip'}>{u.activo ? 'Activo' : 'Inactivo'}</span>
                  </td>
                  <td className="derecha">
                    {!soyYo && (
                      <button className="btn btn-borde pequeno" onClick={() => actualizar(u.id, { activo: !u.activo })}>
                        {u.activo ? 'Desactivar' : 'Activar'}
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
