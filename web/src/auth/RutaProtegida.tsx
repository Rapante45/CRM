import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext';
import type { Rol } from './tipos';

// Envuelve una pantalla: exige sesión y, si se indica, uno de los roles permitidos
export function RutaProtegida({ roles, children }: { roles?: Rol[]; children: ReactNode }) {
  const { usuario, cargando } = useAuth();
  const ubicacion = useLocation();

  if (cargando) return <div className="cargando mono">Cargando…</div>;
  if (!usuario) return <Navigate to="/login" replace state={{ desde: ubicacion.pathname }} />;

  if (roles && !roles.includes(usuario.rol)) {
    return (
      <section className="caja vacio">
        <span className="lbl">// ACCESO RESTRINGIDO</span>
        <h2>No tienes permiso para ver esta sección</h2>
        <p className="tenue">Si crees que deberías tener acceso, pídeselo al administrador.</p>
      </section>
    );
  }
  return <>{children}</>;
}
