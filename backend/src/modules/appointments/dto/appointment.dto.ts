import { IsString, IsNotEmpty, IsEnum, IsNumber, Min, IsOptional, Matches, Max, MaxLength, IsIn, IsInt } from 'class-validator';
import { Type } from 'class-transformer';

enum BookingMode {
  IN_PERSON = 'IN_PERSON',
  VIDEO = 'VIDEO',
}

export class CreateAppointmentDto {
  @IsString() @IsNotEmpty() @MaxLength(191)
  doctorId!: string;

  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  date!: string;

  @IsString() @IsNotEmpty() @MaxLength(191)
  slotId!: string;

  @IsString() @IsNotEmpty() @MaxLength(40)
  slotTime!: string;

  @IsString() @IsNotEmpty() @MaxLength(191)
  patientId!: string;

  @IsEnum(BookingMode)
  mode!: BookingMode;

  // Accepted for older clients, but server price is always sourced from the service catalog.
  @IsOptional()
  @IsNumber()
  @Min(0)
  consultationFee?: number;
}

export class AppointmentListQueryDto {
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) page = 1;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(100) limit = 20;
  @IsOptional() @IsIn(['asc', 'desc']) sortOrder: 'asc' | 'desc' = 'desc';
}
