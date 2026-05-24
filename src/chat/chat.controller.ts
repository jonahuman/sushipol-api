import { Body, Controller, Post } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { ChatService } from './chat.service';
import { ChatRequestDto } from './dto/chat.dto';

@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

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
