import { useState, useCallback } from 'react';
import {
  AbhaFlowType,
  LinkStep,
  CreateStep,
  AbhaOtpMethod,
  AbhaAccountModel,
} from '../types';
import { abhaApi } from '../api/abhaApi';
import {
  validateLinkIdentifier,
  aadhaarSchema,
  otpSchema,
  mobileSchema,
  abhaAddressSchema,
} from '../validation/abhaValidation';
import { usePatientStore } from '@/store/patient.store';

export function useAbhaFlow() {
  const { updateProfile } = usePatientStore();

  const [flow, setFlow] = useState<AbhaFlowType>('ENTRY');
  const [linkStep, setLinkStep] = useState<LinkStep>(1);
  const [createStep, setCreateStep] = useState<CreateStep>(1);

  // Form Fields
  const [linkIdentifier, setLinkIdentifier] = useState('');
  const [linkMethod, setLinkMethod] = useState<AbhaOtpMethod>('AADHAAR');
  const [linkOtp, setLinkOtp] = useState('');
  const [linkConsent, setLinkConsent] = useState(false);

  const [createAadhaar, setCreateAadhaar] = useState('');
  const [createConsent, setCreateConsent] = useState(false);
  const [createOtp, setCreateOtp] = useState('');
  const [createMobile, setCreateMobile] = useState('');
  const [createEmail, setCreateEmail] = useState('');
  const [createAddress, setCreateAddress] = useState('');
  const [addressSuggestions, setAddressSuggestions] = useState<string[]>([]);

  // Async & feedback state
  const [txnId, setTxnId] = useState<string | null>(null);
  const [maskedTarget, setMaskedTarget] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [linkedAccount, setLinkedAccount] = useState<AbhaAccountModel | null>(null);

  // Field clear error helper
  const clearFieldError = useCallback((field: string) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }, []);

  // ─── Flow Navigation ────────────────────────────────────────────────────────

  const startLinkFlow = useCallback(() => {
    setFlow('LINK');
    setLinkStep(1);
    setErrors({});
  }, []);

  const startCreateFlow = useCallback(() => {
    setFlow('CREATE');
    setCreateStep(1);
    setErrors({});
  }, []);

  const goBack = useCallback(() => {
    setErrors({});
    if (flow === 'LINK') {
      if (linkStep === 2) {
        setLinkStep(1);
      } else {
        setFlow('ENTRY');
      }
    } else if (flow === 'CREATE') {
      if (createStep === 4) setCreateStep(3);
      else if (createStep === 3) setCreateStep(2);
      else if (createStep === 2) setCreateStep(1);
      else setFlow('ENTRY');
    }
  }, [flow, linkStep, createStep]);

  const resetFlow = useCallback(() => {
    setFlow('ENTRY');
    setLinkStep(1);
    setCreateStep(1);
    setLinkIdentifier('');
    setLinkOtp('');
    setLinkConsent(false);
    setCreateAadhaar('');
    setCreateConsent(false);
    setCreateOtp('');
    setCreateMobile('');
    setCreateEmail('');
    setCreateAddress('');
    setTxnId(null);
    setMaskedTarget(null);
    setErrors({});
  }, []);

  // ─── Flow A Actions ─────────────────────────────────────────────────────────

  const submitLinkStep1 = async (): Promise<boolean> => {
    const validation = validateLinkIdentifier(linkIdentifier);
    if (!validation.isValid) {
      setErrors({ linkIdentifier: validation.errorMessage || 'Invalid input' });
      return false;
    }

    setLoading(true);
    setErrors({});
    try {
      const res = await abhaApi.requestLinkOtp({
        identifier: validation.finalFormat || linkIdentifier.trim(),
        method: linkMethod,
      });
      setTxnId(res.txnId);
      setMaskedTarget(res.maskedTarget);
      setLinkStep(2);
      return true;
    } catch (err: any) {
      setErrors({ general: err.message || 'Failed to request OTP' });
      return false;
    } finally {
      setLoading(false);
    }
  };

  const submitLinkStep2 = async (): Promise<boolean> => {
    const otpValidation = otpSchema.safeParse(linkOtp);
    if (!otpValidation.success) {
      setErrors({ linkOtp: 'Please enter the complete 6-digit OTP' });
      return false;
    }
    if (!linkConsent) {
      setErrors({ linkConsent: 'Consent is required to link your ABHA profile' });
      return false;
    }
    if (!txnId) return false;

    setLoading(true);
    setErrors({});
    try {
      const res = await abhaApi.verifyLinkOtp({
        txnId,
        otp: linkOtp,
        consent: linkConsent,
      });

      setLinkedAccount(res.account);
      updateProfile({
        abhaId: res.account.abhaAddress,
        abhaLinked: true,
      });
      setFlow('SUCCESS');
      return true;
    } catch (err: any) {
      setErrors({ general: err.message || 'OTP verification failed' });
      return false;
    } finally {
      setLoading(false);
    }
  };

  // ─── Flow B Actions ─────────────────────────────────────────────────────────

  const submitCreateStep1 = async (): Promise<boolean> => {
    const aadhaarValidation = aadhaarSchema.safeParse(createAadhaar);
    if (!aadhaarValidation.success) {
      setErrors({
        createAadhaar: aadhaarValidation.error.errors[0]?.message || 'Invalid Aadhaar',
      });
      return false;
    }
    if (!createConsent) {
      setErrors({ createConsent: 'Consent is required for Aadhaar verification' });
      return false;
    }

    setLoading(true);
    setErrors({});
    try {
      const res = await abhaApi.requestCreateAadhaarOtp({
        aadhaar: createAadhaar,
        consent: createConsent,
      });
      setTxnId(res.txnId);
      setMaskedTarget(res.maskedMobile);
      setCreateStep(2);
      return true;
    } catch (err: any) {
      setErrors({ general: err.message || 'Failed to send Aadhaar OTP' });
      return false;
    } finally {
      setLoading(false);
    }
  };

  const submitCreateStep2 = async (): Promise<boolean> => {
    const otpValidation = otpSchema.safeParse(createOtp);
    if (!otpValidation.success) {
      setErrors({ createOtp: 'Please enter a valid 6-digit OTP' });
      return false;
    }
    if (!txnId) return false;

    setLoading(true);
    setErrors({});
    try {
      const res = await abhaApi.verifyCreateOtp({
        txnId,
        otp: createOtp,
      });

      // Fetch address suggestions in background for Step 4
      try {
        const suggRes = await abhaApi.getAddressSuggestions(res.txnId);
        setAddressSuggestions(suggRes.suggestions || []);
      } catch {
        // Fallback gracefully if suggestions fail
      }

      setCreateStep(3);
      return true;
    } catch (err: any) {
      setErrors({ general: err.message || 'Aadhaar OTP verification failed' });
      return false;
    } finally {
      setLoading(false);
    }
  };

  const submitCreateStep3 = async (): Promise<boolean> => {
    const mobileValidation = mobileSchema.safeParse(createMobile);
    if (!mobileValidation.success) {
      setErrors({
        createMobile: mobileValidation.error.errors[0]?.message || 'Invalid mobile number',
      });
      return false;
    }
    if (!txnId) return false;

    setLoading(true);
    setErrors({});
    try {
      await abhaApi.saveCreateMobile({
        txnId,
        mobile: createMobile,
        email: createEmail.trim() || undefined,
      });

      setCreateStep(4);
      return true;
    } catch (err: any) {
      setErrors({ general: err.message || 'Failed to save communication mobile' });
      return false;
    } finally {
      setLoading(false);
    }
  };

  const submitCreateStep4 = async (): Promise<boolean> => {
    const cleanAddress = createAddress.trim().replace(/@abdm$/i, '');
    const addressValidation = abhaAddressSchema.safeParse(cleanAddress);
    if (!addressValidation.success) {
      setErrors({
        createAddress:
          addressValidation.error.errors[0]?.message || 'Invalid ABHA address format',
      });
      return false;
    }
    if (!txnId) return false;

    setLoading(true);
    setErrors({});
    try {
      const res = await abhaApi.createAddress({
        txnId,
        abhaAddress: `${cleanAddress}@abdm`,
      });

      setLinkedAccount(res.account);
      updateProfile({
        abhaId: res.account.abhaAddress,
        abhaLinked: true,
      });
      setFlow('SUCCESS');
      return true;
    } catch (err: any) {
      setErrors({ general: err.message || 'Failed to create ABHA address' });
      return false;
    } finally {
      setLoading(false);
    }
  };

  const skipAbha = async () => {
    try {
      await abhaApi.skip();
    } catch {
      // Ignore errors on skip
    }
  };

  return {
    flow,
    linkStep,
    createStep,
    loading,
    errors,
    txnId,
    maskedTarget,
    linkedAccount,
    addressSuggestions,

    // Link state & setters
    linkIdentifier,
    setLinkIdentifier: (val: string) => {
      setLinkIdentifier(val);
      clearFieldError('linkIdentifier');
      clearFieldError('general');
    },
    linkMethod,
    setLinkMethod,
    linkOtp,
    setLinkOtp: (val: string) => {
      setLinkOtp(val);
      clearFieldError('linkOtp');
      clearFieldError('general');
    },
    linkConsent,
    setLinkConsent: (val: boolean) => {
      setLinkConsent(val);
      clearFieldError('linkConsent');
    },

    // Create state & setters
    createAadhaar,
    setCreateAadhaar: (val: string) => {
      setCreateAadhaar(val);
      clearFieldError('createAadhaar');
      clearFieldError('general');
    },
    createConsent,
    setCreateConsent: (val: boolean) => {
      setCreateConsent(val);
      clearFieldError('createConsent');
    },
    createOtp,
    setCreateOtp: (val: string) => {
      setCreateOtp(val);
      clearFieldError('createOtp');
      clearFieldError('general');
    },
    createMobile,
    setCreateMobile: (val: string) => {
      setCreateMobile(val);
      clearFieldError('createMobile');
      clearFieldError('general');
    },
    createEmail,
    setCreateEmail: (val: string) => {
      setCreateEmail(val);
      clearFieldError('createEmail');
    },
    createAddress,
    setCreateAddress: (val: string) => {
      setCreateAddress(val);
      clearFieldError('createAddress');
      clearFieldError('general');
    },

    // Actions
    startLinkFlow,
    startCreateFlow,
    goBack,
    resetFlow,
    skipAbha,
    submitLinkStep1,
    submitLinkStep2,
    submitCreateStep1,
    submitCreateStep2,
    submitCreateStep3,
    submitCreateStep4,
  };
}
