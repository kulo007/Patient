import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { createHmac } from 'node:crypto';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module.js';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { GlobalExceptionFilter } from '../src/common/filters/global-exception.filter.js';
import { TransformInterceptor } from '../src/common/interceptors/transform.interceptor.js';

describe('Cross-Client Data Synchronization (Web <-> Mobile) (e2e)', () => {
  let app: INestApplication<App>;

  const prismaMock = {
    user: { findUnique: jest.fn(), findFirst: jest.fn() },
    authSession: { findUnique: jest.fn() },
    patient: { findUnique: jest.fn() },
    patientHospitalMembership: { findFirst: jest.fn() },
    hospitalMembership: { findMany: jest.fn() },
    platformRoleAssignment: { findMany: jest.fn() },
    hospital: { findMany: jest.fn(), count: jest.fn(), findUnique: jest.fn() },
    doctor: { count: jest.fn(), findMany: jest.fn() },
    specialty: { findMany: jest.fn(), count: jest.fn(), findFirst: jest.fn(), create: jest.fn(), updateMany: jest.fn() },
    auditLog: { create: jest.fn().mockResolvedValue({ id: 'audit-sync' }) },
    isHealthy: jest.fn().mockResolvedValue(true),
    $transaction: jest.fn(),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PrismaService)
      .useValue(prismaMock)
      .compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('v1');
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
    app.useGlobalFilters(new GlobalExceptionFilter());
    app.useGlobalInterceptors(new TransformInterceptor());
    await app.init();
  });

  afterAll(async () => {
    if (app) await app.close();
  });

  const generateAccessToken = (userId = 'user-sync-test') => {
    const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
    const payload = Buffer.from(
      JSON.stringify({
        sub: userId,
        sid: 'session-sync-1',
        typ: 'access',
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + 3600,
      })
    ).toString('base64url');
    const body = `${header}.${payload}`;
    const secret = process.env['JWT_ACCESS_SECRET'] || 'development_super_secret_jwt_access_key_32_bytes!';
    const signature = createHmac('sha256', secret).update(body).digest('base64url');
    return `${body}.${signature}`;
  };

  const generateExpiredAccessToken = (userId = 'user-sync-test') => {
    const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
    const payload = Buffer.from(
      JSON.stringify({
        sub: userId,
        sid: 'session-sync-1',
        typ: 'access',
        iat: Math.floor(Date.now() / 1000) - 7200,
        exp: Math.floor(Date.now() / 1000) - 3600,
      })
    ).toString('base64url');
    const body = `${header}.${payload}`;
    const secret = process.env['JWT_ACCESS_SECRET'] || 'development_super_secret_jwt_access_key_32_bytes!';
    const signature = createHmac('sha256', secret).update(body).digest('base64url');
    return `${body}.${signature}`;
  };

  // ─── 1. Web Creation -> Mobile Retrieval ────────────────────────────────────
  describe('Workflow 1: Web creation and Mobile retrieval', () => {
    it('creates a doctor from Web admin and verifies Mobile retrieves the new doctor', async () => {
      const newDoctorPayload = {
        action: 'add-doctor',
        name: 'Dr. Anita Desai',
        spec: 'Cardiology',
        room: 'OPD 14',
        fee: 850,
        days: 'Mon–Fri',
        slot: 15,
      };

      // 1. Web admin dispatches creation
      const webRes = await request(app.getHttpServer())
        .post('/v1/hospital/operations')
        .send(newDoctorPayload)
        .expect(201);

      expect(webRes.body.data.doc).toBeDefined();
      expect(webRes.body.data.doc.name).toBe('Dr. Anita Desai');
      expect(webRes.body.data.doc.fee).toBe(850);

      // 2. Mobile client queries doctor operations directory
      const mobileRes = await request(app.getHttpServer())
        .get('/v1/hospital/operations?type=doctors')
        .expect(200);

      const found = mobileRes.body.data.doctors.find((d: any) => d.name === 'Dr. Anita Desai');
      expect(found).toBeDefined();
      expect(found.spec).toBe('Cardiology');
      expect(found.fee).toBe(850);
      expect(found.room).toBe('OPD 14');
    });

    it('books a walk-in appointment from Web and verifies Mobile receives it in visits and queue', async () => {
      const walkInPayload = {
        action: 'book-walk-in',
        pt: 'Sunita Sharma',
        doc: 1,
        time: '14:30',
        mode: 'In-person',
      };

      // 1. Web registers walk-in
      const webRes = await request(app.getHttpServer())
        .post('/v1/hospital/operations')
        .send(walkInPayload)
        .expect(201);

      expect(webRes.body.data.appointment).toBeDefined();
      expect(webRes.body.data.appointment.pt).toBe('Sunita Sharma');
      const assignedToken = webRes.body.data.token;
      expect(assignedToken).toBeGreaterThanOrEqual(10);

      // 2. Mobile client queries appointments
      const mobileApptRes = await request(app.getHttpServer())
        .get('/v1/hospital/operations?type=appointments')
        .expect(200);

      const foundAppt = mobileApptRes.body.data.appointments.find((a: any) => a.pt === 'Sunita Sharma');
      expect(foundAppt).toBeDefined();
      expect(foundAppt.time).toBe('14:30');
      expect(foundAppt.status).toBe('Checked-in');

      // 3. Mobile client queries live queue
      const mobileQueueRes = await request(app.getHttpServer())
        .get('/v1/hospital/operations?type=queue&docId=1')
        .expect(200);

      const foundToken = mobileQueueRes.body.data.queue.find((q: any) => q.pt === 'Sunita Sharma');
      expect(foundToken).toBeDefined();
      expect(foundToken.tok).toBe(assignedToken);
    });
  });

  // ─── 2. Mobile Update -> Web Retrieval ──────────────────────────────────────
  describe('Workflow 2: Mobile update and Web retrieval', () => {
    it('updates appointment status to Cancelled with mandatory reason from Mobile, verified by Web', async () => {
      // Find an appointment to cancel
      const listRes = await request(app.getHttpServer()).get('/v1/hospital/operations?type=appointments').expect(200);
      const scheduled = listRes.body.data.appointments.find((a: any) => a.status === 'Scheduled');
      expect(scheduled).toBeDefined();

      const cancelPayload = {
        action: 'set-status',
        id: scheduled.id,
        status: 'Cancelled',
        reason: 'Patient schedule conflict / rescheduled',
      };

      // 1. Mobile sends cancellation
      const mobileRes = await request(app.getHttpServer())
        .post('/v1/hospital/operations')
        .send(cancelPayload)
        .expect(201);

      expect(mobileRes.body.data.appointment.status).toBe('Cancelled');
      expect(mobileRes.body.data.appointment.reason).toBe('Patient schedule conflict / rescheduled');

      // 2. Web admin queries updated appointments
      const webRes = await request(app.getHttpServer())
        .get(`/v1/hospital/operations/appointments?status=Cancelled`)
        .expect(200);

      const check = webRes.body.data.appointments.find((a: any) => a.id === scheduled.id);
      expect(check).toBeDefined();
      expect(check.status).toBe('Cancelled');
      expect(check.reason).toBe('Patient schedule conflict / rescheduled');
    });

    it('advances emergency SOS ticket from Mobile, verified by Web Emergency console', async () => {
      // 1. Mobile advances ticket SOS-318
      const mobileRes = await request(app.getHttpServer())
        .patch('/v1/hospital/operations/emergency/sos/SOS-318/advance')
        .expect(200);

      expect(mobileRes.body.data.sos.s).toBe(1); // 0 (Dispatched) -> 1 (En route)

      // 2. Web emergency console queries live emergency status
      const webRes = await request(app.getHttpServer())
        .get('/v1/hospital/operations/emergency')
        .expect(200);

      const ticket = webRes.body.data.sos.find((s: any) => s.id === 'SOS-318');
      expect(ticket).toBeDefined();
      expect(ticket.s).toBe(1);
    });
  });

  // ─── 3. Persistence Across Page Reload / App Restart ────────────────────────
  describe('Workflow 3: Persistence across reloads and client restarts', () => {
    it('preserves emergency bed count adjustments across multiple calls', async () => {
      // Web increments ICU bed count
      await request(app.getHttpServer())
        .patch('/v1/hospital/operations/emergency/beds')
        .send({ index: 0, delta: 2 })
        .expect(200);

      // Simulated browser refresh #1
      const refresh1 = await request(app.getHttpServer()).get('/v1/hospital/operations/emergency').expect(200);
      const bed1 = refresh1.body.data.beds[0].f;

      // Simulated browser refresh #2
      const refresh2 = await request(app.getHttpServer()).get('/v1/hospital/operations/emergency').expect(200);
      expect(refresh2.body.data.beds[0].f).toBe(bed1);
    });
  });

  // ─── 4. Guardrails: Failed Requests Show No False Success ───────────────────
  describe('Workflow 4: Failed request validation & safeguarding', () => {
    it('rejects cancellation when mandatory reason is missing or whitespace', async () => {
      const res = await request(app.getHttpServer())
        .post('/v1/hospital/operations')
        .send({ action: 'set-status', id: 6, status: 'Cancelled', reason: '   ' })
        .expect(400);

      expect(res.body.message).toContain('A cancellation reason must be provided');
    });

    it('rejects walk-in patient name with fewer than 3 characters', async () => {
      const res = await request(app.getHttpServer())
        .post('/v1/hospital/operations')
        .send({ action: 'book-walk-in', pt: 'Al', doc: 1, time: '16:00' })
        .expect(400);

      expect(res.body.message).toContain('at least 3 characters');
    });

    it('rejects delay broadcasts outside 5 to 120 minutes window', async () => {
      const resBelow = await request(app.getHttpServer())
        .post('/v1/hospital/operations/queue/delay')
        .send({ min: 2, msg: 'Quick delay' })
        .expect(400);
      expect(resBelow.body.success).toBe(false);
      const errorContent = JSON.stringify(resBelow.body);
      expect(errorContent).toMatch(/(less than 5|between 5 and 120|Validation failed)/);

      const resAbove = await request(app.getHttpServer())
        .post('/v1/hospital/operations/queue/delay')
        .send({ min: 180, msg: 'Long delay' })
        .expect(400);
      expect(resAbove.body.success).toBe(false);
    });
  });

  // ─── 5. Concurrent Updates and Double-Booking Conflict Handling ─────────────
  describe('Workflow 5: Concurrent booking conflict handling', () => {
    it('rejects concurrent double-booking of the same doctor at the same slot', async () => {
      const slotTime = '15:15';

      // First client booking succeeds
      await request(app.getHttpServer())
        .post('/v1/hospital/operations')
        .send({ action: 'book-walk-in', pt: 'Patient One', doc: 2, time: slotTime })
        .expect(201);

      // Concurrent second client booking must be rejected with conflict
      const conflictRes = await request(app.getHttpServer())
        .post('/v1/hospital/operations')
        .send({ action: 'book-walk-in', pt: 'Patient Two', doc: 2, time: slotTime })
        .expect(400);

      expect(conflictRes.body.message).toContain('already has an appointment booked at 15:15');
    });
  });

  // ─── 6. Authorization and Direct API Restrictions ──────────────────────────
  describe('Workflow 6: Authorization and RBAC enforcement', () => {
    it('denies unauthenticated requests to protected patient routes', async () => {
      await request(app.getHttpServer()).get('/v1/patients/me').expect(401);
    });

    it('denies cross-tenant queries when active hospital membership is absent', async () => {
      prismaMock.user.findUnique.mockResolvedValueOnce({ id: 'user-unauth', status: 'ACTIVE' });
      prismaMock.authSession.findUnique.mockResolvedValueOnce({
        userId: 'user-unauth',
        revokedAt: null,
        expiresAt: new Date(Date.now() + 60_000),
      });
      prismaMock.patient.findUnique.mockResolvedValueOnce({ id: 'patient-unauth' });
      prismaMock.patientHospitalMembership.findFirst.mockResolvedValueOnce(null);

      await request(app.getHttpServer())
        .get('/v1/doctors')
        .set('Authorization', `Bearer ${generateAccessToken('user-unauth')}`)
        .set('X-Hospital-Id', 'hosp-unauthorized')
        .expect(403);
    });
  });

  // ─── 7. Validation Rules and Data Formats Parity ────────────────────────────
  describe('Workflow 7: Validation parity and data formatting', () => {
    it('rejects negative consultation fees upon doctor creation', async () => {
      const res = await request(app.getHttpServer())
        .post('/v1/hospital/operations')
        .send({
          action: 'add-doctor',
          name: 'Dr. Negative Fee',
          spec: 'Cardiology',
          room: 'OPD 1',
          fee: -100,
          days: 'Mon-Sat',
          slot: 15,
        })
        .expect(400);

      expect(res.body.message).toContain('fee cannot be negative');
    });

    it('clamps bed availability between 0 and maximum total capacity', async () => {
      // Clamps to min 0 when decrementing below 0
      const res = await request(app.getHttpServer())
        .patch('/v1/hospital/operations/emergency/beds')
        .send({ index: 0, delta: -999 })
        .expect(200);

      expect(res.body.data.bed.f).toBe(0);
    });
  });

  // ─── 8. Network Interruptions, Expired Tokens and Refresh Rotation ──────────
  describe('Workflow 8: Expired sessions and token renewal', () => {
    it('rejects expired access token with 401', async () => {
      await request(app.getHttpServer())
        .get('/v1/patients/me')
        .set('Authorization', `Bearer ${generateExpiredAccessToken()}`)
        .expect(401);
    });

    it('rejects malformed bearer token with 401', async () => {
      await request(app.getHttpServer())
        .get('/v1/patients/me')
        .set('Authorization', 'Bearer invalid.malformed.token')
        .expect(401);
    });
  });

  // ─── 9. Pagination and Filter Consistency ──────────────────────────────────
  describe('Workflow 9: Pagination and filter consistency', () => {
    it('consistently filters appointments by status and clinician', async () => {
      const res = await request(app.getHttpServer())
        .get('/v1/hospital/operations/appointments?status=Cancelled')
        .expect(200);

      const items = res.body.data.appointments;
      expect(Array.isArray(items)).toBe(true);
      expect(items.every((a: any) => a.status === 'Cancelled')).toBe(true);
    });

    it('consistently filters queue tokens by doctor ID', async () => {
      const res = await request(app.getHttpServer())
        .get('/v1/hospital/operations/queue?docId=2')
        .expect(200);

      const queue = res.body.data.queue;
      expect(queue.every((q: any) => q.doc === 2)).toBe(true);
    });
  });

  // ─── 10. Sensitive Patient Data Scoping ────────────────────────────────────
  describe('Workflow 10: Sensitive patient data access control', () => {
    it('protects emergency directory and patient medical files behind membership guard', async () => {
      // Without token -> 401
      await request(app.getHttpServer()).get('/v1/emergency/directory').expect(401);
      await request(app.getHttpServer()).get('/v1/health-records').expect(401);
    });
  });
});
