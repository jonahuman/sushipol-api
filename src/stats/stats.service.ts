import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class StatsService {
  constructor(private readonly prisma: PrismaService) {}

  /** GET /stats → { rating, ordersThisMonth, repeatRate } */
  async getStats() {
    const s = await this.prisma.stats.findFirst();
    if (!s) throw new NotFoundException('No hay métricas cargadas.');
    return {
      rating: s.rating,
      ordersThisMonth: s.ordersThisMonth,
      repeatRate: s.repeatRate,
    };
  }
}
