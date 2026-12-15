import { useState, type FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

export function Login() {
  const { usuario, iniciarSesion } = useAuth();
  const navegar = useNavigate();
  const ubicacion = useLocation();
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  const destino = (ubicacion.state as { desde?: string } | null)?.desde ?? '/';
  if (usuario) return <Navigate to={destino} replace />;

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setEnviando(true);
    try {
      await iniciarSesion(correo, contrasena);
      navegar(destino, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo iniciar sesión');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="login plano">
      <div className="login-cabecera">
        <span className="logo-caja grande">
          <img src="/logo-techworld.png" alt="Technology World" />
        </span>
        <span className="mono tenue-claro">sistema interno</span>
      </div>

      <div className="login-cuerpo">
        <div className="login-titulo">
          <span className="mono naranja">// CRM</span>
          <h1>
            CRM
            <br />
            Techworld
          </h1>
          <p>Del primer mensaje a la instalación y el soporte: cada cliente, cotización y ticket con su historial completo.</p>
          <ol className="flujo">
            <li><span className="mono">01</span>Prospecto</li>
            <li><span className="mono">02</span>Cotización</li>
            <li><span className="mono">03</span>Instalación</li>
            <li><span className="mono">04</span>Soporte</li>
          </ol>
        </div>

        <form className="login-form" onSubmit={enviar} noValidate>
          <span className="lbl">ACCESO</span>
          <h2>Iniciar sesión</h2>

          <label htmlFor="correo">Correo de la empresa</label>
          <input id="correo" type="email" autoComplete="username" value={correo} onChange={(e) => setCorreo(e.target.value)} placeholder="nombre@technologyworld.gt" required />

          <label htmlFor="contrasena">Contraseña</label>
          <input id="contrasena" type="password" autoComplete="current-password" value={contrasena} onChange={(e) => setContrasena(e.target.value)} placeholder="••••••••" required />

          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}

          <button className="btn btn-principal ancho" type="submit" disabled={enviando || !correo || !contrasena}>
            {enviando ? 'Entrando…' : 'Entrar al CRM →'}
          </button>
          <p className="tenue pequeno">¿Sin cuenta? Solicítala al administrador.</p>
        </form>
      </div>
    </div>
  );
}
