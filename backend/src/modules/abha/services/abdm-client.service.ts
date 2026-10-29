import {
  Injectable,
  Logger,
  BadRequestException,
  GatewayTimeoutException,
  InternalServerErrorException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  AbdmClientInterface,
  AbdmEnrolProfile,
} from '../interfaces/abdm-client.interface.js';
import crypto from 'node:crypto';

@Injectable()
export class AbdmClientService implements AbdmClientInterface {
  private readonly logger = new Logger(AbdmClientService.name);
  private readonly baseUrl: string;
  private readonly clientId: string;
  private readonly clientSecret: string;

  private cachedSessionToken: string | null = null;
  private tokenExpiresAt = 0;
  private cachedPublicKey: string | null = null;

  constructor(private readonly configService: ConfigService) {
    this.baseUrl =
      this.configService.get<string>('ABDM_BASE_URL') ||
      'https://dev.abdm.gov.in';
    this.clientId = this.configService.get<string>('ABDM_CLIENT_ID') || '';
    this.clientSecret =
      this.configService.get<string>('ABDM_CLIENT_SECRET') || '';
  }

  /**
   * Fetch gateway session token (cached until 1 minute before expiry)
   * Specification: ABDM V3 /api/hiecm/gateway/v3/sessions
   */
  private async getSessionToken(): Promise<string> {
    const now = Date.now();
    if (this.cachedSessionToken && this.tokenExpiresAt > now + 60000) {
      return this.cachedSessionToken;
    }

    try {
      const response = await fetch(
        `${this.baseUrl}/api/hiecm/gateway/v3/sessions`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'REQUEST-ID': crypto.randomUUID(),
            TIMESTAMP: new Date().toISOString(),
          },
          body: JSON.stringify({
            clientId: this.clientId,
            clientSecret: this.clientSecret,
          }),
          signal: AbortSignal.timeout(10000),
        },
      );

      if (!response.ok) {
        throw new Error(`ABDM auth failed with status ${response.status}`);
      }

      const data = (await response.json()) as any;
      this.cachedSessionToken = data.accessToken;
      this.tokenExpiresAt = now + (data.expiresIn || 1200) * 1000;
      return this.cachedSessionToken!;
    } catch (err: any) {
      this.logger.error('Failed to obtain ABDM gateway session token', err.message);
      throw new InternalServerErrorException(
        'Unable to connect to National Health Authority gateway',
      );
    }
  }

  /**
   * Fetch ABDM public key certificate for payload encryption
   * Specification: ABDM V3 /abha/api/v3/profile/public/certificate
   */
  private async getPublicKey(): Promise<string> {
    if (this.cachedPublicKey) return this.cachedPublicKey;

    const token = await this.getSessionToken();
    try {
      const response = await fetch(
        `${this.baseUrl}/abha/api/v3/profile/public/certificate`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'REQUEST-ID': crypto.randomUUID(),
            TIMESTAMP: new Date().toISOString(),
          },
          signal: AbortSignal.timeout(10000),
        },
      );

      if (!response.ok) {
        throw new Error(`Public key request failed: ${response.status}`);
      }

      const cert = await response.text();
      this.cachedPublicKey = cert;
      return cert;
    } catch (err: any) {
      this.logger.error('Failed to fetch ABDM public certificate', err.message);
      throw new InternalServerErrorException('ABDM encryption service unavailable');
    }
  }

  /**
   * Encrypt sensitive field using ABDM public certificate
   */
  private async encryptField(value: string): Promise<string> {
    const pubKey = await this.getPublicKey();
    const buffer = Buffer.from(value, 'utf8');
    const encrypted = crypto.publicEncrypt(
      {
        key: pubKey,
        padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
        oaepHash: 'sha256',
      },
      buffer,
    );
    return encrypted.toString('base64');
  }

  async requestLinkOtp(
    identifier: string,
    method: 'AADHAAR' | 'MOBILE',
  ): Promise<{ abdmTxnId: string; maskedTarget: string }> {
    const token = await this.getSessionToken();
    const cleanId = identifier.replace(/[-\s]/g, '');

    const response = await fetch(
      `${this.baseUrl}/abha/api/v3/phr/web/login/request/otp`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          'REQUEST-ID': crypto.randomUUID(),
          TIMESTAMP: new Date().toISOString(),
        },
        body: JSON.stringify({
          scope: ['abha-login'],
          loginHint: method === 'AADHAAR' ? 'aadhaar' : 'mobile',
          loginId: await this.encryptField(cleanId),
          otpSystem: method === 'AADHAAR' ? 'aadhaar' : 'abdm',
        }),
        signal: AbortSignal.timeout(12000),
      },
    );

    const data = (await response.json()) as any;
    if (!response.ok || !data.txnId) {
      throw new BadRequestException(
        data?.message || 'Failed to request OTP from ABDM',
      );
    }

    return {
      abdmTxnId: data.txnId,
      maskedTarget:
        data.mobile ||
        (method === 'AADHAAR'
          ? `XXXX-XXXX-${cleanId.slice(-4)}`
          : `XXXXXX${cleanId.slice(-4)}`),
    };
  }

  async verifyLinkOtp(
    abdmTxnId: string,
    otp: string,
  ): Promise<AbdmEnrolProfile> {
    const token = await this.getSessionToken();
    const encryptedOtp = await this.encryptField(otp);

    const response = await fetch(
      `${this.baseUrl}/abha/api/v3/phr/web/login/verify`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          'REQUEST-ID': crypto.randomUUID(),
          TIMESTAMP: new Date().toISOString(),
        },
        body: JSON.stringify({
          scope: ['abha-login'],
          authData: {
            authMethods: ['otp'],
            otp: {
              txnId: abdmTxnId,
              otpValue: encryptedOtp,
            },
          },
        }),
        signal: AbortSignal.timeout(15000),
      },
    );

    const data = (await response.json()) as any;
    if (!response.ok || !data.profile) {
      throw new BadRequestException(
        data?.message || 'Invalid or expired OTP for linking',
      );
    }

    const p = data.profile;
    return {
      abhaNumber: p.abhaNumber,
      abhaAddress: p.abhaAddress || p.preferredAbhaAddress,
      name: p.name,
      mobileMasked: p.mobile ? `XXXXXX${p.mobile.slice(-4)}` : 'XXXXXX1234',
      gender: p.gender,
      dob: p.dob,
    };
  }

  async requestAadhaarOtp(
    aadhaarNumber: string,
  ): Promise<{ abdmTxnId: string; maskedMobile: string }> {
    const token = await this.getSessionToken();
    const cleanAadhaar = aadhaarNumber.replace(/[-\s]/g, '');

    const response = await fetch(
      `${this.baseUrl}/abha/api/v3/enrollment/request/otp`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          'REQUEST-ID': crypto.randomUUID(),
          TIMESTAMP: new Date().toISOString(),
        },
        body: JSON.stringify({
          scope: ['abha-enrol'],
          loginHint: 'aadhaar',
          loginId: await this.encryptField(cleanAadhaar),
          otpSystem: 'aadhaar',
        }),
        signal: AbortSignal.timeout(12000),
      },
    );

    const data = (await response.json()) as any;
    if (!response.ok || !data.txnId) {
      throw new BadRequestException(
        data?.message || 'Failed to send OTP to Aadhaar registered mobile',
      );
    }

    return {
      abdmTxnId: data.txnId,
      maskedMobile: data.mobile || 'XXXXXX' + cleanAadhaar.slice(-4),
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
    const token = await this.getSessionToken();
    const encryptedOtp = await this.encryptField(otp);

    const payload: any = {
      scope: ['abha-enrol'],
      authData: {
        authMethods: ['otp'],
        otp: {
          txnId: abdmTxnId,
          otpValue: encryptedOtp,
        },
      },
    };

    if (mobile) {
      payload.authData.mobile = await this.encryptField(mobile);
    }

    const response = await fetch(
      `${this.baseUrl}/abha/api/v3/enrollment/enrol/byAadhaar`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          'REQUEST-ID': crypto.randomUUID(),
          TIMESTAMP: new Date().toISOString(),
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(15000),
      },
    );

    const data = (await response.json()) as any;
    if (!response.ok || !data.profile) {
      throw new BadRequestException(data?.message || 'Aadhaar OTP verification failed');
    }

    const p = data.profile;
    return {
      abdmTxnId: data.txnId || abdmTxnId,
      abhaNumber: p.abhaNumber,
      name: p.name,
      mobileMasked: p.mobile ? `XXXXXX${p.mobile.slice(-4)}` : 'XXXXXX9876',
      gender: p.gender,
      dob: p.dob,
      existingAbhaAddress: p.preferredAbhaAddress,
    };
  }

  async getAddressSuggestions(abdmTxnId: string): Promise<string[]> {
    const token = await this.getSessionToken();
    try {
      const response = await fetch(
        `${this.baseUrl}/abha/api/v3/enrollment/enrol/suggestion?txnId=${encodeURIComponent(abdmTxnId)}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'REQUEST-ID': crypto.randomUUID(),
            TIMESTAMP: new Date().toISOString(),
          },
          signal: AbortSignal.timeout(8000),
        },
      );

      if (response.ok) {
        const data = (await response.json()) as any;
        if (Array.isArray(data.abhaAddressList)) {
          return data.abhaAddressList;
        }
      }
    } catch (err: any) {
      this.logger.warn('Failed to fetch ABDM address suggestions', err.message);
    }

    // Fallback safe candidates
    return ['patient.care@abdm', 'patient.health@abdm', 'user_abdm@abdm'];
  }

  async createAbhaAddress(
    abdmTxnId: string,
    abhaAddress: string,
  ): Promise<AbdmEnrolProfile> {
    const token = await this.getSessionToken();
    const cleanAddress = abhaAddress.endsWith('@abdm')
      ? abhaAddress.replace(/@abdm$/, '')
      : abhaAddress;

    const response = await fetch(
      `${this.baseUrl}/abha/api/v3/enrollment/enrol/abha-address`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          'REQUEST-ID': crypto.randomUUID(),
          TIMESTAMP: new Date().toISOString(),
        },
        body: JSON.stringify({
          txnId: abdmTxnId,
          abhaAddress: cleanAddress,
        }),
        signal: AbortSignal.timeout(12000),
      },
    );

    const data = (await response.json()) as any;
    if (!response.ok) {
      throw new BadRequestException(
        data?.message || 'Selected ABHA address is not available or rejected',
      );
    }

    const p = data.profile || {};
    return {
      abhaNumber: p.abhaNumber || '91-0000-0000-0000',
      abhaAddress: `${cleanAddress}@abdm`,
      name: p.name || 'ABHA User',
      mobileMasked: p.mobile ? `XXXXXX${p.mobile.slice(-4)}` : 'XXXXXX9876',
      gender: p.gender,
      dob: p.dob,
    };
  }
}
