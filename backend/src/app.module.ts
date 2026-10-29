import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { createObserveModule } from '@nestjs/observe';
import { PrismaModule } from './prisma/prisma.module.js';
import { HealthModule } from './health/health.module.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { PatientsModule } from './modules/patients/patients.module.js';
import { DoctorsModule } from './modules/doctors/doctors.module.js';
import { AppointmentsModule } from './modules/appointments/appointments.module.js';
import { QueueModule } from './modules/queue/queue.module.js';
import { HealthRecordsModule } from './modules/health-records/health-records.module.js';
import { FamilyModule } from './modules/family/family.module.js';
import { EmergencyModule } from './modules/emergency/emergency.module.js';
import { validateEnvironment } from './config/env.config.js';
import { AuthGuard } from './common/guards/auth.guard.js';
import { HospitalsModule } from './modules/hospitals/hospitals.module.js';
import { AuditInterceptor } from './common/interceptors/audit.interceptor.js';
import { AdminModule } from './modules/admin/admin.module.js';
import { CatalogModule } from './modules/catalog/catalog.module.js';
import { OperationsModule } from './modules/operations/operations.module.js';
import { AbhaModule } from './modules/abha/abha.module.js';
import { HttpLoggerMiddleware } from './common/middleware/http-logger.middleware.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();
const telemetryEnabled = process.env.OBSERVE_TELEMETRY_ENABLED === 'true';

@Module({
  imports: [
    // ConfigModule must be first so ConfigService is available to the
    // ObserveModule factory below.
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
      validate: validateEnvironment,
      cache: true,
    }),
    ...(telemetryEnabled
      ? [
          ObserveModule.forRootAsync({
            imports: [ConfigModule],
            inject: [ConfigService],
            useFactory: (config: ConfigService) => ({
              appKey: config.get<string>('OBSERVE_APP_KEY') ?? '',
              appSecret: config.get<string>('OBSERVE_APP_SECRET') ?? '',
              serviceId: 'patient-portal-backend',
            }),
          }),
        ]
      : []),
    PrismaModule,
    HealthModule,
    AuthModule,
    PatientsModule,
    DoctorsModule,
    AppointmentsModule,
    QueueModule,
    HealthRecordsModule,
    FamilyModule,
    EmergencyModule,
    HospitalsModule,
    AdminModule,
    CatalogModule,
    OperationsModule,
    AbhaModule,
  ],
  controllers: [],
  providers: [
    AuthGuard,
    { provide: APP_GUARD, useExisting: AuthGuard },
    { provide: APP_INTERCEPTOR, useClass: AuditInterceptor },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(HttpLoggerMiddleware).forRoutes({ path: '{*path}', method: RequestMethod.ALL });
  }
}


