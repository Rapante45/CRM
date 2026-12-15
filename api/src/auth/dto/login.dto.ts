import { IsEmail, IsString, MinLength } from 'class-validator';

export class LoginDto {
  @IsEmail({}, { message: 'Escribe un correo válido' })
  correo!: string;

  @IsString()
  @MinLength(1, { message: 'Escribe tu contraseña' })
  contrasena!: string;
}
