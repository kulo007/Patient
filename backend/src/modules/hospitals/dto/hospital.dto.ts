import { IsString, IsNotEmpty, Matches } from 'class-validator';

export class RequestHospitalMembershipDto {
  @IsString()
  @IsNotEmpty()
  @Matches(/^[a-zA-Z0-9_-]{1,191}$/)
  hospitalId!: string;
}
