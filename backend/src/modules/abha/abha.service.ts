import {
  Injectable,
  Inject,
  Logger,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { ABDM_CLIENT } from './interfaces/abdm-client.interface.js';
import type { AbdmClientInterface } from './interfaces/abdm-client.interface.js';
import {
  LinkOtpDto,
  LinkVerifyDto,
  CreateAadhaarOtpDto,
  CreateVerifyOtpDto,
  CreateMobileDto,
  CreateAddressDto,
} from './dto/abha.dto.js';

@Injectable()
export class AbhaService {
  private readonly logger = new Logger(AbhaService.name);

  constructor(
    private readonly prisma: PrismaService,
    @Inject(ABDM_CLIENT) private readonly abdmClient: AbdmClientInterface,
  ) {}

  /**
   * Rate-limiting check for OTP generation per user
   */
  private async checkOtpRateLimit(userId: string): Promise<void> {
    const fifteenMinutesAgo = new Date(Date.now() - 15 * 60 * 1000);
    const recentAttempts = await this.prisma.abhaTransaction.count({
      where: {
        userId,
        createdAt: { gte: fifteenMinutesAgo },
      },
    });

    if (recentAttempts >= 5) {
      throw new BadRequestException(
        'Too many OTP requests. Please wait a few minutes before trying again.',
      );
    }
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // FLOW A: LINK EXISTING ABHA
  // ─────────────────────────────────────────────────────────────────────────────

  async requestLinkOtp(userId: string, dto: LinkOtpDto) {
    await this.checkOtpRateLimit(userId);

    // Call ABDM to trigger OTP
    const { abdmTxnId, maskedTarget } = await this.abdmClient.requestLinkOtp(
      dto.identifier,
      dto.method,
    );

    // Store short-lived transaction (10 min expiry)
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
    const txn = await this.prisma.abhaTransaction.create({
      data: {
        userId,
        flowType: 'LINK',
        step: 'LINK_OTP',
        abdmTxnId,
        expiresAt,
        status: 'PENDING',
        metadata: {
          method: dto.method,
          maskedTarget,
        },
      },
    });

    this.logger.log(`Link OTP generated for user ${userId}, txnId=${txn.id}`);

    return {
      txnId: txn.id,
      message: `OTP sent to ${maskedTarget}`,
      maskedTarget,
    };
  }

  async verifyLinkOtp(userId: string, dto: LinkVerifyDto, ipAddress?: string) {
    const txn = await this.prisma.abhaTransaction.findFirst({
      where: {
        id: dto.txnId,
        userId,
        flowType: 'LINK',
      },
    });

    if (!txn || txn.status !== 'PENDING') {
      throw new BadRequestException(
        'Invalid or expired transaction. Please restart the linking flow.',
      );
    }

    if (txn.expiresAt <= new Date()) {
      await this.prisma.abhaTransaction.update({
        where: { id: txn.id },
        data: { status: 'EXPIRED' },
      });
      throw new BadRequestException(
        'Transaction has expired. Please request a new OTP.',
      );
    }

    if (txn.attemptCount >= 5) {
      await this.prisma.abhaTransaction.update({
        where: { id: txn.id },
        data: { status: 'FAILED' },
      });
      throw new BadRequestException(
        'Maximum verification attempts exceeded. Please generate a new OTP.',
      );
    }

    // Increment attempts count
    await this.prisma.abhaTransaction.update({
      where: { id: txn.id },
      data: { attemptCount: { increment: 1 } },
    });

    // Call ABDM to verify OTP
    const profile = await this.abdmClient.verifyLinkOtp(
      txn.abdmTxnId,
      dto.otp,
    );

    // Record user consent with timestamp
    await this.prisma.abhaConsent.create({
      data: {
        userId,
        purpose: 'ABHA Link and Profile Access',
        consentText:
          'I allow this app to access my ABHA profile, synchronize my Ayushman Bharat Health Account, and retrieve digital medical records.',
        version: '1.0',
        ipAddress: ipAddress || null,
      },
    });

    // Upsert ABHA account record
    const abhaAccount = await this.prisma.abhaAccount.upsert({
      where: { userId },
      create: {
        userId,
        abhaNumber: profile.abhaNumber,
        abhaAddress: profile.abhaAddress,
        nameMasked: profile.name,
        mobileMasked: profile.mobileMasked,
        gender: profile.gender || null,
        dob: profile.dob || null,
        status: 'LINKED',
        linkedVia: 'LINK',
        linkedAt: new Date(),
      },
      update: {
        abhaNumber: profile.abhaNumber,
        abhaAddress: profile.abhaAddress,
        nameMasked: profile.name,
        mobileMasked: profile.mobileMasked,
        gender: profile.gender || null,
        dob: profile.dob || null,
        status: 'LINKED',
        linkedVia: 'LINK',
        linkedAt: new Date(),
      },
    });

    // Synchronize Patient record
    await this.prisma.patient.updateMany({
      where: { userId },
      data: {
        abhaId: profile.abhaAddress,
        abhaLinked: true,
      },
    });

    // Mark transaction as completed
    await this.prisma.abhaTransaction.update({
      where: { id: txn.id },
      data: { status: 'COMPLETED' },
    });

    this.logger.log(`ABHA linked successfully for user ${userId}`);

    return {
      success: true,
      message: 'ABHA account successfully linked',
      account: abhaAccount,
    };
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // FLOW B: CREATE NEW ABHA VIA AADHAAR
  // ─────────────────────────────────────────────────────────────────────────────

  async requestCreateAadhaarOtp(
    userId: string,
    dto: CreateAadhaarOtpDto,
    ipAddress?: string,
  ) {
    await this.checkOtpRateLimit(userId);

    // Record consent prior to invoking UIDAI authentication
    await this.prisma.abhaConsent.create({
      data: {
        userId,
        purpose: 'Aadhaar e-KYC Verification for ABHA Creation',
        consentText:
          'I voluntarily provide my Aadhaar number and give consent to fetch my demographic details for generating an Ayushman Bharat Health Account (ABHA).',
        version: '1.0',
        ipAddress: ipAddress || null,
      },
    });

    // Call ABDM Aadhaar OTP API
    const { abdmTxnId, maskedMobile } =
      await this.abdmClient.requestAadhaarOtp(dto.aadhaar);

    // Save transaction (Aadhaar is NEVER persisted in DB or logs)
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);
    const txn = await this.prisma.abhaTransaction.create({
      data: {
        userId,
        flowType: 'CREATE',
        step: 'AADHAAR_OTP',
        abdmTxnId,
        expiresAt,
        status: 'PENDING',
        metadata: {
          maskedMobile,
        },
      },
    });

    return {
      txnId: txn.id,
      message: `OTP sent to Aadhaar-linked mobile (${maskedMobile})`,
      maskedMobile,
    };
  }

  async verifyCreateOtp(userId: string, dto: CreateVerifyOtpDto) {
    const txn = await this.prisma.abhaTransaction.findFirst({
      where: {
        id: dto.txnId,
        userId,
        flowType: 'CREATE',
      },
    });

    if (!txn || txn.status !== 'PENDING') {
      throw new BadRequestException('Invalid or expired transaction.');
    }

    if (txn.expiresAt <= new Date()) {
      await this.prisma.abhaTransaction.update({
        where: { id: txn.id },
        data: { status: 'EXPIRED' },
      });
      throw new BadRequestException('OTP expired. Please request a new one.');
    }

    if (txn.attemptCount >= 5) {
      await this.prisma.abhaTransaction.update({
        where: { id: txn.id },
        data: { status: 'FAILED' },
      });
      throw new BadRequestException(
        'Maximum verification attempts exceeded. Please request a new OTP.',
      );
    }

    await this.prisma.abhaTransaction.update({
      where: { id: txn.id },
      data: { attemptCount: { increment: 1 } },
    });

    const result = await this.abdmClient.verifyAadhaarOtp(
      txn.abdmTxnId,
      dto.otp,
      dto.mobile,
    );

    // Update transaction metadata with verified profile
    await this.prisma.abhaTransaction.update({
      where: { id: txn.id },
      data: {
        step: 'VERIFY_OTP',
        metadata: {
          ...(typeof txn.metadata === 'object' && txn.metadata !== null
            ? txn.metadata
            : {}),
          abhaNumber: result.abhaNumber,
          name: result.name,
          mobileMasked: result.mobileMasked,
          gender: result.gender,
          dob: result.dob,
          existingAbhaAddress: result.existingAbhaAddress,
        },
      },
    });

    return {
      txnId: txn.id,
      verified: true,
      abhaNumber: result.abhaNumber,
      name: result.name,
      mobileMasked: result.mobileMasked,
      existingAbhaAddress: result.existingAbhaAddress,
    };
  }

  async saveCreateMobile(userId: string, dto: CreateMobileDto) {
    const txn = await this.prisma.abhaTransaction.findFirst({
      where: {
        id: dto.txnId,
        userId,
        flowType: 'CREATE',
        status: 'PENDING',
      },
    });

    if (!txn) {
      throw new BadRequestException('Transaction not found or expired.');
    }

    const currentMeta =
      typeof txn.metadata === 'object' && txn.metadata !== null
        ? txn.metadata
        : {};

    await this.prisma.abhaTransaction.update({
      where: { id: txn.id },
      data: {
        step: 'MOBILE',
        metadata: {
          ...currentMeta,
          communicationMobile: dto.mobile,
          communicationEmail: dto.email || null,
        },
      },
    });

    return {
      txnId: txn.id,
      success: true,
    };
  }

  async getAddressSuggestions(userId: string, txnId: string) {
    const txn = await this.prisma.abhaTransaction.findFirst({
      where: {
        id: txnId,
        userId,
        flowType: 'CREATE',
        status: 'PENDING',
      },
    });

    if (!txn) {
      throw new BadRequestException('Transaction not found or expired.');
    }

    const suggestions = await this.abdmClient.getAddressSuggestions(
      txn.abdmTxnId,
    );

    return {
      suggestions,
    };
  }

  async createAddress(
    userId: string,
    dto: CreateAddressDto,
    ipAddress?: string,
  ) {
    const txn = await this.prisma.abhaTransaction.findFirst({
      where: {
        id: dto.txnId,
        userId,
        flowType: 'CREATE',
        status: 'PENDING',
      },
    });

    if (!txn) {
      throw new BadRequestException('Transaction not found or expired.');
    }

    const result = await this.abdmClient.createAbhaAddress(
      txn.abdmTxnId,
      dto.abhaAddress,
    );

    const meta: any = txn.metadata || {};

    // Record creation consent
    await this.prisma.abhaConsent.create({
      data: {
        userId,
        purpose: 'ABHA Address Registration & Account Linking',
        consentText:
          'I consent to create and register this ABHA address with ABDM and link it to my patient account.',
        version: '1.0',
        ipAddress: ipAddress || null,
      },
    });

    // Create or update AbhaAccount
    const abhaAccount = await this.prisma.abhaAccount.upsert({
      where: { userId },
      create: {
        userId,
        abhaNumber: result.abhaNumber || meta.abhaNumber || '91-0000-0000-0000',
        abhaAddress: result.abhaAddress,
        nameMasked: result.name || meta.name || 'ABHA User',
        mobileMasked: result.mobileMasked || meta.mobileMasked || 'XXXXXX1234',
        gender: result.gender || meta.gender || null,
        dob: result.dob || meta.dob || null,
        status: 'LINKED',
        linkedVia: 'CREATE',
        linkedAt: new Date(),
      },
      update: {
        abhaNumber: result.abhaNumber || meta.abhaNumber || '91-0000-0000-0000',
        abhaAddress: result.abhaAddress,
        nameMasked: result.name || meta.name || 'ABHA User',
        mobileMasked: result.mobileMasked || meta.mobileMasked || 'XXXXXX1234',
        gender: result.gender || meta.gender || null,
        dob: result.dob || meta.dob || null,
        status: 'LINKED',
        linkedVia: 'CREATE',
        linkedAt: new Date(),
      },
    });

    // Synchronize Patient record
    await this.prisma.patient.updateMany({
      where: { userId },
      data: {
        abhaId: result.abhaAddress,
        abhaLinked: true,
      },
    });

    // Mark transaction complete
    await this.prisma.abhaTransaction.update({
      where: { id: txn.id },
      data: { status: 'COMPLETED' },
    });

    this.logger.log(`ABHA created and linked successfully for user ${userId}`);

    return {
      success: true,
      message: 'ABHA created and linked successfully',
      account: abhaAccount,
    };
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // PROFILE, UNLINK, SKIP
  // ─────────────────────────────────────────────────────────────────────────────

  async getMe(userId: string) {
    const account = await this.prisma.abhaAccount.findFirst({
      where: {
        userId,
        status: 'LINKED',
      },
    });

    if (!account) {
      return {
        linked: false,
        account: null,
      };
    }

    return {
      linked: true,
      account,
    };
  }

  async unlinkMe(userId: string) {
    const account = await this.prisma.abhaAccount.findFirst({
      where: {
        userId,
        status: 'LINKED',
      },
    });

    if (!account) {
      throw new NotFoundException('No active ABHA account is linked.');
    }

    await this.prisma.abhaAccount.update({
      where: { id: account.id },
      data: { status: 'UNLINKED' },
    });

    await this.prisma.patient.updateMany({
      where: { userId },
      data: { abhaLinked: false },
    });

    this.logger.log(`ABHA unlinked for user ${userId}`);

    return {
      success: true,
      message: 'ABHA account unlinked successfully.',
    };
  }

  async skip(userId: string) {
    await this.prisma.user.update({
      where: { id: userId },
      data: { isAbhaSkipped: true },
    });

    return {
      success: true,
      message: 'ABHA prompt skipped.',
    };
  }
}
