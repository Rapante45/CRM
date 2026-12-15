import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsEmail,
  IsIn,
  IsInt,
  IsISO8601,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { EsNit } from '../../comun/nit';

export class ContactoDto {
  @IsString()
  @MinLength(2, { message: 'El nombre del contacto es obligatorio' })
  nombre!: string;

  @IsOptional() @IsString() @MaxLength(80)
  cargo?: string;

  @IsOptional() @IsEmail({}, { message: 'El correo del contacto no es válido' })
  correo?: string;

  @IsOptional() @IsString() @MaxLength(30)
  telefono?: string;

  @IsOptional() @IsBoolean()
  principal?: boolean;
}

export class ActualizarContactoDto {
  @IsOptional() @IsString() @MinLength(2)
  nombre?: string;

  @IsOptional() @IsString() @MaxLength(80)
  cargo?: string;

  @IsOptional() @IsEmail({}, { message: 'El correo del contacto no es válido' })
  correo?: string;

  @IsOptional() @IsString() @MaxLength(30)
  telefono?: string;

  @IsOptional() @IsBoolean()
  principal?: boolean;
}

export class CrearClienteDto {
  @IsString()
  @MinLength(2, { message: 'La razón social es obligatoria' })
  @MaxLength(150)
  razonSocial!: string;

  @EsNit()
  nit!: string;

  @IsOptional() @IsString() @MaxLength(60)
  sector?: string;

  @IsOptional() @IsString() @MaxLength(200)
  direccion?: string;

  @IsOptional() @IsString() @MaxLength(30)
  telefono?: string;

  // Solo gerente y administrador pueden asignarlo; a un vendedor se le asigna a sí mismo
  @IsOptional() @IsInt()
  vendedorId?: number;

  @IsOptional()
  @ValidateNested()
  @Type(() => ContactoDto)
  contactoPrincipal?: ContactoDto;
}

export class ActualizarClienteDto {
  @IsOptional() @IsString() @MinLength(2) @MaxLength(150)
  razonSocial?: string;

  @IsOptional() @EsNit()
  nit?: string;

  @IsOptional() @IsString() @MaxLength(60)
  sector?: string;

  @IsOptional() @IsString() @MaxLength(200)
  direccion?: string;

  @IsOptional() @IsString() @MaxLength(30)
  telefono?: string;

  @IsOptional() @IsInt()
  vendedorId?: number;
}

export const TIPOS_ACTIVIDAD = ['LLAMADA', 'VISITA', 'CORREO', 'WHATSAPP', 'NOTA', 'TAREA'] as const;

export class CrearActividadDto {
  @IsIn(TIPOS_ACTIVIDAD, { message: 'Tipo de actividad no válido' })
  tipo!: (typeof TIPOS_ACTIVIDAD)[number];

  @IsString()
  @MinLength(2, { message: 'Escribe una nota' })
  @MaxLength(1000)
  notas!: string;

  // Si no se indica, se usa la fecha y hora actual
  @IsOptional() @IsISO8601()
  fecha?: string;
}
