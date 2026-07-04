import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { CookiesService } from './cookies.service';
import { CookieConsentDto } from './dto/cookie-consent.dto';

@Controller('cookies')
export class CookiesController {
  constructor(private readonly cookiesService: CookiesService) {}

  /** Configuración del banner (categorías + versión de la política). */
  @Get()
  getConfig() {
    return this.cookiesService.getConfig();
  }

  /** Registra la decisión del usuario: aceptar todo, rechazar todo o ajustar. */
  @Post('consent')
  @Throttle({ short: { ttl: 1_000, limit: 2 }, medium: { ttl: 60_000, limit: 10 } })
  saveConsent(
    @Body() dto: CookieConsentDto,
    @Headers('user-agent') userAgent?: string,
  ) {
    return this.cookiesService.saveConsent(dto, userAgent);
  }

  /** Estado vigente de un consentimiento ya registrado. */
  @Get('consent/:id')
  getConsent(@Param('id', new ParseUUIDPipe({ version: '4' })) id: string) {
    return this.cookiesService.getConsent(id);
  }
}
