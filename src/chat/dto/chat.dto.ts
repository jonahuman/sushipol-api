import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsIn,
  IsObject,
  IsOptional,
  IsString,
  Length,
  ValidateNested,
} from 'class-validator';

export class ChatMessageDto {
  @IsIn(['user', 'bot'])
  role: 'user' | 'bot';

  /** Cap por mensaje: protege contra payloads gigantes y abuso del LLM. */
  @IsString()
  @Length(1, 2000)
  text: string;
}

/**
 * Tipo (no clase de validación) que usa ChatService para leer el status.
 * El frontend manda más campos (today, etaMin, reason, dayName, dayIdx) que
 * son útiles para su UI pero no para la IA. No los validamos campo por campo:
 * solo exigimos que `status` sea un objeto y leemos lo que nos interesa.
 */
export interface ChatStatusDto {
  open?: boolean;
  closesAt?: string;
  minsToClose?: number;
  nextDay?: string;
  nextHour?: string;
}

export class ChatRequestDto {
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(40) // Cap del historial: limita superficie de prompt injection
  @ValidateNested({ each: true })
  @Type(() => ChatMessageDto)
  messages: ChatMessageDto[];

  /**
   * Aceptamos cualquier objeto. ChatService solo lee open/closesAt/minsToClose/
   * nextDay/nextHour; los campos extra que llegan desde el frontend se ignoran.
   */
  @IsOptional()
  @IsObject()
  status?: ChatStatusDto & Record<string, unknown>;
}
