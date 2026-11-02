import { plainToInstance } from "class-transformer";
import {
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  MinLength,
  validateSync,
} from "class-validator";

export enum Environment {
  Development = "development",
  Production = "production",
  Test = "test",
}

export class EnvironmentVariables {
  @IsEnum(Environment)
  @IsOptional()
  NODE_ENV: Environment = Environment.Development;

  @IsNumber()
  @IsOptional()
  PORT: number = 4000;

  @IsString()
  @IsOptional()
  DB_HOST: string = "localhost";

  @IsNumber()
  @IsOptional()
  DB_PORT: number = 5433;

  @IsString()
  @IsOptional()
  DB_USER: string = "postgres";

  @IsString()
  DB_PASSWORD!: string;

  @IsString()
  @IsOptional()
  DB_NAME: string = "quickerrand";

  @IsString()
  @IsOptional()
  REDIS_HOST: string = "localhost";

  @IsNumber()
  @IsOptional()
  REDIS_PORT: number = 6379;

  @IsString()
  @MinLength(32, { message: "JWT_SECRET must be at least 32 characters long" })
  JWT_SECRET!: string;

  @IsString()
  @IsOptional()
  JWT_EXPIRES_IN: string = "15m";

  @IsString()
  @IsOptional()
  REFRESH_TOKEN_EXPIRES_IN: string = "7d";

  @IsString()
  @IsOptional()
  S3_ENDPOINT: string = "http://localhost:9000";

  @IsString()
  @IsOptional()
  S3_REGION: string = "auto";

  @IsString()
  @IsOptional()
  S3_ACCESS_KEY: string = "minioadmin";

  @IsString()
  @IsOptional()
  S3_SECRET_KEY: string = "minioadmin";

  @IsString()
  @IsOptional()
  S3_PUBLIC_BUCKET: string = "quickerrand-public";

  @IsString()
  @IsOptional()
  S3_PRIVATE_BUCKET: string = "quickerrand-private";

  @IsString()
  @IsOptional()
  CDN_BASE_URL: string = "http://localhost:9000/quickerrand-public";
}

export function validateConfig(config: Record<string, unknown>): EnvironmentVariables {
  const validatedConfig = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });

  const errors = validateSync(validatedConfig, {
    skipMissingProperties: false,
  });

  if (errors.length > 0) {
    throw new Error(`Config validation error: ${errors.toString()}`);
  }

  return validatedConfig;
}
