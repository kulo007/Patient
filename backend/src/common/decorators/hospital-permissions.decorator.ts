import { SetMetadata } from '@nestjs/common';

export const HOSPITAL_PERMISSIONS = 'hospitalPermissions';
export const HospitalPermissions = (...permissions: string[]) => SetMetadata(HOSPITAL_PERMISSIONS, permissions);
