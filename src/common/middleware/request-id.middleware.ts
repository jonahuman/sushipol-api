import { Injectable, NestMiddleware } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { Request, Response, NextFunction } from 'express';

/**
 * Asigna un ID único a cada request y lo refleja en `X-Request-Id`.
 * Permite correlacionar logs con incidentes sin exponer datos del cliente.
 */
@Injectable()
export class RequestIdMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction): void {
    const incoming = req.header('x-request-id');
    const id = this.isSafeId(incoming) ? incoming! : randomUUID();
    (req as Request & { id: string }).id = id;
    res.setHeader('X-Request-Id', id);
    next();
  }

  /** Acepta IDs entrantes solo si parecen UUID/alfanuméricos cortos. */
  private isSafeId(value: string | undefined): boolean {
    if (!value) return false;
    return /^[A-Za-z0-9_-]{8,64}$/.test(value);
  }
}
