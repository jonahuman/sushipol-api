import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { Prisma, PrismaClient } from '@prisma/client';
import { buildDatabaseUrl } from '../config/database-url';

/** Códigos Prisma de fallo transitorio de conexión (BD caída / red / timeout). */
const TRANSIENT_CODES = new Set(['P1001', 'P1002', 'P1008', 'P1017']);

/** El hosting compartido corta conexiones MySQL inactivas; un ping cada 4 min las mantiene vivas. */
const KEEPALIVE_MS = 4 * 60_000;

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(PrismaService.name);
  private keepalive?: NodeJS.Timeout;

  constructor() {
    // Componemos la URL en runtime desde DB_HOST/DB_PORT/DB_USER/DB_PASSWORD/DB_NAME.
    // Esto pisa el `url = env("DATABASE_URL")` del schema.prisma, así que el
    // schema sigue siendo válido para los comandos CLI sin tener que duplicar
    // la URL en .env.
    super({ datasourceUrl: buildDatabaseUrl() });
  }

  async onModuleInit() {
    // Si la BD remota está caída justo al arrancar, no tumbamos el server:
    // Prisma reintenta la conexión solo en la primera consulta que llegue.
    try {
      await this.$connect();
    } catch (err) {
      this.logger.warn(
        `BD no disponible al arrancar (se reintentará en la primera consulta): ${(err as Error).message}`,
      );
    }

    // Keepalive: evita que Hostinger cierre la conexión por inactividad y,
    // si igual se cayó, fuerza la reconexión antes de que llegue un usuario.
    this.keepalive = setInterval(() => {
      this.$queryRaw`SELECT 1`.catch((e) =>
        this.logger.warn(`Keepalive BD falló: ${(e as Error).message}`),
      );
    }, KEEPALIVE_MS);
    // No mantener vivo el proceso solo por el timer.
    this.keepalive.unref?.();
  }

  onModuleDestroy() {
    if (this.keepalive) clearInterval(this.keepalive);
  }

  /**
   * Ejecuta una operación y la reintenta (con backoff) si falló por un corte
   * transitorio de conexión. Usar en escrituras que no deben perderse, p. ej.:
   *   this.prisma.withRetry(() => this.prisma.cookieConsent.create({ ... }))
   */
  async withRetry<T>(fn: () => Promise<T>, retries = 2, delayMs = 400): Promise<T> {
    try {
      return await fn();
    } catch (err) {
      const transient =
        err instanceof Prisma.PrismaClientInitializationError ||
        (err instanceof Prisma.PrismaClientKnownRequestError &&
          TRANSIENT_CODES.has(err.code));
      if (!transient || retries <= 0) throw err;
      this.logger.warn(
        `Conexión BD transitoriamente caída; reintentando en ${delayMs}ms (quedan ${retries})...`,
      );
      await new Promise((r) => setTimeout(r, delayMs));
      return this.withRetry(fn, retries - 1, delayMs * 2);
    }
  }
}
