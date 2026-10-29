import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { PrismaService } from '../../prisma/prisma.service.js';
import { UpdatePatientProfileDto } from './dto/patient.dto.js';
import { OperationsService } from '../operations/operations.service.js';

const bloodGroupToDb: Record<string, string> = {
  'A+': 'A_POSITIVE', 'A-': 'A_NEGATIVE', 'B+': 'B_POSITIVE', 'B-': 'B_NEGATIVE',
  'O+': 'O_POSITIVE', 'O-': 'O_NEGATIVE', 'AB+': 'AB_POSITIVE', 'AB-': 'AB_NEGATIVE',
};
const bloodGroupFromDb: Record<string, string> = Object.fromEntries(Object.entries(bloodGroupToDb).map(([k, v]) => [v, k]));

@Injectable()
export class PatientsService {
  private readonly logger = new Logger(PatientsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly operationsService: OperationsService,
  ) {}

  async getProfile(userId: string) {
    const patient = await this.prisma.patient.findUnique({ where: { userId }, include: { user: true, hospitalMemberships: { select: { hospitalId: true, status: true } } } });
    if (!patient) throw new NotFoundException('Patient profile not found');
    return {
      id: patient.id,
      userId: patient.userId,
      fullName: patient.fullName,
      phone: patient.user.phoneNumber,
      dob: patient.dob,
      gender: patient.gender,
      bloodGroup: patient.bloodGroup ? bloodGroupFromDb[patient.bloodGroup] : null,
      avatarUrl: patient.avatarUrl,
      medicalId: patient.medicalId,
      abhaId: patient.abhaId,
      abhaLinked: patient.abhaLinked,
      hospitalMemberships: patient.hospitalMemberships,
      activeClinicId: null,
      languagePref: 'en',
    };
  }

  async updateProfile(userId: string, dto: UpdatePatientProfileDto) {
    const user = await this.prisma.user.findUnique({ where: { id: userId }, select: { phoneNumber: true } });
    if (!user) throw new NotFoundException('Account not found');
    const patient = await this.prisma.$transaction(async (tx) => {
      const existing = await tx.patient.findUnique({ where: { userId } });
      const profile = existing
        ? await tx.patient.update({
            where: { userId },
            data: {
              fullName: dto.fullName.trim(),
              dob: dto.dob,
              gender: dto.gender as 'MALE' | 'FEMALE' | 'OTHER' | undefined,
              bloodGroup: dto.bloodGroup ? bloodGroupToDb[dto.bloodGroup] as never : undefined,
              avatarUrl: dto.avatarUrl,
            },
          })
        : await tx.patient.create({
            data: {
              userId,
              fullName: dto.fullName.trim(),
              phone: user.phoneNumber,
              medicalId: `PID-${randomUUID()}`,
              dob: dto.dob,
              gender: (dto.gender as 'MALE' | 'FEMALE' | 'OTHER') || 'OTHER',
              bloodGroup: dto.bloodGroup ? bloodGroupToDb[dto.bloodGroup] as never : undefined,
              avatarUrl: dto.avatarUrl,
              abhaLinked: false,
            },
          });
      await tx.user.update({ where: { id: userId }, data: { fullName: dto.fullName.trim(), isProfileComplete: true } });
      return profile;
    });

    // Synchronize newly updated/created patient with Operations module so it immediately shows on the web hospital portal
    try {
      await this.operationsService.registerPatient({
        name: patient.fullName,
        phone: user.phoneNumber,
        gender: (patient.gender as 'MALE' | 'FEMALE' | 'OTHER') || 'MALE',
        bloodGroup: patient.bloodGroup ? bloodGroupFromDb[patient.bloodGroup] : (dto.bloodGroup || 'B+'),
        dob: patient.dob || undefined,
        abhaId: patient.abhaId || undefined,
        status: 'ACTIVE',
      });
    } catch (err) {
      this.logger.warn(`Failed syncing mobile profile with operations directory: ${String(err)}`);
    }

    return {
      id: patient.id, fullName: patient.fullName, phone: user.phoneNumber, dob: patient.dob,
      gender: patient.gender, bloodGroup: patient.bloodGroup ? bloodGroupFromDb[patient.bloodGroup] : null,
      avatarUrl: patient.avatarUrl, abhaId: patient.abhaId, abhaLinked: patient.abhaLinked,
      activeClinicId: null, languagePref: 'en',
    };
  }
}
