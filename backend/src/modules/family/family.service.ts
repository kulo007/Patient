import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { PrismaService } from '../../prisma/prisma.service.js';
import { AddFamilyMemberDto } from './dto/family.dto.js';

@Injectable()
export class FamilyService {
  constructor(private readonly prisma: PrismaService) {}

  async getMembers(userId: string) {
    const [user, patient, dependents] = await Promise.all([
      this.prisma.user.findUnique({ where: { id: userId }, select: { id: true, fullName: true } }),
      this.prisma.patient.findUnique({ where: { userId } }),
      this.prisma.familyMember.findMany({ where: { userId }, orderBy: { createdAt: 'asc' } }),
    ]);
    if (!user) throw new NotFoundException('Account not found');
    const age = patient?.dob ? this.ageFromDate(patient.dob) : 0;
    const self = patient ? [{
      id: patient.id,
      fullName: patient.fullName,
      relationship: 'SELF',
      age,
      gender: patient.gender,
      bloodGroup: patient.bloodGroup,
      medicalId: patient.medicalId,
      abhaId: patient.abhaId,
      abhaLinked: patient.abhaLinked,
      permissionLevel: 'FULL_ACCESS',
      isPrimaryAccount: true,
    }] : [];
    return [...self, ...dependents.map((member) => ({ ...member, isPrimaryAccount: false }))];
  }

  async addMember(userId: string, data: AddFamilyMemberDto) {
    return this.prisma.familyMember.create({
      data: {
        userId,
        fullName: data.fullName.trim(),
        relationship: data.relationship,
        age: data.age,
        gender: data.gender,
        bloodGroup: data.bloodGroup,
        abhaId: data.abhaId,
        permissionLevel: data.permissionLevel,
        medicalId: `PID-${randomUUID()}`,
      },
    }).then((member) => ({ ...member, isPrimaryAccount: false }));
  }

  private ageFromDate(value: string): number {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 0;
    const now = new Date();
    let age = now.getFullYear() - date.getFullYear();
    if (now.getMonth() < date.getMonth() || (now.getMonth() === date.getMonth() && now.getDate() < date.getDate())) age--;
    return Math.max(age, 0);
  }
}
