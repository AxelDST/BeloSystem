import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';

/**
 * AppModule — Modulo raiz de la aplicacion NestJS
 *
 * Responsabilidades:
 * - ConfigModule.forRoot(): carga variables de entorno del archivo
 *   .env usando el paquete @nestjs/config (envoltura de dotenv).
 *   isGlobal: true lo hace disponible en toda la app sin reimportar.
 * - PrismaModule: modulo de base de datos (global, ver prisma.module.ts).
 *
 * A medida que agreguemos funcionalidades, registraremos aqui
 * los modulos de cada dominio (AuthModule, UsersModule, etc.).
 */
@Module({
  imports: [
    // Carga .env automaticamente en toda la aplicacion
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // Base de datos — disponible globalmente
    PrismaModule,

    // TODO: agregar modulos de dominio a medida que se desarrollen
    // AuthModule,
    // UsersModule,
    // AuditModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
