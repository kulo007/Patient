import { Type } from 'class-transformer';
import { IsIn, IsInt, IsNotEmpty, IsOptional, IsString, Matches, Max, MaxLength, Min } from 'class-validator';

export class UpsertNamedCatalogDto {
  @IsString() @IsNotEmpty() @MaxLength(120) name!: string;
  @IsOptional() @IsString() @MaxLength(40) code?: string;
}

export class CreateServiceDto {
  @IsString() @IsNotEmpty() @MaxLength(120) name!: string;
  @IsString() @IsNotEmpty() @MaxLength(40) code!: string;
  @IsOptional() @IsString() @MaxLength(2000) description?: string;
  @IsOptional() @IsString() @MaxLength(191) departmentId?: string;
  @IsOptional() @IsString() @MaxLength(191) doctorId?: string;
  @IsIn(['IN_PERSON', 'VIDEO']) mode!: string;
  @Type(() => Number) @IsInt() @Min(5) @Max(1440) durationMinutes!: number;
  @Type(() => Number) @IsInt() @Min(0) feeMinor!: number;
  @IsOptional() @IsString() @MaxLength(3) currency = 'INR';
}

export class CreateSlotDto {
  @Matches(/^\d{4}-\d{2}-\d{2}$/) date!: string;
  @IsString() @Matches(/^(?:[01]\d|2[0-3]):[0-5]\d$/) time!: string;
  @IsIn(['MORNING', 'AFTERNOON', 'EVENING']) period!: string;
}

export class CatalogQueryDto {
  @IsOptional() @IsString() @MaxLength(100) search = '';
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) page = 1;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(100) limit = 20;
  @IsOptional() @IsIn(['asc', 'desc']) sortOrder: 'asc' | 'desc' = 'asc';
}

export class SpecialtyQueryDto {
  @IsOptional() @IsString() @MaxLength(100) search = '';
  @IsOptional() @IsIn(['ACTIVE', 'INACTIVE', 'ARCHIVED', 'ALL']) status: 'ACTIVE' | 'INACTIVE' | 'ARCHIVED' | 'ALL' = 'ALL';
  @IsOptional() @IsIn(['true', 'false']) includeArchived = 'false';
  @IsOptional() @IsIn(['name', 'createdAt', 'updatedAt']) sortBy: 'name' | 'createdAt' | 'updatedAt' = 'name';
  @IsOptional() @IsIn(['asc', 'desc']) sortOrder: 'asc' | 'desc' = 'asc';
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) page = 1;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(100) limit = 20;
}

export class UpdateSpecialtyDto {
  @IsOptional() @IsString() @IsNotEmpty() @MaxLength(120) name?: string;
  @IsOptional() @IsString() @MaxLength(40) code?: string | null;
}

export class SpecialtyStatusDto {
  @IsIn(['ACTIVE', 'INACTIVE']) status!: 'ACTIVE' | 'INACTIVE';
}
