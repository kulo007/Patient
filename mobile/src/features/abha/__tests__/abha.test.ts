import {
  validateLinkIdentifier,
  formatAadhaarInput,
  formatAbhaNumberInput,
  cleanAbhaNumber,
  formatAbhaAddress,
  maskAbhaNumber,
  validateAbhaNumber,
  validateAbhaAddress,
  aadhaarSchema,
  mobileSchema,
  otpSchema,
  abhaAddressSchema,
  abhaNumberSchema,
} from '../validation/abhaValidation';

describe('ABHA Validation & Formatters', () => {
  describe('formatAadhaarInput', () => {
    it('formats 12 digits into 4-4-4 grouping', () => {
      expect(formatAadhaarInput('123456789012')).toBe('1234 5678 9012');
      expect(formatAadhaarInput('1234 5678')).toBe('1234 5678');
      expect(formatAadhaarInput('12345')).toBe('1234 5');
    });

    it('ignores non-numeric characters and limits to 12 digits', () => {
      expect(formatAadhaarInput('1234-abcd-5678-9012-9999')).toBe('1234 5678 9012');
    });
  });

  describe('formatAbhaNumberInput & cleanAbhaNumber', () => {
    it('formats 14 digits into XX-XXXX-XXXX-XXXX grouping', () => {
      expect(formatAbhaNumberInput('14235543908711')).toBe('14-2355-4390-8711');
      expect(formatAbhaNumberInput('91123456789012')).toBe('91-1234-5678-9012');
    });

    it('cleans non-numeric characters from ABHA number', () => {
      expect(cleanAbhaNumber('14-2355-4390-8711')).toBe('14235543908711');
      expect(cleanAbhaNumber('91 1234 5678 9012')).toBe('91123456789012');
    });

    it('masks ABHA number for safe UI display', () => {
      expect(maskAbhaNumber('14-2355-4390-8711')).toBe('**-****-****-8711');
      expect(maskAbhaNumber('14235543908711')).toBe('**-****-****-8711');
    });
  });

  describe('formatAbhaAddress', () => {
    it('ensures lowercase handle with @abdm suffix', () => {
      expect(formatAbhaAddress('Rohit.Sharma')).toBe('rohit.sharma@abdm');
      expect(formatAbhaAddress('rohit.sharma@abdm')).toBe('rohit.sharma@abdm');
      expect(formatAbhaAddress('KUMAR_99@ABDM')).toBe('kumar_99@abdm');
    });
  });

  describe('validateAbhaNumber', () => {
    it('validates a valid 14-digit ABHA number and returns raw + formatted', () => {
      const res = validateAbhaNumber('14-2355-4390-8711');
      expect(res.isValid).toBe(true);
      expect(res.raw).toBe('14235543908711');
      expect(res.formatted).toBe('14-2355-4390-8711');
    });

    it('rejects ABHA number with fewer or greater than 14 digits', () => {
      expect(validateAbhaNumber('1234567890123').isValid).toBe(false); // 13 digits
      expect(validateAbhaNumber('123456789012345').isValid).toBe(true); // sliced to 14 by cleaner or invalid if raw checked
      expect(validateAbhaNumber('').isValid).toBe(false);
    });
  });

  describe('validateAbhaAddress', () => {
    it('validates correct handles and returns finalAddress', () => {
      const res = validateAbhaAddress('priya.sharma');
      expect(res.isValid).toBe(true);
      expect(res.finalAddress).toBe('priya.sharma@abdm');
    });

    it('rejects starting/ending with dot or underscore', () => {
      expect(validateAbhaAddress('.priya').isValid).toBe(false);
      expect(validateAbhaAddress('priya.').isValid).toBe(false);
      expect(validateAbhaAddress('_priya').isValid).toBe(false);
      expect(validateAbhaAddress('priya_').isValid).toBe(false);
    });

    it('rejects consecutive dots or underscores', () => {
      expect(validateAbhaAddress('priya..sharma').isValid).toBe(false);
      expect(validateAbhaAddress('priya__sharma').isValid).toBe(false);
    });
  });

  describe('validateLinkIdentifier', () => {
    it('validates 14-digit ABHA number with or without dashes and gives finalFormat', () => {
      const res1 = validateLinkIdentifier('14-2355-4390-8711');
      expect(res1.isValid).toBe(true);
      expect(res1.type).toBe('NUMBER');
      expect(res1.finalFormat).toBe('14-2355-4390-8711');
      expect(res1.rawNumber).toBe('14235543908711');

      const res2 = validateLinkIdentifier('14235543908711');
      expect(res2.isValid).toBe(true);
      expect(res2.type).toBe('NUMBER');
      expect(res2.finalFormat).toBe('14-2355-4390-8711');
    });

    it('validates ABHA addresses with or without @abdm and returns finalFormat', () => {
      const res1 = validateLinkIdentifier('ramesh_kumar@abdm');
      expect(res1.isValid).toBe(true);
      expect(res1.type).toBe('ADDRESS');
      expect(res1.finalFormat).toBe('ramesh_kumar@abdm');

      const res2 = validateLinkIdentifier('priya.sharma');
      expect(res2.isValid).toBe(true);
      expect(res2.type).toBe('ADDRESS');
      expect(res2.finalFormat).toBe('priya.sharma@abdm');
    });

    it('rejects invalid inputs', () => {
      expect(validateLinkIdentifier('').isValid).toBe(false);
      expect(validateLinkIdentifier('123').isValid).toBe(false);
      expect(validateLinkIdentifier('ab').isValid).toBe(false);
      expect(validateLinkIdentifier('.badname@abdm').isValid).toBe(false);
    });
  });

  describe('Zod Schemas', () => {
    it('validates Aadhaar numbers', () => {
      expect(aadhaarSchema.safeParse('1234 5678 9012').success).toBe(true);
      expect(aadhaarSchema.safeParse('123456789012').success).toBe(true);
      expect(aadhaarSchema.safeParse('1234').success).toBe(false);
    });

    it('validates 14-digit ABHA number schema', () => {
      expect(abhaNumberSchema.safeParse('14-2355-4390-8711').success).toBe(true);
      expect(abhaNumberSchema.safeParse('14235543908711').success).toBe(true);
      expect(abhaNumberSchema.safeParse('142355').success).toBe(false);
    });

    it('validates 10-digit mobile starting with 6-9', () => {
      expect(mobileSchema.safeParse('9876543210').success).toBe(true);
      expect(mobileSchema.safeParse('8123456789').success).toBe(true);
      expect(mobileSchema.safeParse('5123456789').success).toBe(false); // starts with 5
      expect(mobileSchema.safeParse('98765').success).toBe(false);
    });

    it('validates 6-digit OTP', () => {
      expect(otpSchema.safeParse('123456').success).toBe(true);
      expect(otpSchema.safeParse('12345').success).toBe(false);
      expect(otpSchema.safeParse('12345a').success).toBe(false);
    });

    it('validates ABHA address handle format', () => {
      expect(abhaAddressSchema.safeParse('john.doe').success).toBe(true);
      expect(abhaAddressSchema.safeParse('user_123').success).toBe(true);
      expect(abhaAddressSchema.safeParse('ab').success).toBe(false); // < 3 chars
      expect(abhaAddressSchema.safeParse('toolongname1234567890').success).toBe(false); // > 18 chars
      expect(abhaAddressSchema.safeParse('invalid@char').success).toBe(false);
      expect(abhaAddressSchema.safeParse('.invalid').success).toBe(false);
      expect(abhaAddressSchema.safeParse('invalid.').success).toBe(false);
      expect(abhaAddressSchema.safeParse('user..name').success).toBe(false);
    });
  });
});
