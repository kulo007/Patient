import {
  IsString,
  IsNumber,
  IsOptional,
  IsIn,
  MinLength,
  MaxLength,
  Min,
  Max,
  IsInt,
  IsNotEmpty,
} from 'class-validator';

export class BookWalkInDto {
  @IsString()
  @MinLength(3, { message: 'Patient name must be at least 3 characters long' })
  @MaxLength(100)
  pt!: string;

  @IsNotEmpty()
  doc!: string | number;

  @IsString()
  @IsNotEmpty()
  time!: string;

  @IsOptional()
  @IsIn(['In-person', 'Video'])
  mode?: 'In-person' | 'Video' = 'In-person';
}

export class CheckInAppointmentDto {
  @IsNotEmpty()
  id!: string | number;
}

export class SetAppointmentStatusDto {
  @IsNotEmpty()
  id!: string | number;

  @IsIn(['Scheduled', 'Checked-in', 'In progress', 'Completed', 'Cancelled'])
  status!: 'Scheduled' | 'Checked-in' | 'In progress' | 'Completed' | 'Cancelled';

  @IsOptional()
  @IsString()
  reason?: string;
}

export class CallNextTokenDto {
  @IsNotEmpty()
  docId!: string | number;

  @IsOptional()
  @IsIn(['COMPLETED', 'SKIPPED'])
  finishState?: 'COMPLETED' | 'SKIPPED' = 'COMPLETED';
}

export class BroadcastDelayDto {
  @IsInt()
  @Min(5, { message: 'Delay notice minimum is 5 minutes' })
  @Max(120, { message: 'Delay notice maximum is 120 minutes' })
  min!: number;

  @IsString()
  @MinLength(3, { message: 'Reason must be at least 3 characters' })
  msg!: string;
}

export class AddDoctorDto {
  @IsString()
  @MinLength(3, { message: 'Doctor name must be at least 3 characters' })
  name!: string;

  @IsString()
  @MinLength(2)
  spec!: string;

  @IsString()
  @MinLength(1)
  room!: string;

  @IsNumber()
  @Min(0)
  fee!: number;

  @IsString()
  days!: string;

  @IsInt()
  @IsIn([10, 15, 20, 30, 45, 60])
  slot!: number;
}

export class UpdateDoctorDto {
  @IsOptional()
  @IsString()
  @MinLength(3)
  name?: string;

  @IsOptional()
  @IsString()
  spec?: string;

  @IsOptional()
  @IsString()
  room?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  fee?: number;

  @IsOptional()
  @IsString()
  days?: string;

  @IsOptional()
  @IsInt()
  slot?: number;

  @IsOptional()
  @IsIn(['Active', 'Suspended', 'Archived'])
  status?: 'Active' | 'Suspended' | 'Archived';
}

export class UpdateBedDto {
  @IsInt()
  @Min(0)
  index!: number;

  @IsInt()
  delta!: number;
}

export class UpdateBloodDto {
  @IsIn(['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'])
  group!: string;

  @IsInt()
  delta!: number;
}

export class AdvanceSOSDto {
  @IsString()
  @IsNotEmpty()
  id!: string;
}

export class RegisterPatientDto {
  @IsString()
  @MinLength(2)
  name!: string;

  @IsString()
  @MinLength(8)
  phone!: string;

  @IsIn(['MALE', 'FEMALE', 'OTHER'])
  gender!: string;

  @IsOptional()
  @IsString()
  bloodGroup?: string;

  @IsOptional()
  @IsString()
  abhaId?: string;

  @IsOptional()
  @IsString()
  dob?: string;

  @IsOptional()
  @IsString()
  email?: string;

  @IsOptional()
  @IsString()
  status?: string;
}

export class OperationsActionDto {
  @IsString()
  @IsNotEmpty()
  action!: string;

  @IsOptional()
  id?: string | number;

  @IsOptional()
  pt?: string;

  @IsOptional()
  doc?: string | number;

  @IsOptional()
  docId?: string | number;

  @IsOptional()
  time?: string;

  @IsOptional()
  mode?: 'In-person' | 'Video';

  @IsOptional()
  status?: string;

  @IsOptional()
  reason?: string;

  @IsOptional()
  finishState?: 'COMPLETED' | 'SKIPPED';

  @IsOptional()
  min?: number;

  @IsOptional()
  msg?: string;

  @IsOptional()
  name?: string;

  @IsOptional()
  spec?: string;

  @IsOptional()
  room?: string;

  @IsOptional()
  fee?: number;

  @IsOptional()
  days?: string;

  @IsOptional()
  slot?: number;

  @IsOptional()
  index?: number;

  @IsOptional()
  delta?: number;

  @IsOptional()
  group?: string;

  @IsOptional()
  phone?: string;

  @IsOptional()
  gender?: string;

  @IsOptional()
  bloodGroup?: string;

  @IsOptional()
  abhaId?: string;

  @IsOptional()
  dob?: string;

  @IsOptional()
  email?: string;
}
