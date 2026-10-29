/**
 * CountryData.ts
 *
 * Standalone country registry for international phone number input.
 * Import this anywhere you need country codes, flags, or phone length rules.
 *
 * Usage:
 *   import { COUNTRIES, Country, validatePhoneNumber, getCountryByCode } from '@/components/common';
 */

// ─────────────────────────────────────────────────────────────────────────────
// Type
// ─────────────────────────────────────────────────────────────────────────────
export interface Country {
  /** ISO 3166-1 alpha-2 country code  e.g. 'IN' */
  code: string;
  /** Full English name  e.g. 'India' */
  name: string;
  /** ITU dial code with +  e.g. '+91' */
  dialCode: string;
  /** Unicode flag emoji  e.g. '🇮🇳' */
  flag: string;
  /** Minimum number of local digits (excluding dial code) */
  minLength: number;
  /** Maximum number of local digits (excluding dial code) */
  maxLength: number;
}

// ─────────────────────────────────────────────────────────────────────────────
// Country list  (sorted: popular first, then alphabetical)
// ─────────────────────────────────────────────────────────────────────────────
export const COUNTRIES: Country[] = [
  // ── Popular / South Asia ──────────────────────────────────────────────────
  { code: 'IN', name: 'India',             dialCode: '+91',  flag: '🇮🇳', minLength: 10, maxLength: 10 },
  { code: 'US', name: 'United States',     dialCode: '+1',   flag: '🇺🇸', minLength: 10, maxLength: 10 },
  { code: 'GB', name: 'United Kingdom',    dialCode: '+44',  flag: '🇬🇧', minLength: 10, maxLength: 10 },
  { code: 'AE', name: 'UAE',               dialCode: '+971', flag: '🇦🇪', minLength: 9,  maxLength: 9  },
  { code: 'AU', name: 'Australia',         dialCode: '+61',  flag: '🇦🇺', minLength: 9,  maxLength: 9  },
  { code: 'CA', name: 'Canada',            dialCode: '+1',   flag: '🇨🇦', minLength: 10, maxLength: 10 },
  { code: 'SG', name: 'Singapore',         dialCode: '+65',  flag: '🇸🇬', minLength: 8,  maxLength: 8  },
  { code: 'MY', name: 'Malaysia',          dialCode: '+60',  flag: '🇲🇾', minLength: 9,  maxLength: 10 },

  // ── Middle East ───────────────────────────────────────────────────────────
  { code: 'SA', name: 'Saudi Arabia',      dialCode: '+966', flag: '🇸🇦', minLength: 9,  maxLength: 9  },
  { code: 'QA', name: 'Qatar',             dialCode: '+974', flag: '🇶🇦', minLength: 8,  maxLength: 8  },
  { code: 'KW', name: 'Kuwait',            dialCode: '+965', flag: '🇰🇼', minLength: 8,  maxLength: 8  },
  { code: 'BH', name: 'Bahrain',           dialCode: '+973', flag: '🇧🇭', minLength: 8,  maxLength: 8  },
  { code: 'OM', name: 'Oman',              dialCode: '+968', flag: '🇴🇲', minLength: 8,  maxLength: 8  },
  { code: 'IQ', name: 'Iraq',              dialCode: '+964', flag: '🇮🇶', minLength: 10, maxLength: 10 },
  { code: 'IR', name: 'Iran',              dialCode: '+98',  flag: '🇮🇷', minLength: 10, maxLength: 10 },
  { code: 'JO', name: 'Jordan',            dialCode: '+962', flag: '🇯🇴', minLength: 9,  maxLength: 9  },
  { code: 'LB', name: 'Lebanon',           dialCode: '+961', flag: '🇱🇧', minLength: 7,  maxLength: 8  },
  { code: 'YE', name: 'Yemen',             dialCode: '+967', flag: '🇾🇪', minLength: 9,  maxLength: 9  },

  // ── Europe ────────────────────────────────────────────────────────────────
  { code: 'DE', name: 'Germany',           dialCode: '+49',  flag: '🇩🇪', minLength: 10, maxLength: 11 },
  { code: 'FR', name: 'France',            dialCode: '+33',  flag: '🇫🇷', minLength: 9,  maxLength: 9  },
  { code: 'IT', name: 'Italy',             dialCode: '+39',  flag: '🇮🇹', minLength: 9,  maxLength: 10 },
  { code: 'ES', name: 'Spain',             dialCode: '+34',  flag: '🇪🇸', minLength: 9,  maxLength: 9  },
  { code: 'NL', name: 'Netherlands',       dialCode: '+31',  flag: '🇳🇱', minLength: 9,  maxLength: 9  },
  { code: 'CH', name: 'Switzerland',       dialCode: '+41',  flag: '🇨🇭', minLength: 9,  maxLength: 9  },
  { code: 'SE', name: 'Sweden',            dialCode: '+46',  flag: '🇸🇪', minLength: 9,  maxLength: 9  },
  { code: 'NO', name: 'Norway',            dialCode: '+47',  flag: '🇳🇴', minLength: 8,  maxLength: 8  },
  { code: 'DK', name: 'Denmark',           dialCode: '+45',  flag: '🇩🇰', minLength: 8,  maxLength: 8  },
  { code: 'PL', name: 'Poland',            dialCode: '+48',  flag: '🇵🇱', minLength: 9,  maxLength: 9  },
  { code: 'PT', name: 'Portugal',          dialCode: '+351', flag: '🇵🇹', minLength: 9,  maxLength: 9  },
  { code: 'BE', name: 'Belgium',           dialCode: '+32',  flag: '🇧🇪', minLength: 9,  maxLength: 9  },
  { code: 'AT', name: 'Austria',           dialCode: '+43',  flag: '🇦🇹', minLength: 10, maxLength: 11 },
  { code: 'GR', name: 'Greece',            dialCode: '+30',  flag: '🇬🇷', minLength: 10, maxLength: 10 },
  { code: 'RU', name: 'Russia',            dialCode: '+7',   flag: '🇷🇺', minLength: 10, maxLength: 10 },
  { code: 'TR', name: 'Turkey',            dialCode: '+90',  flag: '🇹🇷', minLength: 10, maxLength: 10 },
  { code: 'UA', name: 'Ukraine',           dialCode: '+380', flag: '🇺🇦', minLength: 9,  maxLength: 9  },
  { code: 'RO', name: 'Romania',           dialCode: '+40',  flag: '🇷🇴', minLength: 9,  maxLength: 9  },
  { code: 'CZ', name: 'Czech Republic',    dialCode: '+420', flag: '🇨🇿', minLength: 9,  maxLength: 9  },
  { code: 'HU', name: 'Hungary',           dialCode: '+36',  flag: '🇭🇺', minLength: 8,  maxLength: 9  },
  { code: 'FI', name: 'Finland',           dialCode: '+358', flag: '🇫🇮', minLength: 9,  maxLength: 10 },
  { code: 'IE', name: 'Ireland',           dialCode: '+353', flag: '🇮🇪', minLength: 9,  maxLength: 9  },

  // ── South Asia ────────────────────────────────────────────────────────────
  { code: 'PK', name: 'Pakistan',          dialCode: '+92',  flag: '🇵🇰', minLength: 10, maxLength: 10 },
  { code: 'BD', name: 'Bangladesh',        dialCode: '+880', flag: '🇧🇩', minLength: 10, maxLength: 10 },
  { code: 'LK', name: 'Sri Lanka',         dialCode: '+94',  flag: '🇱🇰', minLength: 9,  maxLength: 9  },
  { code: 'NP', name: 'Nepal',             dialCode: '+977', flag: '🇳🇵', minLength: 10, maxLength: 10 },
  { code: 'MV', name: 'Maldives',          dialCode: '+960', flag: '🇲🇻', minLength: 7,  maxLength: 7  },
  { code: 'BT', name: 'Bhutan',            dialCode: '+975', flag: '🇧🇹', minLength: 8,  maxLength: 8  },

  // ── East / Southeast Asia ─────────────────────────────────────────────────
  { code: 'CN', name: 'China',             dialCode: '+86',  flag: '🇨🇳', minLength: 11, maxLength: 11 },
  { code: 'JP', name: 'Japan',             dialCode: '+81',  flag: '🇯🇵', minLength: 10, maxLength: 11 },
  { code: 'KR', name: 'South Korea',       dialCode: '+82',  flag: '🇰🇷', minLength: 9,  maxLength: 10 },
  { code: 'PH', name: 'Philippines',       dialCode: '+63',  flag: '🇵🇭', minLength: 10, maxLength: 10 },
  { code: 'ID', name: 'Indonesia',         dialCode: '+62',  flag: '🇮🇩', minLength: 9,  maxLength: 12 },
  { code: 'TH', name: 'Thailand',          dialCode: '+66',  flag: '🇹🇭', minLength: 9,  maxLength: 9  },
  { code: 'VN', name: 'Vietnam',           dialCode: '+84',  flag: '🇻🇳', minLength: 9,  maxLength: 10 },
  { code: 'MM', name: 'Myanmar',           dialCode: '+95',  flag: '🇲🇲', minLength: 8,  maxLength: 10 },
  { code: 'KH', name: 'Cambodia',          dialCode: '+855', flag: '🇰🇭', minLength: 8,  maxLength: 9  },
  { code: 'HK', name: 'Hong Kong',         dialCode: '+852', flag: '🇭🇰', minLength: 8,  maxLength: 8  },
  { code: 'TW', name: 'Taiwan',            dialCode: '+886', flag: '🇹🇼', minLength: 9,  maxLength: 10 },
  { code: 'MN', name: 'Mongolia',          dialCode: '+976', flag: '🇲🇳', minLength: 8,  maxLength: 8  },

  // ── Africa ────────────────────────────────────────────────────────────────
  { code: 'NG', name: 'Nigeria',           dialCode: '+234', flag: '🇳🇬', minLength: 10, maxLength: 10 },
  { code: 'ZA', name: 'South Africa',      dialCode: '+27',  flag: '🇿🇦', minLength: 9,  maxLength: 9  },
  { code: 'KE', name: 'Kenya',             dialCode: '+254', flag: '🇰🇪', minLength: 9,  maxLength: 9  },
  { code: 'EG', name: 'Egypt',             dialCode: '+20',  flag: '🇪🇬', minLength: 10, maxLength: 10 },
  { code: 'GH', name: 'Ghana',             dialCode: '+233', flag: '🇬🇭', minLength: 9,  maxLength: 9  },
  { code: 'TZ', name: 'Tanzania',          dialCode: '+255', flag: '🇹🇿', minLength: 9,  maxLength: 9  },
  { code: 'ET', name: 'Ethiopia',          dialCode: '+251', flag: '🇪🇹', minLength: 9,  maxLength: 9  },
  { code: 'UG', name: 'Uganda',            dialCode: '+256', flag: '🇺🇬', minLength: 9,  maxLength: 9  },
  { code: 'MA', name: 'Morocco',           dialCode: '+212', flag: '🇲🇦', minLength: 9,  maxLength: 9  },
  { code: 'DZ', name: 'Algeria',           dialCode: '+213', flag: '🇩🇿', minLength: 9,  maxLength: 9  },
  { code: 'TN', name: 'Tunisia',           dialCode: '+216', flag: '🇹🇳', minLength: 8,  maxLength: 8  },
  { code: 'SN', name: 'Senegal',           dialCode: '+221', flag: '🇸🇳', minLength: 9,  maxLength: 9  },
  { code: 'CI', name: 'Ivory Coast',       dialCode: '+225', flag: '🇨🇮', minLength: 10, maxLength: 10 },
  { code: 'CM', name: 'Cameroon',          dialCode: '+237', flag: '🇨🇲', minLength: 9,  maxLength: 9  },
  { code: 'ZW', name: 'Zimbabwe',          dialCode: '+263', flag: '🇿🇼', minLength: 9,  maxLength: 9  },
  { code: 'ZM', name: 'Zambia',            dialCode: '+260', flag: '🇿🇲', minLength: 9,  maxLength: 9  },
  { code: 'RW', name: 'Rwanda',            dialCode: '+250', flag: '🇷🇼', minLength: 9,  maxLength: 9  },

  // ── Americas ──────────────────────────────────────────────────────────────
  { code: 'BR', name: 'Brazil',            dialCode: '+55',  flag: '🇧🇷', minLength: 10, maxLength: 11 },
  { code: 'MX', name: 'Mexico',            dialCode: '+52',  flag: '🇲🇽', minLength: 10, maxLength: 10 },
  { code: 'AR', name: 'Argentina',         dialCode: '+54',  flag: '🇦🇷', minLength: 10, maxLength: 10 },
  { code: 'CO', name: 'Colombia',          dialCode: '+57',  flag: '🇨🇴', minLength: 10, maxLength: 10 },
  { code: 'CL', name: 'Chile',             dialCode: '+56',  flag: '🇨🇱', minLength: 9,  maxLength: 9  },
  { code: 'PE', name: 'Peru',              dialCode: '+51',  flag: '🇵🇪', minLength: 9,  maxLength: 9  },
  { code: 'VE', name: 'Venezuela',         dialCode: '+58',  flag: '🇻🇪', minLength: 10, maxLength: 10 },
  { code: 'EC', name: 'Ecuador',           dialCode: '+593', flag: '🇪🇨', minLength: 9,  maxLength: 9  },
  { code: 'NZ', name: 'New Zealand',       dialCode: '+64',  flag: '🇳🇿', minLength: 8,  maxLength: 9  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Lookup helpers
// ─────────────────────────────────────────────────────────────────────────────

/** Find a country by its ISO alpha-2 code (case-insensitive). */
export const getCountryByCode = (code: string): Country | undefined =>
  COUNTRIES.find((c) => c.code.toUpperCase() === code.toUpperCase());

/** Default country (India). */
export const DEFAULT_COUNTRY: Country = COUNTRIES[0];

// ─────────────────────────────────────────────────────────────────────────────
// Validation helper
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Validates a local phone number (digits only) against the country's rules.
 * Returns an error string, or undefined if valid.
 */
export const validatePhoneNumber = (
  number: string,
  country: Country
): string | undefined => {
  const digits = number.replace(/\D/g, '');
  if (!digits) return 'Mobile number is required.';
  if (digits.length < country.minLength)
    return `Enter at least ${country.minLength} digits for ${country.name}.`;
  if (digits.length > country.maxLength)
    return `Max ${country.maxLength} digits allowed for ${country.name}.`;
  return undefined;
};
