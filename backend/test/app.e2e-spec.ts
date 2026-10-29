import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { createHmac } from 'node:crypto';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module.js';
import { PrismaService } from './../src/prisma/prisma.service.js';
import { GlobalExceptionFilter } from './../src/common/filters/global-exception.filter.js';
import { TransformInterceptor } from './../src/common/interceptors/transform.interceptor.js';

describe('API security (e2e)', () => {
  let app: INestApplication<App>;
  const prisma = {
    user: { findUnique: jest.fn(), findFirst: jest.fn() },
    authSession: { findUnique: jest.fn() },
    patient: { findUnique: jest.fn() },
    patientHospitalMembership: { findFirst: jest.fn() },
    hospitalMembership: { findMany: jest.fn() },
    platformRoleAssignment: { findMany: jest.fn() },
    hospital: { findMany: jest.fn(), count: jest.fn(), findUnique: jest.fn() },
    doctor: { count: jest.fn(), findMany: jest.fn() },
    specialty: { findMany: jest.fn(), count: jest.fn(), findFirst: jest.fn(), create: jest.fn(), updateMany: jest.fn() },
    auditLog: { create: jest.fn().mockResolvedValue({ id: 'audit-a' }) },
    isHealthy: jest.fn().mockResolvedValue(true),
    $transaction: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const moduleFixture: TestingModule = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PrismaService)
      .useValue(prisma)
      .compile();
    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('v1');
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
    app.useGlobalFilters(new GlobalExceptionFilter());
    app.useGlobalInterceptors(new TransformInterceptor());
    await app.init();
  });

  const accessToken = () => {
    const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
    const payload = Buffer.from(JSON.stringify({ sub: 'user-a', sid: 'session-a', typ: 'access', iat: Math.floor(Date.now() / 1000), exp: Math.floor(Date.now() / 1000) + 300 })).toString('base64url');
    const body = `${header}.${payload}`;
    const signature = createHmac('sha256', process.env['JWT_ACCESS_SECRET']!).update(body).digest('base64url');
    return `${body}.${signature}`;
  };

  it('denies protected routes without authentication by default', async () => {
    await request(app.getHttpServer()).get('/v1/patients/me').expect(401);
  });

  it('keeps health check public', async () => {
    await request(app.getHttpServer()).get('/v1/health').expect(200);
    expect(prisma.isHealthy).toHaveBeenCalled();
  });

  it('filters patient directory queries by server-verified hospital membership', async () => {
    prisma.user.findUnique.mockResolvedValue({ id: 'user-a', status: 'ACTIVE' });
    prisma.authSession.findUnique.mockResolvedValue({ userId: 'user-a', revokedAt: null, expiresAt: new Date(Date.now() + 60_000) });
    prisma.patient.findUnique.mockResolvedValue({ id: 'patient-a' });
    prisma.patientHospitalMembership.findFirst.mockResolvedValue({ id: 'member-a', hospitalId: 'hospital-a', patientId: 'patient-a' });
    prisma.doctor.count.mockResolvedValue(0);
    prisma.doctor.findMany.mockResolvedValue([]);
    prisma.$transaction.mockImplementation((operations: Promise<unknown>[]) => Promise.all(operations));

    await request(app.getHttpServer())
      .get('/v1/doctors')
      .set('Authorization', `Bearer ${accessToken()}`)
      .set('X-Hospital-Id', 'hospital-a')
      .expect(200);
    expect(prisma.patientHospitalMembership.findFirst).toHaveBeenCalledWith(expect.objectContaining({ where: expect.objectContaining({
      hospitalId: 'hospital-a', patientId: 'patient-a', status: 'ACTIVE',
    }) }));
    expect(prisma.doctor.findMany).toHaveBeenCalledWith(expect.objectContaining({ where: expect.objectContaining({ hospitalId: 'hospital-a' }) }));
  });

  it('denies another hospital when the patient has no active membership there', async () => {
    prisma.user.findUnique.mockResolvedValue({ id: 'user-a', status: 'ACTIVE' });
    prisma.authSession.findUnique.mockResolvedValue({ userId: 'user-a', revokedAt: null, expiresAt: new Date(Date.now() + 60_000) });
    prisma.patient.findUnique.mockResolvedValue({ id: 'patient-a' });
    prisma.patientHospitalMembership.findFirst.mockResolvedValue(null);
    await request(app.getHttpServer())
      .get('/v1/doctors')
      .set('Authorization', `Bearer ${accessToken()}`)
      .set('X-Hospital-Id', 'hospital-b')
      .expect(403);
    expect(prisma.doctor.findMany).not.toHaveBeenCalled();
  });

  it('returns only active specialties for the patient membership selected by a verified tenant selector', async () => {
    prisma.user.findUnique.mockResolvedValue({ id: 'user-a', status: 'ACTIVE' });
    prisma.authSession.findUnique.mockResolvedValue({ userId: 'user-a', revokedAt: null, expiresAt: new Date(Date.now() + 60_000) });
    prisma.patient.findUnique.mockResolvedValue({ id: 'patient-a' });
    prisma.patientHospitalMembership.findFirst.mockResolvedValue({ id: 'member-a', hospitalId: 'hospital-a', patientId: 'patient-a' });
    prisma.specialty.findMany.mockResolvedValue([{ id: 'specialty-a', name: 'Cardiology', code: 'CARD' }]);
    prisma.specialty.count.mockResolvedValue(1);
    prisma.$transaction.mockImplementation((operations: Promise<unknown>[]) => Promise.all(operations));
    const response = await request(app.getHttpServer())
      .get('/v1/catalog/specialties?search=card&page=1&limit=10')
      .set('Authorization', `Bearer ${accessToken()}`)
      .set('X-Hospital-Id', 'hospital-a')
      .expect(200);
    expect(response.body.data.items).toEqual([{ id: 'specialty-a', name: 'Cardiology', code: 'CARD' }]);
    expect(prisma.specialty.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({ hospitalId: 'hospital-a', status: 'ACTIVE', deletedAt: null }),
    }));
  });

  it('denies patient specialty reads for another hospital and performs no tenant query', async () => {
    prisma.user.findUnique.mockResolvedValue({ id: 'user-a', status: 'ACTIVE' });
    prisma.authSession.findUnique.mockResolvedValue({ userId: 'user-a', revokedAt: null, expiresAt: new Date(Date.now() + 60_000) });
    prisma.patient.findUnique.mockResolvedValue({ id: 'patient-a' });
    prisma.patientHospitalMembership.findFirst.mockResolvedValue(null);
    await request(app.getHttpServer())
      .get('/v1/catalog/specialties')
      .set('Authorization', `Bearer ${accessToken()}`)
      .set('X-Hospital-Id', 'hospital-b')
      .expect(403);
    expect(prisma.specialty.findMany).not.toHaveBeenCalled();
  });

  it('cannot update a specialty owned by another hospital even with a valid Hospital A admin session', async () => {
    prisma.user.findUnique.mockResolvedValue({ id: 'user-a', status: 'ACTIVE' });
    prisma.authSession.findUnique.mockResolvedValue({ userId: 'user-a', revokedAt: null, expiresAt: new Date(Date.now() + 60_000) });
    prisma.hospitalMembership.findMany.mockResolvedValue([{
      id: 'membership-a',
      roles: [{ role: { deletedAt: null, scope: 'HOSPITAL', hospitalId: 'hospital-a', permissions: [{ permission: { key: 'catalog.write', scope: 'HOSPITAL' } }] } }],
    }]);
    prisma.specialty.findFirst.mockResolvedValue(null);
    await request(app.getHttpServer())
      .patch('/v1/hospital/specialties/specialty-b')
      .set('Authorization', `Bearer ${accessToken()}`)
      .set('X-Hospital-Id', 'hospital-a')
      .send({ name: 'Renamed' })
      .expect(404);
    expect(prisma.specialty.findFirst).toHaveBeenCalledWith(expect.objectContaining({ where: { id: 'specialty-b', hospitalId: 'hospital-a', deletedAt: null } }));
    expect(prisma.specialty.updateMany).not.toHaveBeenCalled();
  });

  it('requires a server-side platform Super Admin assignment', async () => {
    prisma.user.findUnique.mockResolvedValue({ id: 'user-a', status: 'ACTIVE' });
    prisma.authSession.findUnique.mockResolvedValue({ userId: 'user-a', revokedAt: null, expiresAt: new Date(Date.now() + 60_000) });
    prisma.platformRoleAssignment.findMany.mockResolvedValue([]);
    await request(app.getHttpServer())
      .get('/v1/platform/me')
      .set('Authorization', `Bearer ${accessToken()}`)
      .expect(403);
  });

  it('returns platform identity only after the Super Admin role is verified', async () => {
    prisma.user.findUnique.mockResolvedValue({ id: 'user-a', status: 'ACTIVE' });
    prisma.authSession.findUnique.mockResolvedValue({ userId: 'user-a', revokedAt: null, expiresAt: new Date(Date.now() + 60_000) });
    prisma.platformRoleAssignment.findMany.mockResolvedValue([
      { id: 'assignment-a', role: { scope: 'PLATFORM', key: 'SUPER_ADMIN', permissions: [] } },
    ]);
    const identity = { id: 'user-a', fullName: 'Platform Admin', phoneNumber: '+919876543210' };
    prisma.user.findFirst.mockResolvedValue(identity);
    const response = await request(app.getHttpServer())
      .get('/v1/platform/me')
      .set('Authorization', `Bearer ${accessToken()}`)
      .expect(200);
    expect(response.body.data).toEqual({ user: identity, roles: ['SUPER_ADMIN'] });
  });

  afterEach(async () => app.close());
});
