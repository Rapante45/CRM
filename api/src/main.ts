import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Todas las rutas empiezan con /api  (ej. http://localhost:3000/api/salud)
  app.setGlobalPrefix('api');

  // Valida los datos que llegan (DTOs) y descarta campos que no se esperan
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));

  // Permite que el frontend (Vite, puerto 5173) llame a la API
  app.enableCors({ origin: process.env.WEB_URL ?? 'http://localhost:5173' });

  const port = Number(process.env.PORT ?? 3000);
  await app.listen(port);
  console.log(`API del CRM lista en http://localhost:${port}/api`);
}
bootstrap();
