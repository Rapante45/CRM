import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

// Capa de servicios: aquí van las reglas de negocio
@Injectable()
export class ClientesService {
  constructor(private readonly prisma: PrismaService) {}

  listar(buscar?: string) {
    return this.prisma.cliente.findMany({
      where: {
        deletedAt: null,
        ...(buscar && {
          OR: [
            { razonSocial: { contains: buscar, mode: 'insensitive' } },
            { nit: { contains: buscar } },
          ],
        }),
      },
      include: { contactos: { where: { principal: true } } },
      orderBy: { razonSocial: 'asc' },
    });
  }

  async obtener(id: number) {
    const cliente = await this.prisma.cliente.findFirst({
      where: { id, deletedAt: null },
      include: { contactos: true, oportunidades: true, tickets: true },
    });
    if (!cliente) throw new NotFoundException(`Cliente ${id} no existe`);
    return cliente;
  }
}
