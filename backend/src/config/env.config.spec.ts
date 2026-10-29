import 'reflect-metadata';
import { validateEnvironment } from './env.config.js';

describe('environment validation', () => {
  const base = {
    NODE_ENV: 'test',
    DATABASE_URL: 'mysql://user:pass@localhost:3306/patient',
    JWT_ACCESS_SECRET: 'a'.repeat(40),
    JWT_REFRESH_SECRET: 'b'.repeat(40),
    OTP_HMAC_SECRET: 'c'.repeat(40),
  };

  it('accepts distinct secrets and a MySQL connection string', () => {
    expect(validateEnvironment(base).NODE_ENV).toBe('test');
  });

  it('rejects short or reused signing secrets without printing values', () => {
    expect(() => validateEnvironment({ ...base, JWT_ACCESS_SECRET: 'short' })).toThrow(/JWT_ACCESS_SECRET/);
    expect(() => validateEnvironment({ ...base, OTP_HMAC_SECRET: base.JWT_ACCESS_SECRET })).toThrow(/distinct/);
  });

  it('requires explicit CORS origins in production', () => {
    expect(() => validateEnvironment({ ...base, NODE_ENV: 'production', CORS_ALLOWED_ORIGINS: '*' })).toThrow(/CORS_ALLOWED_ORIGINS/);
  });
});
