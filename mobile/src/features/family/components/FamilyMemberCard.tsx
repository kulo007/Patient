import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Card, Avatar, StatusBadge } from '@/components/common';
import { FamilyMember } from '../mocks/family.mock';
import { colors, typography, spacing, radius } from '@/theme';

export interface FamilyMemberCardProps {
  member: FamilyMember;
  onManageAccess: () => void;
}

export const FamilyMemberCard: React.FC<FamilyMemberCardProps> = ({
  member,
  onManageAccess,
}) => {
  const getPermissionLabel = () => {
    switch (member.permissionLevel) {
      case 'FULL_ACCESS':
        return 'Full Access';
      case 'BOOKING_ONLY':
        return 'Booking Only';
      case 'RECORDS_ONLY':
        return 'Records Only';
      case 'READ_ONLY':
      default:
        return 'Read Only';
    }
  };

  return (
    <Card style={styles.card} variant="elevated">
      <View style={styles.topRow}>
        <Avatar name={member.fullName} source={member.avatarUrl} size={52} />
        <View style={styles.infoGroup}>
          <View style={styles.nameRow}>
            <Text style={styles.name}>{member.fullName}</Text>
            {member.isPrimaryAccount ? (
              <StatusBadge label="PRIMARY" variant="success" />
            ) : (
              <StatusBadge label={member.relationship} variant="neutral" />
            )}
          </View>
          <Text style={styles.details}>
            {member.gender} • Age {member.age} • Blood Group: {member.bloodGroup || 'N/A'}
          </Text>
          <Text style={styles.medicalId}>Medical ID: {member.medicalId}</Text>
        </View>
      </View>

      <View style={styles.footerRow}>
        <View style={styles.permGroup}>
          <Text style={styles.permLabel}>Permission Level:</Text>
          <Text style={styles.permValue}>{getPermissionLabel()}</Text>
        </View>

        {!member.isPrimaryAccount ? (
          <TouchableOpacity onPress={onManageAccess} style={styles.manageBtn}>
            <Text style={styles.manageText}>Manage Access</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoGroup: {
    marginLeft: spacing.md,
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  name: {
    ...typography.h4,
    color: colors.text,
  },
  details: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  medicalId: {
    ...typography.caption,
    fontSize: 10,
    color: colors.primary,
    fontWeight: '600',
    marginTop: 2,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.md,
    paddingTop: spacing.xs,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  permGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  permLabel: {
    ...typography.caption,
    color: colors.textMuted,
  },
  permValue: {
    ...typography.caption,
    fontWeight: '700',
    color: colors.text,
  },
  manageBtn: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    borderRadius: radius.sm,
  },
  manageText: {
    ...typography.caption,
    fontWeight: '700',
    color: colors.primary,
  },
});
