import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Length,
  Max,
  MaxLength,
  Min,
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

/** Estado abierto/cerrado calculado por el frontend. */
export class ChatStatusDto {
  @IsOptional()
  @IsBoolean()
  open?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(8)
  closesAt?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(10080) // 7 días en minutos — sanity bound
  minsToClose?: number;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  nextDay?: string;

  @IsOptional()
  @IsString()
  @MaxLength(8)
  nextHour?: string;
}

export class ChatRequestDto {
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(40) // Cap del historial: limita superficie de prompt injection
  @ValidateNested({ each: true })
  @Type(() => ChatMessageDto)
  messages: ChatMessageDto[];

  @IsOptional()
  @ValidateNested()
  @Type(() => ChatStatusDto)
  status?: ChatStatusDto;
}
