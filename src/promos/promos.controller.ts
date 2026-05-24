import { Controller, Get } from '@nestjs/common';
import { PromosService } from './promos.service';

@Controller('promos')
export class PromosController {
  constructor(private readonly promosService: PromosService) {}

  @Get()
  getPromos() {
    return this.promosService.getPromos();
  }

  @Get('bonus')
  getPromoBonus() {
    return this.promosService.getPromoBonus();
  }
}
