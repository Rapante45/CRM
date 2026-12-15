import { Body, Controller, Get, HttpCode, Post } from '@nestjs/common';
import { AuthService } from './auth.service';
import { Publico, UsuarioActual } from './decoradores';
import { LoginDto } from './dto/login.dto';
import { UsuarioToken } from './roles';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  // POST /api/auth/login  { correo, contrasena }  →  { token, usuario }
  @Publico()
  @Post('login')
  @HttpCode(200)
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto.correo, dto.contrasena);
  }

  // GET /api/auth/yo  →  datos del usuario de la sesión actual
  @Get('yo')
  yo(@UsuarioActual() usuario: UsuarioToken) {
    return { id: usuario.sub, nombre: usuario.nombre, correo: usuario.correo, rol: usuario.rol };
  }
}
