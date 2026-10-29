import { Type } from 'class-transformer';
import { ArrayMaxSize, ArrayUnique, IsArray, IsBoolean, IsDateString, IsEmail, IsIn, IsInt, IsNotEmpty, IsNumber, IsOptional, IsString, Matches, Max, MaxLength, Min } from 'class-validator';

export class CreateHospitalDto {
  @IsString() @IsNotEmpty() @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/) @MaxLength(100) slug!: string;
  @IsString() @IsNotEmpty() @MaxLength(160) name!: string;
  @IsString() @IsNotEmpty() @MaxLength(500) address!: string;
  @Type(() => Number) @IsNumber() @Min(-90) @Max(90) latitude!: number;
  @Type(() => Number) @IsNumber() @Min(-180) @Max(180) longitude!: number;
  @IsString() @IsNotEmpty() @MaxLength(32) contactPhone!: string;
}

export class AssignHospitalAdminDto {
  @IsString() @Matches(/^\+?[1-9]\d{1,14}$/) phoneNumber!: string;
}

export class InviteHospitalAdminDto {
  @IsString() @Matches(/^\+?[1-9]\d{7,14}$/) phoneNumber!: string;
  @IsString() @IsNotEmpty() @MaxLength(120) fullName!: string;
}

export class AcceptStaffInvitationDto {
  @IsString() @Matches(/^[A-Za-z0-9_-]{50,100}$/) token!: string;
}

export class UpdateHospitalProfileDto {
  @IsOptional() @IsString() @IsNotEmpty() @MaxLength(160) name?: string;
  @IsOptional() @IsString() @IsNotEmpty() @MaxLength(500) address?: string;
  @IsOptional() @IsString() @Matches(/^\+?[1-9]\d{7,14}$/) @MaxLength(16) contactPhone?: string;
}

export class UpdatePlatformHospitalDto extends UpdateHospitalProfileDto {
  @IsOptional() @IsString() @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/) @MaxLength(100) slug?: string;
  @IsOptional() @Type(() => Number) @IsNumber() @Min(-90) @Max(90) latitude?: number;
  @IsOptional() @Type(() => Number) @IsNumber() @Min(-180) @Max(180) longitude?: number;
  @IsOptional() @Type(() => Boolean) @IsBoolean() isAvailable24x7?: boolean;
}

export class UpdateHospitalStatusDto {
  @IsString() @IsIn(['ACTIVE', 'SUSPENDED']) status!: 'ACTIVE' | 'SUSPENDED';
}

export class PlatformHospitalQueryDto {
  @IsOptional() @IsString() @MaxLength(120) search?: string;
  @IsOptional() @IsString() @IsIn(['ACTIVE', 'SUSPENDED']) status?: string;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) page = 1;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(100) limit = 20;
  @IsOptional() @IsString() @IsIn(['asc', 'desc']) sortOrder: 'asc' | 'desc' = 'desc';
}

export class PlatformAdminAccountQueryDto {
  @IsOptional() @IsString() @MaxLength(120) search?: string;
  @IsOptional() @IsString() @IsIn(['ACTIVE', 'INVITED', 'SUSPENDED', 'REVOKED']) status?: string;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) page = 1;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(100) limit = 20;
}

export class PlatformUserQueryDto {
  @IsOptional() @IsString() @MaxLength(120) search?: string;
  @IsOptional() @IsString() @IsIn(['ACTIVE', 'DISABLED']) status?: string;
  @IsOptional() @IsString() @IsIn(['ALL', 'PATIENT', 'STAFF', 'PLATFORM']) accountType: string = 'ALL';
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) page = 1;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(100) limit = 20;
}

export class UpdatePlatformUserStatusDto {
  @IsString() @IsIn(['ACTIVE', 'DISABLED']) status!: 'ACTIVE' | 'DISABLED';
}

export class PlatformAuditQueryDto {
  @IsOptional() @IsString() @MaxLength(120) search?: string;
  @IsOptional() @IsString() @MaxLength(100) action?: string;
  @IsOptional() @IsString() @MaxLength(100) resourceType?: string;
  @IsOptional() @IsString() @IsIn(['SUCCESS', 'FAILURE']) outcome?: string;
  @IsOptional() @IsDateString() dateFrom?: string;
  @IsOptional() @IsDateString() dateTo?: string;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) page = 1;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(100) limit = 20;
}

export class UpdatePlatformSettingsDto {
  @IsOptional() @IsString() @IsNotEmpty() @MaxLength(120) platformName?: string;
  @IsOptional() @IsEmail() @MaxLength(191) supportEmail?: string | null;
  @IsOptional() @IsString() @Matches(/^[A-Z]{3}$/) defaultCurrency?: string;
  @IsOptional() @Type(() => Boolean) @IsBoolean() patientRegistrationEnabled?: boolean;
}

export class PlatformRoleQueryDto {
  @IsOptional() @IsString() @MaxLength(120) search?: string;
  @IsOptional() @IsString() @IsIn(['PLATFORM', 'HOSPITAL']) scope?: string;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) page = 1;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(100) limit = 20;
}

export class UpdateHospitalRolePermissionsDto {
  @IsArray() @ArrayUnique() @ArrayMaxSize(100) @IsString({ each: true })
  @Matches(/^[a-z][a-z0-9._:-]{1,99}$/, { each: true }) permissionKeys!: string[];
}

export class CreateHospitalRoleDto {
  @IsString() @IsNotEmpty() @MaxLength(50) @Matches(/^[A-Z][A-Z0-9_]{1,49}$/) key!: string;
  @IsString() @IsNotEmpty() @MaxLength(100) name!: string;
  @IsArray() @ArrayUnique() @ArrayMaxSize(100) @IsString({ each: true })
  @Matches(/^[a-z][a-z0-9._:-]{1,99}$/, { each: true }) permissionKeys!: string[];
}

export class UpdateHospitalRoleDto {
  @IsOptional() @IsString() @IsNotEmpty() @MaxLength(100) name?: string;
  @IsOptional() @IsArray() @ArrayUnique() @ArrayMaxSize(100) @IsString({ each: true })
  @Matches(/^[a-z][a-z0-9._:-]{1,99}$/, { each: true }) permissionKeys?: string[];
}

export class AssignRoleToMemberDto {
  @IsString() @IsNotEmpty() roleId!: string;
}

