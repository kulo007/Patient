import { z } from 'zod';

// ─── Regex Patterns (ABDM / NHA Standard) ────────────────────────────────────

/**
 * 14-digit ABHA Number (Raw unformatted)
 */
export const ABHA_NUMBER_RAW_REGEX = /^\d{14}$/;

/**
 * 14-digit ABHA Number formatted in XX-XXXX-XXXX-XXXX groups
 */
export const ABHA_NUMBER_FORMATTED_REGEX = /^\d{2}-\d{4}-\d{4}-\d{4}$/;

/**
 * Flexible ABHA number matcher: accepts either 14 continuous digits or formatted groups
 */
export const ABHA_NUMBER_REGEX = /^(\d{14}|\d{2}-\d{4}-\d{4}-\d{4})$/;

/**
 * ABHA Address username handle: 3-18 characters (letters, numbers, dot, underscore)
 * Cannot start or end with dot/underscore, and cannot have consecutive dots/underscores.
 */
export const ABHA_HANDLE_REGEX = /^(?![._])(?!.*[._]{2})[a-zA-Z0-9._]{3,18}(?<![._])$/;

/**
 * Complete ABHA Address with domain suffix: username@abdm
 */
export const ABHA_ADDRESS_FULL_REGEX = /^(?![._])(?!.*[._]{2})[a-zA-Z0-9._]{3,18}(?<![._])@abdm$/i;

// ─── Zod Schemas ─────────────────────────────────────────────────────────────

export const aadhaarSchema = z
  .string()
  .transform((val) => val.replace(/[-\s]/g, ''))
  .refine((val) => /^\d{12}$/.test(val), {
    message: 'Aadhaar must be a 12-digit number',
  });

export const abhaNumberSchema = z
  .string()
  .transform((val) => val.replace(/[-\s]/g, ''))
  .refine((val) => ABHA_NUMBER_RAW_REGEX.test(val), {
    message: 'ABHA number must be 14 numeric digits',
  });

export const abhaAddressSchema = z
  .string()
  .min(3, 'ABHA address must be at least 3 characters')
  .max(18, 'ABHA address must be at most 18 characters')
  .regex(
    /^[a-zA-Z0-9._]+$/,
    'Only letters, numbers, dot (.), and underscore (_) are allowed',
  )
  .refine((val) => !/^[._]/.test(val), {
    message: 'ABHA address cannot start with a dot or underscore',
  })
  .refine((val) => !/[._]$/.test(val), {
    message: 'ABHA address cannot end with a dot or underscore',
  })
  .refine((val) => !/[._]{2,}/.test(val), {
    message: 'ABHA address cannot contain consecutive dots or underscores',
  });

export const mobileSchema = z
  .string()
  .transform((val) => val.replace(/[-\s]/g, ''))
  .refine((val) => /^[6-9]\d{9}$/.test(val), {
    message: 'Enter a valid 10-digit mobile number starting with 6-9',
  });

export const otpSchema = z
  .string()
  .regex(/^\d{6}$/, 'OTP must be exactly 6 numeric digits');

export const emailSchema = z
  .string()
  .email('Enter a valid email address')
  .optional()
  .or(z.literal(''));

// ─── Formatters & Normalizers (Final Format Generators) ───────────────────────

/**
 * Formats a 12-digit Aadhaar input into 4-4-4 grouped string (e.g. 1234 5678 9012)
 */
export function formatAadhaarInput(text: string): string {
  const digits = text.replace(/\D/g, '').slice(0, 12);
  const parts: string[] = [];
  for (let i = 0; i < digits.length; i += 4) {
    parts.push(digits.slice(i, i + 4));
  }
  return parts.join(' ');
}

/**
 * Strips all non-digit characters from ABHA Number, returning 14 continuous digits
 * @example cleanAbhaNumber("91-1234-5678-9012") => "91123456789012"
 */
export function cleanAbhaNumber(text: string): string {
  return text.replace(/\D/g, '').slice(0, 14);
}

/**
 * Formats a 14-digit ABHA number into XX-XXXX-XXXX-XXXX groups
 * @example formatAbhaNumberInput("91123456789012") => "91-1234-5678-9012"
 */
export function formatAbhaNumberInput(text: string): string {
  const digits = cleanAbhaNumber(text);
  if (digits.length <= 2) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 2)}-${digits.slice(2)}`;
  if (digits.length <= 10)
    return `${digits.slice(0, 2)}-${digits.slice(2, 6)}-${digits.slice(6)}`;
  return `${digits.slice(0, 2)}-${digits.slice(2, 6)}-${digits.slice(6, 10)}-${digits.slice(10, 14)}`;
}

/**
 * Normalizes an ABHA address to the final lowercase format with @abdm suffix
 * @example formatAbhaAddress("Priya.Sharma") => "priya.sharma@abdm"
 * @example formatAbhaAddress("priya.sharma@abdm") => "priya.sharma@abdm"
 */
export function formatAbhaAddress(text: string): string {
  const cleaned = text.trim().toLowerCase();
  const handle = cleaned.replace(/@abdm$/i, '');
  return `${handle}@abdm`;
}

/**
 * Masks an ABHA Number for safe UI display (e.g. on profile cards)
 * @example maskAbhaNumber("91-1234-5678-9012") => "**-****-****-9012"
 */
export function maskAbhaNumber(text: string): string {
  const raw = cleanAbhaNumber(text);
  if (raw.length !== 14) return text;
  return `**-****-****-${raw.slice(10)}`;
}

// ─── Standalone Validation Helpers ───────────────────────────────────────────

export interface AbhaNumberValidationResult {
  isValid: boolean;
  error?: string;
  raw?: string;
  formatted?: string;
}

export function validateAbhaNumber(text: string): AbhaNumberValidationResult {
  const raw = cleanAbhaNumber(text);
  if (!raw) {
    return { isValid: false, error: 'ABHA number is required' };
  }
  if (!ABHA_NUMBER_RAW_REGEX.test(raw)) {
    return { isValid: false, error: 'ABHA number must be 14 numeric digits' };
  }
  return {
    isValid: true,
    raw,
    formatted: formatAbhaNumberInput(raw),
  };
}

export interface AbhaAddressValidationResult {
  isValid: boolean;
  error?: string;
  handle?: string;
  finalAddress?: string;
}

export function validateAbhaAddress(text: string): AbhaAddressValidationResult {
  const trimmed = text.trim();
  if (!trimmed) {
    return { isValid: false, error: 'ABHA address is required' };
  }

  const handle = trimmed.toLowerCase().replace(/@abdm$/i, '');
  const parseResult = abhaAddressSchema.safeParse(handle);

  if (!parseResult.success) {
    return {
      isValid: false,
      error: parseResult.error.errors[0]?.message || 'Invalid ABHA address format',
    };
  }

  return {
    isValid: true,
    handle,
    finalAddress: `${handle}@abdm`,
  };
}

/**
 * Validates either an ABHA Number (14 digits) or an ABHA Address (e.g. name@abdm)
 * Used in link flow identifier input.
 */
export function validateLinkIdentifier(identifier: string): {
  isValid: boolean;
  type: 'NUMBER' | 'ADDRESS' | 'INVALID';
  errorMessage?: string;
  finalFormat?: string;
  rawNumber?: string;
} {
  const cleaned = identifier.trim();
  if (!cleaned) {
    return {
      isValid: false,
      type: 'INVALID',
      errorMessage: 'Please enter your ABHA number or ABHA address',
    };
  }

  // Check if it looks like an ABHA address
  if (cleaned.includes('@') || /^[a-zA-Z._]/.test(cleaned)) {
    const res = validateAbhaAddress(cleaned);
    if (res.isValid) {
      return {
        isValid: true,
        type: 'ADDRESS',
        finalFormat: res.finalAddress,
      };
    }
    return {
      isValid: false,
      type: 'INVALID',
      errorMessage: res.error || 'Invalid ABHA address',
    };
  }

  // Check 14-digit ABHA number
  const numRes = validateAbhaNumber(cleaned);
  if (numRes.isValid) {
    return {
      isValid: true,
      type: 'NUMBER',
      finalFormat: numRes.formatted,
      rawNumber: numRes.raw,
    };
  }

  return {
    isValid: false,
    type: 'INVALID',
    errorMessage: 'Enter a 14-digit ABHA number or valid ABHA address (name@abdm)',
  };
}
