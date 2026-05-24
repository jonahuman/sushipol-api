import { Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { buildDatabaseUrl } from '../config/database-url';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  constructor() {
    // Componemos la URL en runtime desde DB_HOST/DB_PORT/DB_USER/DB_PASSWORD/DB_NAME.
    // Esto pisa el `url = env("DATABASE_URL")` del schema.prisma, así que el
    // schema sigue siendo válido para los comandos CLI sin tener que duplicar
    // la URL en .env.
    super({ datasourceUrl: buildDatabaseUrl() });
  }

  async onModuleInit() {
    await this.$connect();
  }
}
