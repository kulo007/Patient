import { plainToInstance } from 'class-transformer';
import { IsEnum, IsNumber, IsOptional, IsString, IsUrl, Matches, Min, validateSync } from 'class-validator';

export enum Environment {
  Development = 'development',
  Staging = 'staging',
  Production = 'production',
  Test = 'test',
}

export class EnvironmentVariables {
  @IsEnum(Environment)
  NODE_ENV: Environment = Environment.Development;

  @IsNumber()
  @Min(1)
  PORT: number = 3000;

  @IsString()
  @Matches(/^mysql:\/\/.+/)
  DATABASE_URL!: string;

  @IsString()
  @Matches(/^.{32,}$/)
  JWT_ACCESS_SECRET!: string;

  @IsString()
  @Matches(/^\d+[smhd]$/)
  JWT_ACCESS_EXPIRY: string = '15m';

  @IsString()
  @Matches(/^.{32,}$/)
  JWT_REFRESH_SECRET!: string;

  @IsString()
  @Matches(/^\d+[smhd]$/)
  JWT_REFRESH_EXPIRY: string = '30d';

  @IsString()
  @Matches(/^.{32,}$/)
  OTP_HMAC_SECRET!: string;

  @IsOptional()
  @IsString()
  SMS_GATEWAY_API_KEY?: string;

  @IsOptional()
  @IsString()
  @IsUrl({ require_tld: false })
  SMS_GATEWAY_URL?: string;

  @IsOptional()
  @IsString()
  SMS_SENDER_ID?: string;

  @IsOptional()
  @IsString()
  @IsUrl({ require_tld: false })
  WEB_APP_URL?: string;

  @IsString()
  CORS_ALLOWED_ORIGINS: string = '*';

  @IsString()
  LOG_LEVEL: string = 'info';

  @IsOptional()
  @IsString()
  ABDM_BASE_URL?: string;

  @IsOptional()
  @IsString()
  ABDM_CLIENT_ID?: string;

  @IsOptional()
  @IsString()
  ABDM_CLIENT_SECRET?: string;

  @IsOptional()
  @IsString()
  ABDM_MOCK_ENABLED?: string;
}

export function validateEnvironment(config: Record<string, unknown>) {
  const validatedConfig = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });

  const errors = validateSync(validatedConfig, {
    skipMissingProperties: false,
  });

  if (errors.length > 0) {
    throw new Error(`Environment validation error: ${errors.map((e) => e.property).join(', ')}`);
  }

  const requiredSecrets = ['DATABASE_URL', 'JWT_ACCESS_SECRET', 'JWT_REFRESH_SECRET', 'OTP_HMAC_SECRET'];
  const missing = requiredSecrets.filter((key) => !config[key]);
  if (missing.length > 0) throw new Error(`Missing required environment variables: ${missing.join(', ')}`);

  for (const key of ['JWT_ACCESS_SECRET', 'JWT_REFRESH_SECRET', 'OTP_HMAC_SECRET']) {
    const value = config[key];
    const secret = typeof value === 'string' ? value : '';
    if (secret.length < 32) throw new Error(`${key} must contain at least 32 characters`);
  }
  if (new Set(requiredSecrets.slice(1).map((key) => config[key])).size !== 3) {
    throw new Error('JWT and OTP secrets must be distinct');
  }
  if (validatedConfig.NODE_ENV === Environment.Production && validatedConfig.CORS_ALLOWED_ORIGINS === '*') {
    throw new Error('CORS_ALLOWED_ORIGINS must be explicit in production');
  }
  if (validatedConfig.NODE_ENV === Environment.Production && validatedConfig.SMS_GATEWAY_URL && !validatedConfig.SMS_GATEWAY_URL.startsWith('https://')) {
    throw new Error('SMS_GATEWAY_URL must use HTTPS in production');
  }
  if (validatedConfig.NODE_ENV === Environment.Production && validatedConfig.WEB_APP_URL && !validatedConfig.WEB_APP_URL.startsWith('https://')) {
    throw new Error('WEB_APP_URL must use HTTPS in production');
  }

  return validatedConfig;
}
