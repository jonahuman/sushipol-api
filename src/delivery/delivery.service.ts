import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DeliveryService {
  constructor(private readonly prisma: PrismaService) {}

  /** GET /delivery/zones → [{ place, eta, fee, coords:[lat,lng], isHome? }] */
  async getZones() {
    const zones = await this.prisma.deliveryZone.findMany({
      where: { active: true },
      orderBy: { sortOrder: 'asc' },
    });
    return zones.map((z) => ({
      place: z.place,
      eta: z.eta,
      fee: z.fee,
      coords: [z.lat, z.lng],
      ...(z.isHome ? { isHome: true } : {}),
    }));
  }

  /** GET /delivery/meta → { radiusKm, contactCopy } */
  async getMeta() {
    const meta = await this.prisma.deliveryMeta.findFirst();
    if (!meta) throw new NotFoundException('No hay metadatos de reparto.');
    return { radiusKm: meta.radiusKm, contactCopy: meta.contactCopy };
  }
}
