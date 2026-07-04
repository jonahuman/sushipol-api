import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { PrismaModule } from './prisma/prisma.module';
import { BusinessModule } from './business/business.module';
import { StatsModule } from './stats/stats.module';
import { PromosModule } from './promos/promos.module';
import { MenuModule } from './menu/menu.module';
import { ReviewsModule } from './reviews/reviews.module';
import { DeliveryModule } from './delivery/delivery.module';
import { ChatModule } from './chat/chat.module';
import { CookiesModule } from './cookies/cookies.module';
import { AppController } from './app.controller';
import { validateEnv } from './config/env.validation';
import { AllExceptionsFilter } from './common/filters/http-exception.filter';
import { OriginGuard } from './common/guards/origin.guard';
import { RequestIdMiddleware } from './common/middleware/request-id.middleware';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
    // Rate limiting global multi-ventana:
    //   - 5 req/seg evita ráfagas / spam de botones.
    //   - 120 req/min limita scraping de los GET públicos.
    //   - 2000 req/hora pone un techo duro por IP.
    ThrottlerModule.forRoot({
      throttlers: [
        { name: 'short',  ttl: 1_000,     limit: 5 },
        { name: 'medium', ttl: 60_000,    limit: 120 },
        { name: 'long',   ttl: 3_600_000, limit: 2_000 },
      ],
    }),
    PrismaModule,
    BusinessModule,
    StatsModule,
    PromosModule,
    MenuModule,
    ReviewsModule,
    DeliveryModule,
    ChatModule,
    CookiesModule,
  ],
  controllers: [AppController],
  providers: [
    // Guard global de rate-limit (cada controlador puede afinarlo con @Throttle).
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    // Escrituras (POST) solo desde orígenes de la lista blanca CORS_ORIGIN.
    { provide: APP_GUARD, useClass: OriginGuard },
    // Filtro global: respuestas de error consistentes y sin filtrar stack.
    { provide: APP_FILTER, useClass: AllExceptionsFilter },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestIdMiddleware).forRoutes('*');
  }
}
