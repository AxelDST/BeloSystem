import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '../generated/prisma';

/**
 * PrismaService — Wrapper de PrismaClient para NestJS
 *
 * Al extender PrismaClient, este servicio hereda todos los
 * metodos del ORM (user.findMany, sale.create, etc.) y ademas
 * gestiona el ciclo de vida de la conexion junto con el modulo.
 *
 * NOTA sobre Prisma v7:
 * El cliente ya no se exporta desde "@prisma/client" sino desde
 * la ruta de output configurada en schema.prisma (src/generated/prisma).
 * Ademas se usa moduleFormat="cjs" para compatibilidad con NestJS (CommonJS).
 *
 * Ciclo de vida:
 * - onModuleInit: se conecta cuando NestJS inicializa el modulo
 * - onModuleDestroy: se desconecta cuando el servidor se apaga
 */
@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
