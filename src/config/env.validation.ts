import { plainToInstance } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  Min,
  validateSync,
} from 'class-validator';

/**
 * Esquema de variables de entorno. ConfigModule llama `validate` al arrancar
 * y la app se cae con un mensaje claro si falta o se filtra una variable
 * inválida. Previene boots silenciosos con credenciales vacías.
 */
export class EnvVars {
  @IsInt()
  @Min(1)
  @Max(65535)
  PORT: number = 3000;

  // Base de datos — partes individuales en vez de una sola DATABASE_URL.
  // La URL se compone en runtime en buildDatabaseUrl().
  @IsString()
  @IsNotEmpty()
  DB_HOST: string;

  @IsInt()
  @Min(1)
  @Max(65535)
  DB_PORT: number = 3306;

  @IsString()
  @IsNotEmpty()
  DB_USER: string;

  @IsString()
  @IsNotEmpty()
  DB_PASSWORD: string;

  @IsString()
  @IsNotEmpty()
  DB_NAME: string;

  @IsString()
  @IsNotEmpty()
  API_KEY_OPENAI: string;

  @IsString()
  @IsOptional()
  CORS_ORIGIN?: string;

  @IsString()
  @IsOptional()
  NODE_ENV?: string;
}

export function validateEnv(config: Record<string, unknown>): EnvVars {
  const parsed = plainToInstance(EnvVars, config, {
    enableImplicitConversion: true,
  });
  const errors = validateSync(parsed, {
    skipMissingProperties: false,
    forbidUnknownValues: false,
  });
  if (errors.length) {
    const detail = errors
      .map((e) => `${e.property}: ${Object.values(e.constraints ?? {}).join(', ')}`)
      .join('\n  ');
    throw new Error(`Configuración inválida en .env:\n  ${detail}`);
  }
  return parsed;
}
