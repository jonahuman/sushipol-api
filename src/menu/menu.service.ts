import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class MenuService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * GET /menu →
   * {
   *   categories: [{ id, label }],
   *   items: { [categoryId]: [{ name, sub, price, tag?, tone, code, pieces }] }
   * }
   * El `id` de cada categoría es su slug (p. ej. "rolls").
   */
  async getMenu() {
    const categories = await this.prisma.menuCategory.findMany({
      orderBy: { sortOrder: 'asc' },
      include: {
        items: {
          where: { available: true },
          orderBy: { sortOrder: 'asc' },
        },
      },
    });

    const items: Record<string, any[]> = {};
    for (const cat of categories) {
      items[cat.id] = cat.items.map((it) => ({
        name: it.name,
        sub: it.sub,
        price: it.price,
        ...(it.tag ? { tag: it.tag } : {}),
        tone: it.tone,
        code: it.code,
        pieces: it.pieces,
        ...(it.image ? { image: it.image } : {}),
      }));
    }

    return {
      categories: categories.map((c) => ({ id: c.id, label: c.label })),
      items,
    };
  }
}
