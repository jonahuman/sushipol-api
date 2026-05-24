import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class BusinessService {
  constructor(private readonly prisma: PrismaService) {}

  /** GET /business → { name, phone, location, address, email, coords:[lat,lng], paymentMethods:[...] } */
  async getBusinessInfo() {
    const b = await this.prisma.business.findFirst();
    if (!b) throw new NotFoundException('No hay datos del negocio cargados.');
    return {
      name: b.name,
      phone: b.phone,
      location: b.location,
      address: b.address,
      email: b.email,
      coords: [b.lat, b.lng],
      paymentMethods: b.paymentMethods,
    };
  }
}
