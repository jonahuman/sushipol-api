import { NestFactory } from '@nestjs/core';
import { Logger, ValidationPipe } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import { json, urlencoded } from 'express';
import helmet from 'helmet';
import compression from 'compression';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    // Logger sin payloads del usuario; cada línea queda asociada al X-Request-Id.
    logger: ['error', 'warn', 'log'],
  });

  // --- Cabeceras de seguridad (XSS, clickjacking, MIME sniffing, etc.) ---
  // Para una API JSON desactivamos CSP (sin contenido HTML que proteger) pero
  // mantenemos HSTS, X-Content-Type-Options, X-Frame-Options, Referrer-Policy.
  app.use(helmet({ contentSecurityPolicy: false, crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.disable('x-powered-by');

  // --- IP real detrás de proxy / load balancer (necesario para rate-limit) ---
  // Si despliegas detrás de Nginx / Cloudflare / Vercel, confía solo en 1 hop.
  app.set('trust proxy', 1);

  // --- Límites de body (anti-DoS por payload gigante) ---
  // 100kb es más que suficiente para los POST /chat. Subir solo si lo necesitas.
  app.use(json({ limit: '100kb' }));
  app.use(urlencoded({ extended: false, limit: '100kb' }));

  // --- Compresión de respuestas ---
  app.use(compression());

  // --- CORS estricto: lista blanca por env ---
  // CORS_ORIGIN admite "*" (solo en desarrollo) o varios orígenes separados por coma.
  const raw = process.env.CORS_ORIGIN ?? '*';
  const origins = raw.split(',').map((s) => s.trim()).filter(Boolean);
  app.enableCors({
    origin: origins.includes('*') ? '*' : origins,
    methods: ['GET', 'POST'],
    credentials: false,
    maxAge: 86_400,
  });

  // --- Validación de DTOs endurecida ---
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,              // descarta campos no declarados en el DTO
      forbidNonWhitelisted: true,   // 400 si el cliente manda campos extra
      forbidUnknownValues: true,    // bloquea payloads no-objeto
      transform: true,
      transformOptions: { enableImplicitConversion: true },
      // En producción no exponemos detalles internos de los validadores.
      disableErrorMessages: process.env.NODE_ENV === 'production',
    }),
  );

  // --- Cierre limpio (drena requests en curso al recibir SIGTERM/SIGINT) ---
  app.enableShutdownHooks();

  const port = process.env.PORT ?? 3000;
  await app.listen(port);
  Logger.log(`Sushipol API escuchando en http://localhost:${port}`, 'Bootstrap');
}
bootstrap();
