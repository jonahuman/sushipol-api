import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { Request, Response } from 'express';

/** Códigos Prisma de conectividad: la BD no responde / se cortó / timeout. */
const DB_DOWN_CODES = new Set(['P1001', 'P1002', 'P1008', 'P1017']);

/**
 * Filtro global: convierte cualquier excepción a una respuesta JSON
 * consistente, sin filtrar stack traces ni detalles internos. Errores
 * 5xx solo dicen "Error interno" al cliente; el detalle queda en los
 * logs del servidor correlacionados por X-Request-Id.
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger('Exception');

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse<Response>();
    const req = ctx.getRequest<Request & { id?: string }>();

    // BD inalcanzable (caída/red): 503 con mensaje claro para que el frontend
    // pueda reintentar, en lugar de un 500 genérico. Sin detalles internos.
    const isDbDown =
      exception instanceof Prisma.PrismaClientInitializationError ||
      (exception instanceof Prisma.PrismaClientKnownRequestError &&
        DB_DOWN_CODES.has(exception.code));

    const isHttp = exception instanceof HttpException;
    const status = isDbDown
      ? HttpStatus.SERVICE_UNAVAILABLE
      : isHttp
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;
    const requestId = req.id;

    // Detalle público: solo seguro de exponer en errores 4xx (validación,
    // not found, etc.). Cualquier 5xx → mensaje genérico.
    let publicMessage: string | string[] = isDbDown
      ? 'Servicio temporalmente no disponible. Intenta de nuevo en unos segundos.'
      : 'Error interno';
    if (isHttp && status < 500) {
      const r = exception.getResponse();
      if (typeof r === 'string') publicMessage = r;
      else if (typeof r === 'object' && r !== null && 'message' in r) {
        const m = (r as { message: unknown }).message;
        if (typeof m === 'string' || Array.isArray(m)) publicMessage = m;
      }
    }

    // El log del servidor sí incluye el detalle completo.
    if (status >= 500) {
      this.logger.error(
        `[${requestId ?? '-'}] ${req.method} ${req.url} → ${status}`,
        exception instanceof Error ? exception.stack : String(exception),
      );
    } else {
      this.logger.warn(`[${requestId ?? '-'}] ${req.method} ${req.url} → ${status}`);
    }

    res.status(status).json({
      statusCode: status,
      message: publicMessage,
      requestId,
    });
  }
}
