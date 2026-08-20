import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

/**
 * Bootstrap — Punto de entrada de la aplicacion NestJS
 *
 * Configuraciones globales aplicadas aqui:
 *
 * 1. CORS: Permite peticiones desde el frontend (configurable via .env).
 *    En produccion se debe restringir el origin al dominio real.
 *
 * 2. ValidationPipe global: Valida automaticamente los DTOs en cada
 *    endpoint usando los decoradores de class-validator.
 *    - whitelist: true → descarta propiedades no declaradas en el DTO
 *    - forbidNonWhitelisted: true → lanza error si hay propiedades extra
 *    - transform: true → convierte los tipos automaticamente (string→number)
 *
 * 3. Prefijo global /api: Todas las rutas quedan bajo /api/v1/...
 *    Facilita el versionado y la configuracion del proxy en Vite.
 *
 * 4. enableShutdownHooks: Permite que PrismaService se desconecte
 *    limpiamente de la BD cuando el proceso recibe SIGTERM/SIGINT.
 */
async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // CORS — permite peticiones del frontend
  app.enableCors({
    origin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
    credentials: true,
  });

  // Prefijo global para todas las rutas
  app.setGlobalPrefix('api');

  // Validacion automatica de DTOs
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Desconexion limpia de Prisma al apagar el servidor
  app.enableShutdownHooks();

  const port = process.env.PORT ?? 3000;
  await app.listen(port);
  console.log(`\n🚀 BeloSystem Backend corriendo en: http://localhost:${port}/api`);
}

bootstrap();
