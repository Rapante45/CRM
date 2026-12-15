import { Controller, Get } from '@nestjs/common';
import { Publico } from '../auth/decoradores';
import { PrismaService } from '../prisma/prisma.service';

// GET /api/salud  →  comprueba que la API responde y que llega a Supabase
@Publico()
@Controller('salud')
export class SaludController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async revisar() {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return { api: 'ok', baseDeDatos: 'ok', hora: new Date().toISOString() };
    } catch (error) {
      return { api: 'ok', baseDeDatos: 'error', detalle: (error as Error).message };
    }
  }
}
