import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PromosService {
  constructor(private readonly prisma: PrismaService) {}

  /** GET /promos → [{ code, tone, name, label, sub, old, price, tag, tagColor, servings }] */
  async getPromos() {
    const promos = await this.prisma.promo.findMany({
      where: { active: true },
      orderBy: { sortOrder: 'asc' },
    });
    return promos.map((p) => ({
      code: p.code,
      tone: p.tone,
      name: p.name,
      label: p.label,
      sub: p.sub,
      old: p.oldPrice,
      price: p.price,
      tag: p.tag,
      tagColor: p.tagColor,
      servings: p.servings,
    }));
  }

  /** GET /promos/bonus → { threshold, text, sub } */
  async getPromoBonus() {
    const bonus = await this.prisma.promoBonus.findFirst({
      where: { active: true },
    });
    if (!bonus) throw new NotFoundException('No hay bonificación configurada.');
    return { threshold: bonus.threshold, text: bonus.text, sub: bonus.sub };
  }
}
