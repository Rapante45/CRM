import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsuariosModule } from './usuarios/usuarios.module';
import { SaludModule } from './salud/salud.module';
import { ClientesModule } from './clientes/clientes.module';
import { ProspectosModule } from './prospectos/prospectos.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }), // lee el archivo .env
    PrismaModule,
    AuthModule, // protege todas las rutas (token + rol)
    UsuariosModule,
    SaludModule,
    ClientesModule,
    ProspectosModule,
  ],
})
export class AppModule {}
