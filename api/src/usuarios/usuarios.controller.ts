import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { Roles, UsuarioActual } from '../auth/decoradores';
import { UsuarioToken } from '../auth/roles';
import { ActualizarUsuarioDto, CrearUsuarioDto } from './dto/usuario.dto';
import { UsuariosService } from './usuarios.service';

// Solo el administrador gestiona usuarios (RF-03)
@Roles('ADMIN')
@Controller('usuarios')
export class UsuariosController {
  constructor(private readonly usuarios: UsuariosService) {}

  @Get()
  listar() {
    return this.usuarios.listar();
  }

  // GET /api/usuarios/vendedores  →  para asignar clientes (gerencia también lo necesita)
  @Roles('ADMIN', 'GERENTE')
  @Get('vendedores')
  vendedores() {
    return this.usuarios.vendedores();
  }

  @Post()
  crear(@Body() dto: CrearUsuarioDto, @UsuarioActual() yo: UsuarioToken) {
    return this.usuarios.crear(dto, yo.sub);
  }

  @Patch(':id')
  actualizar(@Param('id', ParseIntPipe) id: number, @Body() dto: ActualizarUsuarioDto, @UsuarioActual() yo: UsuarioToken) {
    return this.usuarios.actualizar(id, dto, yo.sub);
  }
}
