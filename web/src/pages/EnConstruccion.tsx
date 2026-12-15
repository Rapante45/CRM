import type { Modulo } from '../modulos';

export function EnConstruccion({ modulo }: { modulo: Modulo }) {
  return (
    <section className="caja vacio">
      <span className="lbl">// {modulo.incremento?.toUpperCase()}</span>
      <h2>{modulo.nombre}</h2>
      <p className="tenue">Este módulo se construye en el {modulo.incremento?.toLowerCase()} del plan del proyecto.</p>
    </section>
  );
}
