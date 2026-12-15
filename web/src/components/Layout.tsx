import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { NOMBRE_ROL } from '../auth/tipos';
import { MODULOS } from '../modulos';

// Estructura común de todas las pantallas internas (Opción 2 · Plano técnico):
// barra superior azul marino con pestañas según el rol del usuario.
export function Layout() {
  const { usuario, cerrarSesion } = useAuth();
  const navegar = useNavigate();
  const [menuAbierto, setMenuAbierto] = useState(false);
  if (!usuario) return null;

  const visibles = MODULOS.filter((m) => m.roles.includes(usuario.rol));
  const iniciales = usuario.nombre
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const salir = () => {
    cerrarSesion();
    navegar('/login');
  };

  return (
    <div className="app">
      <header className="barra">
        <div className="marca">
          <span className="logo-caja">
            <img src="/logo-techworld.png" alt="Technology World" />
          </span>
          <span className="mono naranja">// CRM</span>
        </div>
        <nav className="pestanas" aria-label="Módulos">
          {visibles.map((m) => (
            <NavLink key={m.ruta} to={m.ruta} end={m.ruta === '/'} className={({ isActive }) => (isActive ? 'pestana activa' : 'pestana')}>
              {m.nombre}
            </NavLink>
          ))}
        </nav>
        <div className="usuario-menu">
          <button className="avatar" onClick={() => setMenuAbierto(!menuAbierto)} aria-expanded={menuAbierto} aria-label="Menú de usuario">
            {iniciales}
          </button>
          {menuAbierto && (
            <div className="desplegable">
              <strong>{usuario.nombre}</strong>
              <span className="tenue">{usuario.correo}</span>
              <span className="mono etiqueta-rol">{NOMBRE_ROL[usuario.rol]}</span>
              <button className="btn btn-borde" onClick={salir}>
                Cerrar sesión
              </button>
            </div>
          )}
        </div>
      </header>
      <main className="contenido">
        <Outlet />
      </main>
    </div>
  );
}
