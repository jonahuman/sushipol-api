import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Request } from 'express';

/**
 * Guard global anti-abuso para métodos de escritura (POST/PUT/PATCH/DELETE).
 *
 * CORS solo protege dentro del navegador que lo respeta; este guard además
 * rechaza con 403 cualquier escritura cuyo header Origin exista y NO esté en
 * la lista blanca CORS_ORIGIN. Bloquea sitios de terceros embebiendo llamadas
 * a nuestra API (el navegador siempre adjunta Origin en fetch cross-site).
 *
 * - GET/HEAD/OPTIONS pasan siempre (solo lectura).
 * - Sin header Origin (curl, apps server-to-server) pasa: eso lo cubre el
 *   rate-limit; no hay forma confiable de bloquearlo por header.
 * - CORS_ORIGIN="*" (desarrollo) desactiva el chequeo.
 */
@Injectable()
export class OriginGuard implements CanActivate {
  canActivate(ctx: ExecutionContext): boolean {
    const req = ctx.switchToHttp().getRequest<Request>();
    if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') {
      return true;
    }

    const raw = process.env.CORS_ORIGIN ?? '*';
    const allowed = raw.split(',').map((s) => s.trim()).filter(Boolean);
    if (allowed.includes('*')) return true;

    const origin = req.headers.origin;
    if (!origin) return true;
    if (allowed.includes(origin)) return true;

    throw new ForbiddenException('Origen no permitido.');
  }
}
