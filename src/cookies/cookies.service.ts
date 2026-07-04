import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { CookieConsent } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CookieConsentDto } from './dto/cookie-consent.dto';

/** Versión de la política de cookies. Subirla obliga al frontend a re-pedir consentimiento. */
export const COOKIE_POLICY_VERSION = '1.0';

/** Catálogo de categorías que renderiza el banner. `required` no se puede desactivar. */
const COOKIE_CATEGORIES = [
  {
    id: 'necessary',
    label: 'Estrictamente necesarias',
    required: true,
    description:
      'Imprescindibles para que el sitio funcione (seguridad y recordar tu elección de cookies). No se pueden desactivar.',
  },
  {
    id: 'preferences',
    label: 'Preferencias',
    required: false,
    description:
      'Recuerdan tus elecciones (por ejemplo, tu zona de reparto) para mejorar tu experiencia.',
  },
  {
    id: 'analytics',
    label: 'Estadísticas',
    required: false,
    description:
      'Nos ayudan a entender cómo se usa el sitio, de forma agregada y anónima.',
  },
  {
    id: 'marketing',
    label: 'Marketing',
    required: false,
    description:
      'Permiten mostrar promociones relevantes de Sushipol en otros sitios.',
  },
];

@Injectable()
export class CookiesService {
  constructor(private readonly prisma: PrismaService) {}

  /** GET /cookies → { policyVersion, categories } para renderizar el banner */
  getConfig() {
    return { policyVersion: COOKIE_POLICY_VERSION, categories: COOKIE_CATEGORIES };
  }

  /** POST /cookies/consent → registra aceptar / ajustar / rechazar */
  async saveConsent(dto: CookieConsentDto, userAgent?: string) {
    const all = dto.action === 'accept_all';
    const custom = dto.action === 'custom';
    // withRetry: la BD remota corta conexiones inactivas; el consentimiento
    // no debe perderse por un corte transitorio.
    const row = await this.prisma.withRetry(() =>
      this.prisma.cookieConsent.create({
        data: {
          consentId: dto.consentId ?? randomUUID(),
          action: dto.action,
          preferences: all || (custom && dto.preferences === true),
          analytics: all || (custom && dto.analytics === true),
          marketing: all || (custom && dto.marketing === true),
          policyVersion: COOKIE_POLICY_VERSION,
          userAgent: userAgent ? userAgent.slice(0, 255) : null,
        },
      }),
    );
    return this.toPublic(row);
  }

  /** GET /cookies/consent/:id → estado vigente (fila más reciente del consentId) */
  async getConsent(consentId: string) {
    const row = await this.prisma.cookieConsent.findFirst({
      where: { consentId },
      orderBy: { createdAt: 'desc' },
    });
    if (!row) throw new NotFoundException('Consentimiento no encontrado.');
    return this.toPublic(row);
  }

  /** Solo campos públicos: nunca exponer id interno ni userAgent. */
  private toPublic(row: CookieConsent) {
    return {
      consentId: row.consentId,
      action: row.action,
      categories: {
        necessary: true,
        preferences: row.preferences,
        analytics: row.analytics,
        marketing: row.marketing,
      },
      policyVersion: row.policyVersion,
      savedAt: row.createdAt,
    };
  }
}
