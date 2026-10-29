import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule, ObserveInstrument } from './app.module.js';
import { GlobalExceptionFilter } from './common/filters/global-exception.filter.js';
import { TransformInterceptor } from './common/interceptors/transform.interceptor.js';

import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });

  // Enable graceful shutdown hooks
  app.enableShutdownHooks();

  // Global route prefix
  app.setGlobalPrefix('v1');

  // Security Headers Middleware
  app.use((_req: any, res: any, next: any) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    if (process.env['NODE_ENV'] === 'production') {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
    }
    next();
  });

  const allowedOrigins = process.env['CORS_ALLOWED_ORIGINS']
    ? process.env['CORS_ALLOWED_ORIGINS'].split(',').map((o) => o.trim())
    : '*';

  // CORS — restrict in staging & production via environment configuration
  app.enableCors({
    origin: allowedOrigins,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-App-Version', 'X-Hospital-Id'],
  });

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,            // Strip unknown properties
      forbidNonWhitelisted: true, // Reject requests with unknown fields
      transform: true,            // Auto-transform types (string→number etc)
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // Global exception filter — consistent error response shape
  app.useGlobalFilters(new GlobalExceptionFilter());

  // Global transform interceptor — wrap all responses in { success, data }
  app.useGlobalInterceptors(new TransformInterceptor());

  // OpenAPI / Swagger Documentation
  const swaggerConfig = new DocumentBuilder()
    .setTitle('EasyMedic Backend API')
    .setDescription(
      'REST API engine for EasyMedic hospital management web portal and patient mobile app. Supports multi-tenant clinical operations, live OPD queue dispatching, appointment rosters, clinician management, and emergency response feeds.',
    )
    .setVersion('1.0.0')
    .addBearerAuth()
    .addApiKey({ type: 'apiKey', name: 'X-Hospital-Id', in: 'header' }, 'X-Hospital-Id')
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('docs', app, document, {
    customSiteTitle: 'EasyMedic API Documentation',
  });

  const port = process.env['PORT'] ?? 3000;
  await app.listen(port);

  console.log(`🚀 Easy Medic API running on http://localhost:${port}/v1`);
  console.log(`📑 OpenAPI Documentation available at http://localhost:${port}/docs`);
}

void bootstrap();
