import { Controller, Get } from '@nestjs/common';
import { DeliveryService } from './delivery.service';

@Controller('delivery')
export class DeliveryController {
  constructor(private readonly deliveryService: DeliveryService) {}

  @Get('zones')
  getZones() {
    return this.deliveryService.getZones();
  }

  @Get('meta')
  getMeta() {
    return this.deliveryService.getMeta();
  }
}
