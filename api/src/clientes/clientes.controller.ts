import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import { Roles } from '../auth/decoradores';
import { ClientesService } from './clientes.service';

// Capa de controladores: recibe la petición HTTP y delega al servicio
@Roles('ADMIN', 'GERENTE', 'VENDEDOR')
@Controller('clientes')
export class ClientesController {
  constructor(private readonly clientes: ClientesService) {}

  // GET /api/clientes?buscar=texto
  @Get()
  listar(@Query('buscar') buscar?: string) {
    return this.clientes.listar(buscar);
  }

  // GET /api/clientes/5
  @Get(':id')
  obtener(@Param('id', ParseIntPipe) id: number) {
    return this.clientes.obtener(id);
  }
}
