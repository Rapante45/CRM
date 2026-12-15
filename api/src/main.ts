import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Todas las rutas empiezan con /api  (ej. http://localhost:3000/api/salud)
  app.setGlobalPrefix('api');

  // Valida los datos que llegan (DTOs) y descarta campos que no se esperan
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));

  // Sitios que pueden llamar a la API: el CRM (WEB_URL) y el sitio web de Techworld (CORS_SITIOS)
  const origenes = [process.env.WEB_URL ?? 'http://localhost:5173', ...(process.env.CORS_SITIOS ?? '').split(',')]
    .map((o) => o.trim())
    .filter(Boolean);
  app.enableCors({ origin: origenes });

  // Detrás de un proxy (Railway, Render) la IP real viene en X-Forwarded-For
  app.getHttpAdapter().getInstance().set('trust proxy', 1);

  const port = Number(process.env.PORT ?? 3000);
  await app.listen(port);
  console.log(`API del CRM lista en http://localhost:${port}/api`);
}
bootstrap();
