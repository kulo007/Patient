import { IsOptional, IsString, MaxLength, Matches } from 'class-validator';
import { CatalogQueryDto } from '../../catalog/dto/catalog.dto.js';

export class DoctorQueryDto extends CatalogQueryDto {
  @IsOptional() @IsString() @MaxLength(100) specialty?: string;
}

export class DoctorSlotsQueryDto {
  @Matches(/^\d{4}-\d{2}-\d{2}$/) date!: string;
}
