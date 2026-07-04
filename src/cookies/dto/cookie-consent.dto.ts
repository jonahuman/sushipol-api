import { IsBoolean, IsIn, IsOptional, IsUUID } from 'class-validator';

export const CONSENT_ACTIONS = ['accept_all', 'reject_all', 'custom'] as const;
export type ConsentAction = (typeof CONSENT_ACTIONS)[number];

/**
 * Body de POST /cookies/consent.
 * - accept_all  → todas las categorías quedan en true.
 * - reject_all  → todas las opcionales quedan en false (solo necesarias).
 * - custom      → se usan los booleanos enviados (los ausentes = false).
 */
export class CookieConsentDto {
  /** UUID entregado antes por el servidor; si falta, se genera uno nuevo. */
  @IsOptional()
  @IsUUID()
  consentId?: string;

  @IsIn(CONSENT_ACTIONS)
  action: ConsentAction;

  @IsOptional()
  @IsBoolean()
  preferences?: boolean;

  @IsOptional()
  @IsBoolean()
  analytics?: boolean;

  @IsOptional()
  @IsBoolean()
  marketing?: boolean;
}
