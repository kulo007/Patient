import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting development database seeding with synthetic test data...');

  // 1. Seed Hospital
  const hospital = await prisma.hospital.upsert({
    where: { id: 'hosp_apollo_01' },
    update: {
      name: 'Caregrid Central Hospital',
      slug: 'caregrid-central',
      address: '21 Greams Road, Thousand Lights, Chennai',
      contactPhone: '+914428290200',
    },
    create: {
      id: 'hosp_apollo_01',
      name: 'Caregrid Central Hospital',
      slug: 'caregrid-central',
      address: '21 Greams Road, Thousand Lights, Chennai',
      latitude: 13.0604,
      longitude: 80.2496,
      contactPhone: '+914428290200',
      isAvailable24x7: true,
      status: 'ACTIVE',
    },
  });

  // 2. Seed Specialties & Doctors
  const specialtiesData = [
    { name: 'Cardiology', code: 'CARD' },
    { name: 'General Medicine', code: 'GENMED' },
    { name: 'Pediatrics', code: 'PED' },
    { name: 'Orthopedics', code: 'ORTHO' },
    { name: 'Dermatology', code: 'DERM' },
    { name: 'Gynecology', code: 'GYN' },
    { name: 'Neurology', code: 'NEURO' },
    { name: 'Ophthalmology', code: 'OPHTH' },
  ];

  const specialtyMap: Record<string, string> = {};
  for (const sp of specialtiesData) {
    const s = await prisma.specialty.upsert({
      where: { hospitalId_name: { hospitalId: hospital.id, name: sp.name } },
      update: { status: 'ACTIVE', code: sp.code, deletedAt: null },
      create: {
        hospitalId: hospital.id,
        name: sp.name,
        code: sp.code,
        status: 'ACTIVE',
      },
    });
    specialtyMap[sp.name] = s.id;
  }

  const doctorsData = [
    { id: 'doc-1', name: 'Dr. Priya Raman', specialty: 'Cardiology', room: 'OPD 4', fee: 800, days: 'Mon–Sat', slot: 15, status: 'Active' },
    { id: 'doc-2', name: 'Dr. Karthik Subramanian', specialty: 'General Medicine', room: 'OPD 1', fee: 500, days: 'Mon–Sat', slot: 10, status: 'Active' },
    { id: 'doc-3', name: 'Dr. Neha Gupta', specialty: 'Pediatrics', room: 'OPD 7', fee: 600, days: 'Mon–Fri', slot: 15, status: 'Active' },
    { id: 'doc-4', name: 'Dr. Sameer Khan', specialty: 'Orthopedics', room: 'OPD 9', fee: 900, days: 'Tue–Sun', slot: 20, status: 'Active' },
    { id: 'doc-5', name: 'Dr. Anand Pillai', specialty: 'Dermatology', room: 'OPD 12', fee: 700, days: 'Mon–Fri', slot: 15, status: 'Active' },
    { id: 'doc-6', name: 'Dr. Rekha Menon', specialty: 'Gynecology', room: 'OPD 6', fee: 750, days: 'Mon–Sat', slot: 15, status: 'Suspended' },
  ];

  for (const doc of doctorsData) {
    const specId = specialtyMap[doc.specialty] || null;
    await prisma.doctor.upsert({
      where: { id: doc.id },
      update: {
        name: doc.name,
        specialty: doc.specialty,
        primarySpecialtyId: specId,
        room: doc.room,
        consultationFee: doc.fee,
        workingDays: doc.days,
        slotDuration: doc.slot,
        status: doc.status.toUpperCase(),
      },
      create: {
        id: doc.id,
        hospitalId: hospital.id,
        name: doc.name,
        title: `Consultant ${doc.specialty}`,
        specialty: doc.specialty,
        primarySpecialtyId: specId,
        experienceYears: 10,
        rating: 4.9,
        reviewCount: 95,
        isVerified: true,
        consultationFee: doc.fee,
        aboutBio: `Specialist in ${doc.specialty}`,
        room: doc.room,
        workingDays: doc.days,
        slotDuration: doc.slot,
        status: doc.status.toUpperCase(),
      },
    });
  }

  // 3. Seed Facility Beds
  const bedsData = [
    { name: 'ICU beds', freeCount: 6, totalCount: 20 },
    { name: 'Casualty beds', freeCount: 11, totalCount: 30 },
    { name: 'Ventilators', freeCount: 3, totalCount: 10 },
  ];

  for (const bed of bedsData) {
    await prisma.hospitalFacilityBed.upsert({
      where: { hospitalId_name: { hospitalId: hospital.id, name: bed.name } },
      update: { freeCount: bed.freeCount, totalCount: bed.totalCount },
      create: {
        hospitalId: hospital.id,
        name: bed.name,
        freeCount: bed.freeCount,
        totalCount: bed.totalCount,
      },
    });
  }

  // 4. Seed Blood Bank Stock
  const bloodData: Record<string, number> = {
    'A+': 14,
    'A-': 3,
    'B+': 18,
    'B-': 2,
    'O+': 22,
    'O-': 4,
    'AB+': 6,
    'AB-': 1,
  };

  for (const [group, units] of Object.entries(bloodData)) {
    await prisma.bloodBankStock.upsert({
      where: { hospitalId_bloodGroup: { hospitalId: hospital.id, bloodGroup: group } },
      update: { unitsCount: units },
      create: {
        hospitalId: hospital.id,
        bloodGroup: group,
        unitsCount: units,
      },
    });
  }

  // 5. Seed Emergency SOS Requests
  const sosData = [
    { ticketCode: 'SOS-318', description: 'Road accident near bus stand', stepIndex: 0, status: 'DISPATCHED' },
    { ticketCode: 'SOS-317', description: 'Chest pain at home, 62 y', stepIndex: 1, status: 'EN_ROUTE' },
    { ticketCode: 'SOS-316', description: 'Fall injury, school ground', stepIndex: 2, status: 'ARRIVED' },
  ];

  for (const sos of sosData) {
    await prisma.emergencySOSRequest.upsert({
      where: { hospitalId_ticketCode: { hospitalId: hospital.id, ticketCode: sos.ticketCode } },
      update: { stepIndex: sos.stepIndex, status: sos.status },
      create: {
        hospitalId: hospital.id,
        ticketCode: sos.ticketCode,
        description: sos.description,
        stepIndex: sos.stepIndex,
        status: sos.status,
      },
    });
  }

  // 6. Seed Synthetic Patient and User
  const user = await prisma.user.upsert({
    where: { phoneNumber: '+919876543210' },
    update: {
      fullName: 'Alex Johnson',
      status: 'ACTIVE',
    },
    create: {
      id: 'user_dev_101',
      phoneNumber: '+919876543210',
      fullName: 'Alex Johnson',
      isProfileComplete: true,
      status: 'ACTIVE',
    },
  });

  // Seed persistent session for user_dev_101
  await prisma.authSession.upsert({
    where: { id: 'sess_dev_101' },
    update: {
      userId: user.id,
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      revokedAt: null,
    },
    create: {
      id: 'sess_dev_101',
      userId: user.id,
      refreshTokenHash: 'dev_refresh_hash_sess_dev_101',
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
  });

  await prisma.patient.upsert({
    where: { medicalId: 'PID-8849-2026' },
    update: {
      fullName: 'Alex Johnson',
    },
    create: {
      id: 'pat_dev_101',
      userId: user.id,
      fullName: 'Alex Johnson',
      phone: '+919876543210',
      dob: '1995-08-15',
      gender: 'FEMALE',
      bloodGroup: 'B_POSITIVE',
      medicalId: 'PID-8849-2026',
      abhaId: 'meena.raj@abdm',
      abhaLinked: true,
    },
  });

  await prisma.patientHospitalMembership.upsert({
    where: { hospitalId_patientId: { hospitalId: hospital.id, patientId: 'pat_dev_101' } },
    update: { status: 'ACTIVE' },
    create: {
      hospitalId: hospital.id,
      patientId: 'pat_dev_101',
      status: 'ACTIVE',
      hospitalPatientNumber: 'MRN-2026-001',
      joinedAt: new Date(),
      verifiedAt: new Date(),
    },
  });

  // 7. Seed Synthetic Appointment & Status History
  const appointment = await prisma.appointment.upsert({
    where: { id: 'appt_dev_001' },
    update: {},
    create: {
      id: 'appt_dev_001',
      patientId: 'pat_dev_101',
      doctorId: 'doc-1',
      hospitalId: hospital.id,
      date: '2026-10-25',
      timeSlot: '09:00',
      mode: 'IN_PERSON',
      tokenNumber: 11,
      status: 'CHECKED_IN',
      consultationFee: 800,
      isWalkIn: false,
    },
  });

  await prisma.appointmentStatusHistory.createMany({
    data: [
      {
        appointmentId: appointment.id,
        fromStatus: null,
        toStatus: 'SCHEDULED',
        reason: 'Initial patient booking',
        changedByUserId: user.id,
      },
      {
        appointmentId: appointment.id,
        fromStatus: 'SCHEDULED',
        toStatus: 'CHECKED_IN',
        reason: 'Patient arrived at hospital OPD reception desk',
        changedByUserId: user.id,
      },
    ],
    skipDuplicates: true,
  });

  // 8. Seed Synthetic Queue Token & Queue Event
  const queueToken = await prisma.queueToken.upsert({
    where: { appointmentId: appointment.id },
    update: {},
    create: {
      id: 'qtok_dev_001',
      appointmentId: appointment.id,
      patientId: 'pat_dev_101',
      doctorId: 'doc-1',
      hospitalId: hospital.id,
      tokenNumber: 11,
      currentlyServing: 11,
      patientsAhead: 0,
      estimatedWaitMinutes: 0,
      status: 'SERVING',
      acknowledgedAt: new Date(),
    },
  });

  await prisma.queueEvent.createMany({
    data: [
      {
        queueTokenId: queueToken.id,
        eventType: 'WAITING',
        servingDoctorId: 'doc-1',
        room: 'OPD 4',
        notes: 'Token assigned upon check-in',
        actorUserId: user.id,
      },
      {
        queueTokenId: queueToken.id,
        eventType: 'SERVING',
        servingDoctorId: 'doc-1',
        room: 'OPD 4',
        notes: 'Doctor called patient into consultation room',
        actorUserId: user.id,
      },
    ],
    skipDuplicates: true,
  });

  // 9. Seed Auditable Bed Movement
  const icuBed = await prisma.hospitalFacilityBed.findFirst({
    where: { hospitalId: hospital.id, name: 'ICU beds' },
  });

  if (icuBed) {
    await prisma.bedInventoryMovement.create({
      data: {
        hospitalId: hospital.id,
        bedFacilityId: icuBed.id,
        deltaChange: -1,
        previousFreeCount: 7,
        newFreeCount: 6,
        reason: 'Emergency ICU Admission from Casualty Ward',
        patientId: 'pat_dev_101',
        actorUserId: user.id,
      },
    });
  }

  // 10. Seed Auditable Blood Bank Movement
  const bloodA = await prisma.bloodBankStock.findFirst({
    where: { hospitalId: hospital.id, bloodGroup: 'A+' },
  });

  if (bloodA) {
    await prisma.bloodStockMovement.create({
      data: {
        hospitalId: hospital.id,
        bloodStockId: bloodA.id,
        bloodGroup: 'A+',
        deltaUnits: 2,
        previousUnits: 12,
        newUnits: 14,
        movementType: 'DONATION_RECEIVED',
        donorReference: 'DONOR-CAMP-CH04',
        actorUserId: user.id,
        notes: 'Voluntary blood drive donation batch #882',
      },
    });
  }

  // 11. Seed Emergency SOS Status Progression
  const activeSos = await prisma.emergencySOSRequest.findFirst({
    where: { hospitalId: hospital.id, ticketCode: 'SOS-318' },
  });

  if (activeSos) {
    await prisma.emergencySOSStatusHistory.createMany({
      data: [
        {
          sosRequestId: activeSos.id,
          stepIndex: 0,
          status: 'DISPATCHED',
          ambulanceId: 'AMB-CHN-09',
          driverContact: '+919876500001',
          notes: 'Ambulance team dispatched from base station',
          actorUserId: user.id,
        },
      ],
      skipDuplicates: true,
    });
  }

  // 12. Seed Synthetic Health Record & Privacy Access Log
  const healthRecord = await prisma.healthRecord.upsert({
    where: { id: 'rec_dev_001' },
    update: {},
    create: {
      id: 'rec_dev_001',
      hospitalId: hospital.id,
      patientId: 'pat_dev_101',
      title: 'Annual Comprehensive Cardiology Evaluation',
      category: 'CONSULTATION_NOTE',
      doctorName: 'Dr. Priya Raman',
      hospitalName: hospital.name,
      date: '2026-10-25',
      fileFormat: 'PDF',
      fileSize: '1.4 MB',
      fileUrl: 'https://storage.easymedic.local/records/rec_dev_001.pdf',
      summaryNote: 'Normal sinus rhythm, blood pressure well controlled at 120/80 mmHg.',
      isAbhaSynced: true,
    },
  });

  await prisma.medicalRecordAccessLog.create({
    data: {
      healthRecordId: healthRecord.id,
      patientId: 'pat_dev_101',
      accessorUserId: user.id,
      accessType: 'CONSULTATION_VIEW',
      purpose: 'Cardiology outpatient visit evaluation',
      ipAddress: '127.0.0.1',
      userAgent: 'EasyMedic Clinical Portal v1.0',
    },
  });

  // 13. Seed Hospital Admin Role & Membership
  const adminRole = await prisma.role.upsert({
    where: { scope_hospitalId_key: { scope: 'HOSPITAL', hospitalId: hospital.id, key: 'HOSPITAL_ADMIN' } },
    update: {},
    create: {
      scope: 'HOSPITAL',
      hospitalId: hospital.id,
      key: 'HOSPITAL_ADMIN',
      name: 'Hospital Administrator',
    },
  });

  const hospitalPermissions = await prisma.permission.findMany({ where: { scope: 'HOSPITAL' } });
  for (const perm of hospitalPermissions) {
    await prisma.rolePermission.upsert({
      where: { roleId_permissionId: { roleId: adminRole.id, permissionId: perm.id } },
      update: {},
      create: { roleId: adminRole.id, permissionId: perm.id },
    });
  }

  const membership = await prisma.hospitalMembership.upsert({
    where: { hospitalId_userId: { hospitalId: hospital.id, userId: user.id } },
    update: { status: 'ACTIVE' },
    create: {
      hospitalId: hospital.id,
      userId: user.id,
      status: 'ACTIVE',
    },
  });

  await prisma.membershipRole.upsert({
    where: { membershipId_roleId: { membershipId: membership.id, roleId: adminRole.id } },
    update: {},
    create: {
      membershipId: membership.id,
      roleId: adminRole.id,
    },
  });

  console.log('✅ Synthetic operational seeding completed successfully.');
}

main()
  .catch((e) => {
    console.error('❌ Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
