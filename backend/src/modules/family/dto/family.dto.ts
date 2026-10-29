import { IsEnum, IsInt, IsOptional, IsString, Max, Min, MinLength } from 'class-validator';
import { AccessPermission, RelationshipType } from '@prisma/client';

export class AddFamilyMemberDto {
  @IsString() @MinLength(1) fullName!: string;
  @IsInt() @Min(0) @Max(130) age!: number;
  @IsString() @MinLength(1) gender!: string;
  @IsEnum(RelationshipType) relationship!: RelationshipType;
  @IsEnum(AccessPermission) permissionLevel!: AccessPermission;
  @IsOptional() @IsString() bloodGroup?: string;
  @IsOptional() @IsString() abhaId?: string;
}
