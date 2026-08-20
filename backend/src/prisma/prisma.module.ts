import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

/**
 * PrismaModule — Modulo global de base de datos
 *
 * Al decorarlo con @Global(), hacemos que PrismaService este
 * disponible en TODOS los modulos de la aplicacion sin necesidad
 * de importarlo explicitamente en cada uno.
 * Solo se importa una vez en AppModule.
 */
@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
