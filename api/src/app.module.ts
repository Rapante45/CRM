import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsuariosModule } from './usuarios/usuarios.module';
import { SaludModule } from './salud/salud.module';
import { ClientesModule } from './clientes/clientes.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }), // lee el archivo .env
    PrismaModule,
    AuthModule, // protege todas las rutas (token + rol)
    UsuariosModule,
    SaludModule,
    ClientesModule,
  ],
})
export class AppModule {}
