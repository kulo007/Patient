export type RelationshipType = 'SELF' | 'SPOUSE' | 'CHILD' | 'PARENT' | 'SIBLING' | 'OTHER';

export type AccessPermission = 'FULL_ACCESS' | 'BOOKING_ONLY' | 'RECORDS_ONLY' | 'READ_ONLY';

export interface FamilyMember {
  id: string;
  fullName: string;
  relationship: RelationshipType;
  age: number;
  gender: string;
  bloodGroup?: string;
  medicalId: string;
  abhaId?: string;
  abhaLinked: boolean;
  permissionLevel: AccessPermission;
  isPrimaryAccount: boolean;
  avatarUrl?: string | null;
}

export const mockFamilyMembers: FamilyMember[] = [
  {
    id: 'fam_self',
    fullName: 'Alex Johnson',
    relationship: 'SELF',
    age: 29,
    gender: 'Male',
    bloodGroup: 'O+',
    medicalId: 'PID-8849-2026',
    abhaId: '91-1234-5678-9012',
    abhaLinked: true,
    permissionLevel: 'FULL_ACCESS',
    isPrimaryAccount: true,
    avatarUrl: null,
  },
  {
    id: 'fam_101',
    fullName: 'Emma Johnson',
    relationship: 'CHILD',
    age: 8,
    gender: 'Female',
    bloodGroup: 'A+',
    medicalId: 'PID-9912-2026',
    abhaId: '91-9988-7766-5544',
    abhaLinked: true,
    permissionLevel: 'FULL_ACCESS',
    isPrimaryAccount: false,
    avatarUrl: null,
  },
  {
    id: 'fam_102',
    fullName: 'Robert Johnson',
    relationship: 'PARENT',
    age: 62,
    gender: 'Male',
    bloodGroup: 'B+',
    medicalId: 'PID-3341-2026',
    abhaId: undefined,
    abhaLinked: false,
    permissionLevel: 'BOOKING_ONLY',
    isPrimaryAccount: false,
    avatarUrl: null,
  },
];
