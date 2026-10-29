import { Injectable, BadRequestException } from '@nestjs/common';
import {
  AbdmClientInterface,
  AbdmEnrolProfile,
} from '../interfaces/abdm-client.interface.js';
import crypto from 'node:crypto';

@Injectable()
export class AbdmClientMockService implements AbdmClientInterface {
  private readonly txnStorage = new Map<string, any>();

  async requestLinkOtp(
    identifier: string,
    method: 'AADHAAR' | 'MOBILE',
  ): Promise<{ abdmTxnId: string; maskedTarget: string }> {
    const abdmTxnId = `mock-link-txn-${crypto.randomUUID()}`;
    const cleanId = identifier.replace(/[-\s]/g, '');

    const maskedTarget =
      method === 'AADHAAR'
        ? 'XXXX-XXXX-' + (cleanId.slice(-4) || '9999')
        : 'XXXXXX' + (cleanId.slice(-4) || '8888');

    this.txnStorage.set(abdmTxnId, {
      identifier: cleanId,
      method,
      createdAt: Date.now(),
    });

    return {
      abdmTxnId,
      maskedTarget,
    };
  }

  async verifyLinkOtp(
    abdmTxnId: string,
    otp: string,
  ): Promise<AbdmEnrolProfile> {
    if (otp === '000000') {
      throw new BadRequestException('Invalid OTP entered. Please try again.');
    }

    const txn = this.txnStorage.get(abdmTxnId);
    const identifier = txn?.identifier || '91123456789012';

    // Format 14-digit ABHA number: XX-XXXX-XXXX-XXXX
    let formattedAbha = identifier;
    if (/^\d{14}$/.test(identifier)) {
      formattedAbha = `${identifier.slice(0, 2)}-${identifier.slice(2, 6)}-${identifier.slice(6, 10)}-${identifier.slice(10, 14)}`;
    } else if (!identifier.includes('-') && /^\d+$/.test(identifier)) {
      formattedAbha = '91-4455-6677-8899';
    }

    const abhaAddress = identifier.includes('@')
      ? identifier
      : `patient_${identifier.slice(-4)}@abdm`;

    return {
      abhaNumber: formattedAbha,
      abhaAddress,
      name: 'Ramesh Kumar',
      mobileMasked: 'XXXXXX9876',
      gender: 'MALE',
      dob: '1988-06-15',
    };
  }

  async requestAadhaarOtp(
    aadhaarNumber: string,
  ): Promise<{ abdmTxnId: string; maskedMobile: string }> {
    const cleanAadhaar = aadhaarNumber.replace(/[-\s]/g, '');
    if (cleanAadhaar === '000000000000') {
      throw new BadRequestException(
        'Aadhaar number is not linked to any active mobile number.',
      );
    }

    const abdmTxnId = `mock-aadhaar-txn-${crypto.randomUUID()}`;
    this.txnStorage.set(abdmTxnId, {
      aadhaarLast4: cleanAadhaar.slice(-4),
      createdAt: Date.now(),
    });

    return {
      abdmTxnId,
      maskedMobile: 'XXXXXX9876',
    };
  }

  async verifyAadhaarOtp(
    abdmTxnId: string,
    otp: string,
    mobile?: string,
  ): Promise<{
    abdmTxnId: string;
    abhaNumber: string;
    name: string;
    mobileMasked: string;
    gender?: string;
    dob?: string;
    existingAbhaAddress?: string;
  }> {
    if (otp === '000000') {
      throw new BadRequestException('Invalid Aadhaar OTP entered.');
    }

    // Generate simulated 14 digit ABHA
    const randomSuffix = Math.floor(1000000000 + Math.random() * 9000000000);
    const abhaNumber = `91-${String(randomSuffix).slice(0, 4)}-${String(randomSuffix).slice(4, 8)}-${String(randomSuffix).slice(8, 10)}11`;

    const profile = {
      abdmTxnId,
      abhaNumber,
      name: 'Priya Sharma',
      mobileMasked: mobile ? `XXXXXX${mobile.slice(-4)}` : 'XXXXXX9876',
      gender: 'FEMALE',
      dob: '1992-04-22',
    };

    this.txnStorage.set(abdmTxnId, {
      ...this.txnStorage.get(abdmTxnId),
      ...profile,
    });

    return profile;
  }

  async getAddressSuggestions(abdmTxnId: string): Promise<string[]> {
    const txn = this.txnStorage.get(abdmTxnId);
    const namePart = (txn?.name || 'priya')
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '');
    const rand = Math.floor(100 + Math.random() * 900);

    return [
      `${namePart}${rand}@abdm`,
      `${namePart}.care@abdm`,
      `${namePart}_health@abdm`,
    ];
  }

  async createAbhaAddress(
    abdmTxnId: string,
    abhaAddress: string,
  ): Promise<AbdmEnrolProfile> {
    const txn = this.txnStorage.get(abdmTxnId);
    const normalizedAddress = abhaAddress.endsWith('@abdm')
      ? abhaAddress
      : `${abhaAddress}@abdm`;

    if (normalizedAddress === 'taken@abdm') {
      throw new BadRequestException(
        'This ABHA address is already taken. Please choose another one.',
      );
    }

    return {
      abhaNumber: txn?.abhaNumber || '91-5566-7788-9900',
      abhaAddress: normalizedAddress,
      name: txn?.name || 'Priya Sharma',
      mobileMasked: txn?.mobileMasked || 'XXXXXX9876',
      gender: txn?.gender || 'FEMALE',
      dob: txn?.dob || '1992-04-22',
    };
  }
}
