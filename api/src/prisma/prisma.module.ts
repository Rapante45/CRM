import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

// Global: cualquier módulo puede usar PrismaService sin volver a importarlo
@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
