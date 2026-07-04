import { Body, Controller, Get, Post } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { ChatService } from './chat.service';
import { ChatRequestDto } from './dto/chat.dto';

@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  /**
   * Primer mensaje de Sushibot según el horario (abierto / cerrado).
   * No consume cuota del LLM: solo lee la tabla Schedule.
   */
  @Get('greeting')
  greeting() {
    return this.chatService.getGreeting();
  }

  /**
   * Endpoint costoso (consume cuota de Anthropic). Aplica un throttle propio
   * mucho más estricto que el global: 10 req/min y 50 req/hora por IP.
   * Esto bloquea scraping, brute-force de prompts y limita el costo en USD
   * de un atacante.
   */
  @Throttle({
    chatPerMinute: { ttl: 60_000, limit: 10 },
    chatPerHour: { ttl: 3_600_000, limit: 50 },
  })
  @Post()
  chat(@Body() body: ChatRequestDto) {
    return this.chatService.chat(body);
  }
}
