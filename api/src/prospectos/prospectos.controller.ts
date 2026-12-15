import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { Roles, UsuarioActual } from '../auth/decoradores';
import { UsuarioToken } from '../auth/roles';
import { CrearActividadDto } from '../clientes/dto/cliente.dto';
import { ActualizarProspectoDto, ConvertirProspectoDto, CrearProspectoDto } from './dto/prospecto.dto';
import { ProspectosService } from './prospectos.service';

@Roles('ADMIN', 'GERENTE', 'VENDEDOR')
@Controller('prospectos')
export class ProspectosController {
  constructor(private readonly prospectos: ProspectosService) {}

  // GET /api/prospectos?estado=ABIERTOS|NUEVO|...&buscar=&vendedorId=
  @Get()
  listar(
    @UsuarioActual() usuario: UsuarioToken,
    @Query('estado') estado?: string,
    @Query('buscar') buscar?: string,
    @Query('vendedorId') vendedorId?: string,
  ) {
    return this.prospectos.listar(usuario, { estado, buscar, vendedorId: vendedorId ? Number(vendedorId) : undefined });
  }

  @Get(':id')
  obtener(@Param('id', ParseIntPipe) id: number, @UsuarioActual() usuario: UsuarioToken) {
    return this.prospectos.obtener(id, usuario);
  }

  @Post()
  crear(@Body() dto: CrearProspectoDto, @UsuarioActual() usuario: UsuarioToken) {
    return this.prospectos.crear(dto, usuario);
  }

  @Patch(':id')
  actualizar(@Param('id', ParseIntPipe) id: number, @Body() dto: ActualizarProspectoDto, @UsuarioActual() usuario: UsuarioToken) {
    return this.prospectos.actualizar(id, dto, usuario);
  }

  @Post(':id/convertir')
  convertir(@Param('id', ParseIntPipe) id: number, @Body() dto: ConvertirProspectoDto, @UsuarioActual() usuario: UsuarioToken) {
    return this.prospectos.convertir(id, dto, usuario);
  }

  @Post(':id/actividades')
  agregarActividad(@Param('id', ParseIntPipe) id: number, @Body() dto: CrearActividadDto, @UsuarioActual() usuario: UsuarioToken) {
    return this.prospectos.agregarActividad(id, dto, usuario);
  }
}
