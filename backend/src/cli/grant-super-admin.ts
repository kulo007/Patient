import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const phoneNumber = process.env['PLATFORM_ADMIN_PHONE'];
  if (!phoneNumber) throw new Error('Set PLATFORM_ADMIN_PHONE for the already verified account to grant access');
  const user = await prisma.user.findUnique({ where: { phoneNumber } });
  if (!user || user.status !== 'ACTIVE') throw new Error('An active account must complete OTP verification before platform access can be granted');

  const role = await prisma.role.findFirst({ where: { scope: 'PLATFORM', hospitalId: null, key: 'SUPER_ADMIN', deletedAt: null } })
    ?? await prisma.role.create({ data: { scope: 'PLATFORM', key: 'SUPER_ADMIN', name: 'Super Admin' } });
  await prisma.$transaction(async (tx) => {
    await tx.platformRoleAssignment.upsert({
      where: { userId_roleId: { userId: user.id, roleId: role.id } },
      create: { userId: user.id, roleId: role.id },
      update: { revokedAt: null },
    });
    await tx.auditLog.create({
      data: { actorUserId: user.id, action: 'GRANT_SUPER_ADMIN', resourceType: 'platform_role', resourceId: role.id, outcome: 'SUCCESS' },
    });
  });
  process.stdout.write('Platform Super Admin access granted.\n');
}

main()
  .catch(() => {
    process.stderr.write('Platform administrator provisioning failed. Verify configuration and account status.\n');
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
