import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { Roles, UsuarioActual } from '../auth/decoradores';
import { UsuarioToken } from '../auth/roles';
import { ClientesService } from './clientes.service';
import {
  ActualizarClienteDto,
  ActualizarContactoDto,
  ContactoDto,
  CrearActividadDto,
  CrearClienteDto,
} from './dto/cliente.dto';

// Capa de controladores: recibe la petición HTTP y delega al servicio
@Roles('ADMIN', 'GERENTE', 'VENDEDOR')
@Controller('clientes')
export class ClientesController {
  constructor(private readonly clientes: ClientesService) {}

  // GET /api/clientes?buscar=texto&vendedorId=2&sector=Salud
  @Get()
  listar(
    @UsuarioActual() usuario: UsuarioToken,
    @Query('buscar') buscar?: string,
    @Query('vendedorId') vendedorId?: string,
    @Query('sector') sector?: string,
  ) {
    return this.clientes.listar(usuario, { buscar, sector, vendedorId: vendedorId ? Number(vendedorId) : undefined });
  }

  // GET /api/clientes/5  →  ficha 360°
  @Get(':id')
  obtener(@Param('id', ParseIntPipe) id: number, @UsuarioActual() usuario: UsuarioToken) {
    return this.clientes.obtener(id, usuario);
  }

  @Post()
  crear(@Body() dto: CrearClienteDto, @UsuarioActual() usuario: UsuarioToken) {
    return this.clientes.crear(dto, usuario);
  }

  @Patch(':id')
  actualizar(@Param('id', ParseIntPipe) id: number, @Body() dto: ActualizarClienteDto, @UsuarioActual() usuario: UsuarioToken) {
    return this.clientes.actualizar(id, dto, usuario);
  }

  @Roles('ADMIN', 'GERENTE')
  @Delete(':id')
  eliminar(@Param('id', ParseIntPipe) id: number, @UsuarioActual() usuario: UsuarioToken) {
    return this.clientes.eliminar(id, usuario);
  }

  // ---------- Contactos ----------

  @Post(':id/contactos')
  agregarContacto(@Param('id', ParseIntPipe) id: number, @Body() dto: ContactoDto, @UsuarioActual() usuario: UsuarioToken) {
    return this.clientes.agregarContacto(id, dto, usuario);
  }

  @Patch(':id/contactos/:contactoId')
  actualizarContacto(
    @Param('id', ParseIntPipe) id: number,
    @Param('contactoId', ParseIntPipe) contactoId: number,
    @Body() dto: ActualizarContactoDto,
    @UsuarioActual() usuario: UsuarioToken,
  ) {
    return this.clientes.actualizarContacto(id, contactoId, dto, usuario);
  }

  @Delete(':id/contactos/:contactoId')
  eliminarContacto(
    @Param('id', ParseIntPipe) id: number,
    @Param('contactoId', ParseIntPipe) contactoId: number,
    @UsuarioActual() usuario: UsuarioToken,
  ) {
    return this.clientes.eliminarContacto(id, contactoId, usuario);
  }

  // ---------- Historial ----------

  @Post(':id/actividades')
  agregarActividad(@Param('id', ParseIntPipe) id: number, @Body() dto: CrearActividadDto, @UsuarioActual() usuario: UsuarioToken) {
    return this.clientes.agregarActividad(id, dto, usuario);
  }
}
