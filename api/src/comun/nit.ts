import { registerDecorator, ValidationOptions } from 'class-validator';

// NIT de Guatemala: números + dígito verificador (0-9 o K), calculado con módulo 11.
// Ejemplo válido: 576937-K
export function normalizarNit(nit: string): string {
  return nit.replace(/[\s-]/g, '').toUpperCase();
}

export function nitEsValido(nit: string): boolean {
  const limpio = normalizarNit(nit);
  if (!/^\d{1,12}[\dK]$/.test(limpio)) return false;

  const cuerpo = limpio.slice(0, -1);
  const verificador = limpio.slice(-1);
  let suma = 0;
  for (let i = 0; i < cuerpo.length; i++) {
    suma += Number(cuerpo[i]) * (cuerpo.length + 1 - i);
  }
  const resultado = (11 - (suma % 11)) % 11;
  return verificador === (resultado === 10 ? 'K' : String(resultado));
}

// Formato para guardar y mostrar: 576937-K
export function formatearNit(nit: string): string {
  const limpio = normalizarNit(nit);
  return `${limpio.slice(0, -1)}-${limpio.slice(-1)}`;
}

// Decorador para los DTO: @EsNit()
export function EsNit(opciones?: ValidationOptions) {
  return (objeto: object, propiedad: string) =>
    registerDecorator({
      name: 'esNit',
      target: objeto.constructor,
      propertyName: propiedad,
      options: { message: 'El NIT no es válido (revisa el dígito verificador)', ...opciones },
      validator: { validate: (valor: unknown) => typeof valor === 'string' && nitEsValido(valor) },
    });
}
