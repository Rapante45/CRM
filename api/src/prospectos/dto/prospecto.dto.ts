import { Transform } from 'class-transformer';
import { IsBoolean, IsEmail, IsIn, IsInt, IsNumber, IsOptional, IsString, MaxLength, Min, MinLength } from 'class-validator';
import { EsNit } from '../../comun/nit';

export const LINEAS = ['CENTRALES', 'CABLEADO', 'NETWORKING', 'WIFI', 'VIDEOVIGILANCIA', 'INTERNET', 'COMPUTO'] as const;
export type Linea = (typeof LINEAS)[number];

// Orígenes que se registran a mano (SITIO_WEB solo lo usa el formulario público)
export const ORIGENES_MANUALES = ['WHATSAPP', 'LLAMADA', 'CORREO', 'REFERIDO', 'VISITA', 'REDES'] as const;
export const ESTADOS_EDITABLES = ['NUEVO', 'CONTACTADO', 'CALIFICADO', 'DESCARTADO'] as const;

const mayusculas = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim().toUpperCase() : value);

export class CrearProspectoDto {
  @IsString() @MinLength(2, { message: 'El nombre es obligatorio' }) @MaxLength(100)
  nombre!: string;

  @IsOptional() @IsString() @MaxLength(150)
  empresa?: string;

  @IsOptional() @IsEmail({}, { message: 'El correo no es válido' })
  correo?: string;

  @IsOptional() @IsString() @MaxLength(30)
  telefono?: string;

  @IsIn(ORIGENES_MANUALES, { message: 'Origen no válido' })
  origen!: (typeof ORIGENES_MANUALES)[number];

  @IsOptional() @IsIn(LINEAS, { message: 'Línea de servicio no válida' })
  servicioInteres?: Linea;

  @IsOptional() @IsString() @MaxLength(2000)
  mensaje?: string;

  @IsOptional() @IsInt()
  vendedorId?: number;
}

export class ActualizarProspectoDto {
  @IsOptional() @IsString() @MinLength(2) @MaxLength(100)
  nombre?: string;

  @IsOptional() @IsString() @MaxLength(150)
  empresa?: string;

  @IsOptional() @IsEmail({}, { message: 'El correo no es válido' })
  correo?: string;

  @IsOptional() @IsString() @MaxLength(30)
  telefono?: string;

  @IsOptional() @IsIn(LINEAS, { message: 'Línea de servicio no válida' })
  servicioInteres?: Linea;

  @IsOptional() @IsString() @MaxLength(2000)
  mensaje?: string;

  // RF-12: calificar el prospecto
  @IsOptional() @IsIn(ESTADOS_EDITABLES, { message: 'Estado no válido' })
  estado?: (typeof ESTADOS_EDITABLES)[number];

  // RF-11: asignar (solo gerencia)
  @IsOptional() @IsInt()
  vendedorId?: number;
}

// RF-13: convertir en cliente (nuevo o existente) y, si se quiere, abrir una oportunidad
export class ConvertirProspectoDto {
  @IsOptional() @IsInt()
  clienteExistenteId?: number;

  @IsOptional() @IsString() @MinLength(2) @MaxLength(150)
  razonSocial?: string;

  @IsOptional() @EsNit()
  nit?: string;

  @IsOptional() @IsString() @MaxLength(60)
  sector?: string;

  @IsOptional() @IsBoolean()
  crearOportunidad?: boolean;

  @IsOptional() @IsNumber({}, { message: 'El monto debe ser un número' }) @Min(0)
  montoEstimado?: number;
}

// Formulario "Solicitar info" del sitio web (público, sin sesión)
export class ProspectoWebDto {
  @IsString() @MinLength(2, { message: 'Escribe tu nombre' }) @MaxLength(100)
  nombre!: string;

  @IsEmail({}, { message: 'Escribe un correo válido' })
  correo!: string;

  @IsString() @MinLength(6, { message: 'Escribe un teléfono válido' }) @MaxLength(30)
  telefono!: string;

  @IsOptional() @IsString() @MaxLength(2000)
  mensaje?: string;

  @IsOptional() @IsString() @MaxLength(150)
  empresa?: string;

  @IsOptional() @Transform(mayusculas) @IsIn(LINEAS, { message: 'Servicio no válido' })
  servicio?: Linea;

  // Campo trampa (honeypot): invisible para personas; si viene lleno, es un bot
  @IsOptional() @IsString()
  company?: string;
}
