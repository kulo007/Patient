import {
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MinLength,
  MaxLength,
  Equals,
  IsEmail,
} from 'class-validator';

export enum AbhaOtpMethod {
  AADHAAR = 'AADHAAR',
  MOBILE = 'MOBILE',
}

export class LinkOtpDto {
  @IsNotEmpty({ message: 'ABHA Number or ABHA Address is required' })
  @IsString()
  identifier!: string;

  @IsEnum(AbhaOtpMethod, {
    message: 'OTP method must be either AADHAAR or MOBILE',
  })
  method!: AbhaOtpMethod;
}

export class LinkVerifyDto {
  @IsNotEmpty({ message: 'Transaction ID is required' })
  @IsString()
  txnId!: string;

  @IsNotEmpty({ message: '6-digit OTP is required' })
  @Matches(/^\d{6}$/, { message: 'OTP must be exactly 6 numeric digits' })
  otp!: string;

  @Equals(true, { message: 'Consent is required to link ABHA profile' })
  @IsBoolean()
  consent!: boolean;
}

export class CreateAadhaarOtpDto {
  @IsNotEmpty({ message: 'Aadhaar number is required' })
  @IsString()
  @Matches(/^(\d{4}[-\s]?\d{4}[-\s]?\d{4}|\d{12})$/, {
    message: 'Aadhaar number must be a valid 12-digit number',
  })
  aadhaar!: string;

  @Equals(true, { message: 'Consent is required for Aadhaar authentication' })
  @IsBoolean()
  consent!: boolean;
}

export class CreateVerifyOtpDto {
  @IsNotEmpty({ message: 'Transaction ID is required' })
  @IsString()
  txnId!: string;

  @IsNotEmpty({ message: '6-digit OTP is required' })
  @Matches(/^\d{6}$/, { message: 'OTP must be exactly 6 numeric digits' })
  otp!: string;

  @IsOptional()
  @IsString()
  @Matches(/^[6-9]\d{9}$/, {
    message: 'Mobile number must be 10 digits starting with 6, 7, 8, or 9',
  })
  mobile?: string;
}

export class CreateMobileDto {
  @IsNotEmpty({ message: 'Transaction ID is required' })
  @IsString()
  txnId!: string;

  @IsNotEmpty({ message: 'Mobile number is required' })
  @Matches(/^[6-9]\d{9}$/, {
    message: 'Mobile number must be a valid 10-digit Indian mobile number',
  })
  mobile!: string;

  @IsOptional()
  @IsEmail({}, { message: 'Please provide a valid email address' })
  email?: string;
}

export class CreateAddressDto {
  @IsNotEmpty({ message: 'Transaction ID is required' })
  @IsString()
  txnId!: string;

  @IsNotEmpty({ message: 'ABHA Address is required' })
  @IsString()
  @Matches(/^(?![._])(?!.*[._]{2})[a-zA-Z0-9._]{3,18}(?<![._])(@abdm)?$/i, {
    message:
      'ABHA address must be 3-18 characters (letters, numbers, dot, underscore, cannot start/end with dot/underscore or have consecutive dots)',
  })
  abhaAddress!: string;
}

export interface AbhaAccountSummary {
  id: string;
  abhaNumber: string;
  abhaAddress: string;
  nameMasked: string | null;
  mobileMasked: string | null;
  gender: string | null;
  dob: string | null;
  status: 'LINKED' | 'UNLINKED';
  linkedVia: 'LINK' | 'CREATE';
  linkedAt: Date;
}
