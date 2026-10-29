import { SetMetadata } from '@nestjs/common';

export const PLATFORM_PERMISSIONS = 'platformPermissions';
export const PlatformPermissions = (...permissions: string[]) => SetMetadata(PLATFORM_PERMISSIONS, permissions);
