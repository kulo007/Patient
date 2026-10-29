import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '@/components/common/Card';
import { HealthVital } from '../mocks/vault.mock';
import { colors, typography, spacing, radius } from '@/theme';

export interface VitalCardProps {
  vital: HealthVital;
}

export const VitalCard: React.FC<VitalCardProps> = ({ vital }) => {
  const getStatusColor = () => {
    switch (vital.status) {
      case 'ELEVATED':
      case 'ATTENTION':
        return colors.warning;
      case 'NORMAL':
      default:
        return colors.success;
    }
  };

  return (
    <Card style={styles.card} variant="outlined">
      <View style={styles.topRow}>
        <View style={styles.iconCircle}>
          <Ionicons name={vital.iconName as any} size={18} color={colors.primary} />
        </View>
        <View style={[styles.statusDot, { backgroundColor: getStatusColor() }]} />
      </View>
      <Text style={styles.vitalName}>{vital.name}</Text>
      <View style={styles.valueRow}>
        <Text style={styles.valueText}>{vital.value}</Text>
        <Text style={styles.unitText}>{vital.unit}</Text>
      </View>
      <Text style={styles.timeText}>{vital.lastUpdated}</Text>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    width: 140,
    padding: spacing.md,
    marginRight: spacing.sm,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  iconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  vitalName: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginVertical: 2,
  },
  valueText: {
    ...typography.h3,
    color: colors.text,
    fontWeight: '700',
  },
  unitText: {
    ...typography.caption,
    color: colors.textMuted,
    marginLeft: 4,
  },
  timeText: {
    ...typography.caption,
    fontSize: 9,
    color: colors.textMuted,
  },
});
