import { IsBoolean, IsEmail, IsIn, IsOptional, IsString, MinLength } from 'class-validator';
import { ROLES, Rol } from '../../auth/roles';

export class CrearUsuarioDto {
  @IsString()
  @MinLength(3, { message: 'El nombre debe tener al menos 3 letras' })
  nombre!: string;

  @IsEmail({}, { message: 'Escribe un correo válido' })
  correo!: string;

  @IsString()
  @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres' })
  contrasena!: string;

  @IsIn(ROLES, { message: 'Rol no válido' })
  rol!: Rol;
}

export class ActualizarUsuarioDto {
  @IsOptional()
  @IsString()
  @MinLength(3)
  nombre?: string;

  @IsOptional()
  @IsIn(ROLES, { message: 'Rol no válido' })
  rol?: Rol;

  @IsOptional()
  @IsBoolean()
  activo?: boolean;

  @IsOptional()
  @IsString()
  @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres' })
  contrasena?: string;
}
