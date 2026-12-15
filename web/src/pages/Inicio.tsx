import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { NOMBRE_ROL } from '../auth/tipos';
import { MODULOS } from '../modulos';

function saludo() {
  const h = new Date().getHours();
  return h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches';
}

// Panel inicial. Los indicadores reales (ventas, pipeline, tickets) llegan en los incrementos 2 a 4.
export function Inicio() {
  const { usuario } = useAuth();
  if (!usuario) return null;
  const fecha = new Date().toLocaleDateString('es-GT', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const modulos = MODULOS.filter((m) => m.ruta !== '/' && m.roles.includes(usuario.rol));

  return (
    <div className="pila">
      <div className="encabezado">
        <div>
          <span className="lbl">{fecha.toUpperCase()}</span>
          <h1>
            {saludo()}, {usuario.nombre.split(' ')[0]}.
          </h1>
          <p className="tenue">Entraste como {NOMBRE_ROL[usuario.rol].toLowerCase()}.</p>
        </div>
      </div>

      <section className="caja">
        <span className="lbl">// TUS MÓDULOS</span>
        <div className="rejilla-modulos">
          {modulos.map((m) => (
            <Link key={m.ruta} to={m.ruta} className={m.listo ? 'tarjeta-modulo' : 'tarjeta-modulo pendiente'}>
              <strong>{m.nombre}</strong>
              <span className="mono pequeno">{m.listo ? 'Disponible' : m.incremento}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
