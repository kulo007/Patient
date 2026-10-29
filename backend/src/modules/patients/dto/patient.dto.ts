import { IsString, IsNotEmpty, IsOptional, IsIn, IsDateString, MaxLength } from 'class-validator';

export class UpdatePatientProfileDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  fullName!: string;

  @IsDateString()
  @IsOptional()
  dob?: string;

  @IsIn(['MALE', 'FEMALE', 'OTHER'])
  @IsOptional()
  gender?: string;

  @IsIn(['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'])
  @IsOptional()
  bloodGroup?: string;

  @IsString()
  @IsOptional()
  @MaxLength(32)
  abhaId?: string;

  @IsString()
  @IsOptional()
  @MaxLength(2048)
  avatarUrl?: string;
}
