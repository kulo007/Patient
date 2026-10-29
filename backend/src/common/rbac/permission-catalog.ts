/**
 * Comprehensive Permission Catalog & Role Definitions
 * 
 * Defines standard resource:action permissions across all modules:
 * - hospitals:read, hospitals:create, hospitals:update, hospitals:deactivate
 * - patients:read, patients:create, patients:update, patients:export
 * - doctors:read, doctors:create, doctors:update
 * - appointments:read, appointments:create, appointments:update, appointments:cancel
 * - content:read, content:create, content:update, content:publish, content:archive
 * - notifications:read, notifications:create, notifications:send
 * - reports:read, reports:export
 * - users:read, users:create, users:update, users:deactivate
 * - roles:read, roles:create, roles:update, roles:assign
 * - audit_logs:read
 */

export type RoleScope = 'PLATFORM' | 'HOSPITAL';

export interface PermissionDefinition {
  key: string;
  scope: RoleScope;
  resource: string;
  action: string;
  description: string;
  aliases?: string[];
}

export const PERMISSION_CATALOG: PermissionDefinition[] = [
  // ─── Hospitals ─────────────────────────────────────────────────────────────
  {
    key: 'hospitals:read',
    scope: 'HOSPITAL',
    resource: 'hospitals',
    action: 'read',
    description: 'View hospital profile, facility details, and departments',
    aliases: ['hospital.read'],
  },
  {
    key: 'hospitals:create',
    scope: 'PLATFORM',
    resource: 'hospitals',
    action: 'create',
    description: 'Create and provision new hospital tenant',
  },
  {
    key: 'hospitals:update',
    scope: 'HOSPITAL',
    resource: 'hospitals',
    action: 'update',
    description: 'Update hospital profile, settings, and contact information',
    aliases: ['hospital.update'],
  },
  {
    key: 'hospitals:deactivate',
    scope: 'PLATFORM',
    resource: 'hospitals',
    action: 'deactivate',
    description: 'Suspend or deactivate hospital tenant access',
  },

  // ─── Patients ──────────────────────────────────────────────────────────────
  {
    key: 'patients:read',
    scope: 'HOSPITAL',
    resource: 'patients',
    action: 'read',
    description: 'View patient directory, profiles, and hospital memberships',
  },
  {
    key: 'patients:create',
    scope: 'HOSPITAL',
    resource: 'patients',
    action: 'create',
    description: 'Register patient and create hospital membership',
  },
  {
    key: 'patients:update',
    scope: 'HOSPITAL',
    resource: 'patients',
    action: 'update',
    description: 'Update patient hospital records and review membership status',
    aliases: ['patient_membership.review'],
  },
  {
    key: 'patients:export',
    scope: 'HOSPITAL',
    resource: 'patients',
    action: 'export',
    description: 'Export patient rosters and demographics reports',
  },

  // ─── Doctors ───────────────────────────────────────────────────────────────
  {
    key: 'doctors:read',
    scope: 'HOSPITAL',
    resource: 'doctors',
    action: 'read',
    description: 'View doctor directory, specialty assignments, and schedules',
    aliases: ['doctor.read', 'catalog.read', 'schedule.read'],
  },
  {
    key: 'doctors:create',
    scope: 'HOSPITAL',
    resource: 'doctors',
    action: 'create',
    description: 'Create doctor profiles and associate staff members',
    aliases: ['doctor.write', 'catalog.write'],
  },
  {
    key: 'doctors:update',
    scope: 'HOSPITAL',
    resource: 'doctors',
    action: 'update',
    description: 'Update doctor profiles, consultation modes, and scheduling',
    aliases: ['schedule.write'],
  },

  // ─── Appointments ──────────────────────────────────────────────────────────
  {
    key: 'appointments:read',
    scope: 'HOSPITAL',
    resource: 'appointments',
    action: 'read',
    description: 'View outpatient appointment schedules and live queue tokens',
  },
  {
    key: 'appointments:create',
    scope: 'HOSPITAL',
    resource: 'appointments',
    action: 'create',
    description: 'Book and schedule patient consultations and slots',
  },
  {
    key: 'appointments:update',
    scope: 'HOSPITAL',
    resource: 'appointments',
    action: 'update',
    description: 'Check in patients, update consultation notes, and adjust queue status',
  },
  {
    key: 'appointments:cancel',
    scope: 'HOSPITAL',
    resource: 'appointments',
    action: 'cancel',
    description: 'Cancel scheduled consultations and release reserved slots',
  },

  // ─── Content ───────────────────────────────────────────────────────────────
  {
    key: 'content:read',
    scope: 'HOSPITAL',
    resource: 'content',
    action: 'read',
    description: 'Read hospital articles, announcements, and health bulletins',
  },
  {
    key: 'content:create',
    scope: 'HOSPITAL',
    resource: 'content',
    action: 'create',
    description: 'Draft new health content and public hospital announcements',
  },
  {
    key: 'content:update',
    scope: 'HOSPITAL',
    resource: 'content',
    action: 'update',
    description: 'Edit draft articles and revise localized content payloads',
  },
  {
    key: 'content:publish',
    scope: 'HOSPITAL',
    resource: 'content',
    action: 'publish',
    description: 'Publish health articles to patient portal and mobile feeds',
  },
  {
    key: 'content:archive',
    scope: 'HOSPITAL',
    resource: 'content',
    action: 'archive',
    description: 'Archive expired promotions and retract published bulletins',
  },

  // ─── Notifications ─────────────────────────────────────────────────────────
  {
    key: 'notifications:read',
    scope: 'HOSPITAL',
    resource: 'notifications',
    action: 'read',
    description: 'View queued, dispatched, and read notification logs',
  },
  {
    key: 'notifications:create',
    scope: 'HOSPITAL',
    resource: 'notifications',
    action: 'create',
    description: 'Compose broadcast alerts and patient appointment reminders',
  },
  {
    key: 'notifications:send',
    scope: 'HOSPITAL',
    resource: 'notifications',
    action: 'send',
    description: 'Trigger immediate push/SMS notification dispatch',
  },

  // ─── Reports ───────────────────────────────────────────────────────────────
  {
    key: 'reports:read',
    scope: 'HOSPITAL',
    resource: 'reports',
    action: 'read',
    description: 'Access hospital OPD throughput and patient volume metrics',
  },
  {
    key: 'reports:export',
    scope: 'HOSPITAL',
    resource: 'reports',
    action: 'export',
    description: 'Export hospital clinical and administrative analytics to CSV/PDF',
  },

  // ─── Users (Platform & Staff) ──────────────────────────────────────────────
  {
    key: 'users:read',
    scope: 'PLATFORM',
    resource: 'users',
    action: 'read',
    description: 'Search and inspect platform user accounts and verified credentials',
  },
  {
    key: 'users:create',
    scope: 'PLATFORM',
    resource: 'users',
    action: 'create',
    description: 'Provision platform administrative and support accounts',
  },
  {
    key: 'users:update',
    scope: 'PLATFORM',
    resource: 'users',
    action: 'update',
    description: 'Update user account metadata and verification state',
  },
  {
    key: 'users:deactivate',
    scope: 'PLATFORM',
    resource: 'users',
    action: 'deactivate',
    description: 'Suspend platform user login access across all portals',
  },

  // ─── Roles & Permissions ───────────────────────────────────────────────────
  {
    key: 'roles:read',
    scope: 'HOSPITAL',
    resource: 'roles',
    action: 'read',
    description: 'Review role definitions, permission grants, and staff assignments',
  },
  {
    key: 'roles:create',
    scope: 'HOSPITAL',
    resource: 'roles',
    action: 'create',
    description: 'Define new custom scoped hospital roles',
  },
  {
    key: 'roles:update',
    scope: 'HOSPITAL',
    resource: 'roles',
    action: 'update',
    description: 'Modify role permission grants without privilege escalation',
  },
  {
    key: 'roles:assign',
    scope: 'HOSPITAL',
    resource: 'roles',
    action: 'assign',
    description: 'Assign or revoke roles for hospital staff memberships',
  },

  // ─── Audit Logs ────────────────────────────────────────────────────────────
  {
    key: 'audit_logs:read',
    scope: 'HOSPITAL',
    resource: 'audit_logs',
    action: 'read',
    description: 'Inspect hospital immutable audit trail of clinical and security actions',
  },

  // ─── Platform-Scoped Roles & Audit ─────────────────────────────────────────
  {
    key: 'platform:roles:read',
    scope: 'PLATFORM',
    resource: 'roles',
    action: 'read',
    description: 'Inspect platform and global tenant role definitions',
  },
  {
    key: 'platform:roles:update',
    scope: 'PLATFORM',
    resource: 'roles',
    action: 'update',
    description: 'Configure hospital admin default role template permissions',
  },
  {
    key: 'platform:audit_logs:read',
    scope: 'PLATFORM',
    resource: 'audit_logs',
    action: 'read',
    description: 'Review platform-wide system audit logs across all tenants',
  },
  {
    key: 'platform:reports:read',
    scope: 'PLATFORM',
    resource: 'reports',
    action: 'read',
    description: 'View cross-hospital platform health, usage, and financial KPIs',
  },
];

/**
 * Maps legacy dot-delimited permission keys to standard resource:action keys and vice-versa
 */
export const PERMISSION_ALIASES: Record<string, string[]> = {
  'hospital.read': ['hospitals:read'],
  'hospitals:read': ['hospital.read'],
  'hospital.update': ['hospitals:update'],
  'hospitals:update': ['hospital.update'],
  'patient_membership.review': ['patients:update'],
  'patients:update': ['patient_membership.review'],
  'catalog.read': ['doctors:read', 'hospitals:read'],
  'catalog.write': ['doctors:create', 'doctors:update', 'hospitals:update'],
  'doctor.read': ['doctors:read'],
  'doctors:read': ['doctor.read', 'catalog.read'],
  'doctor.write': ['doctors:create', 'doctors:update'],
  'doctors:create': ['doctor.write', 'catalog.write'],
  'doctors:update': ['doctor.write', 'catalog.write', 'schedule.write'],
  'schedule.read': ['doctors:read'],
  'schedule.write': ['doctors:update'],
};

/**
 * Returns all equivalent aliases for a permission key.
 */
export function expandPermissionKeys(keys: string[]): Set<string> {
  const result = new Set<string>();
  for (const k of keys) {
    result.add(k);
    const aliases = PERMISSION_ALIASES[k];
    if (aliases) {
      for (const a of aliases) result.add(a);
    }
  }
  return result;
}

/**
 * Role templates and their default permission sets
 */
export const DEFAULT_HOSPITAL_ADMIN_PERMISSIONS: string[] = [
  'hospitals:read',
  'hospitals:update',
  'patients:read',
  'patients:create',
  'patients:update',
  'patients:export',
  'doctors:read',
  'doctors:create',
  'doctors:update',
  'appointments:read',
  'appointments:create',
  'appointments:update',
  'appointments:cancel',
  'content:read',
  'content:create',
  'content:update',
  'content:publish',
  'content:archive',
  'notifications:read',
  'notifications:create',
  'notifications:send',
  'reports:read',
  'reports:export',
  'roles:read',
  'roles:create',
  'roles:update',
  'roles:assign',
  'audit_logs:read',
  // Backward compatibility legacy keys
  'hospital.read',
  'hospital.update',
  'patient_membership.review',
  'catalog.read',
  'catalog.write',
  'doctor.read',
  'doctor.write',
  'schedule.read',
  'schedule.write',
];

export const DEFAULT_HOSPITAL_STAFF_PERMISSIONS: string[] = [
  'hospitals:read',
  'patients:read',
  'patients:create',
  'patients:update',
  'doctors:read',
  'appointments:read',
  'appointments:create',
  'appointments:update',
  'appointments:cancel',
  'content:read',
  'notifications:read',
  'catalog.read',
  'hospital.read',
];

export const DEFAULT_DOCTOR_PERMISSIONS: string[] = [
  'hospitals:read',
  'doctors:read',
  'appointments:read',
  'appointments:update',
  'patients:read',
  'content:read',
  'catalog.read',
  'hospital.read',
];

export const DEFAULT_PLATFORM_SUPER_ADMIN_PERMISSIONS: string[] = [
  'hospitals:create',
  'hospitals:deactivate',
  'users:read',
  'users:create',
  'users:update',
  'users:deactivate',
  'platform:roles:read',
  'platform:roles:update',
  'platform:audit_logs:read',
  'platform:reports:read',
  'reports:read',
  'reports:export',
];
