import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card, StatusBadge } from '@/components/common';
import { QuickServiceItem } from '../mocks/dashboard.mock';
import { colors, typography, spacing, radius } from '@/theme';

export interface QuickServiceCardProps {
  item: QuickServiceItem;
  onPress: () => void;
}

export const QuickServiceCard: React.FC<QuickServiceCardProps> = ({
  item,
  onPress,
}) => {
  return (
    <Card style={styles.card} onPress={onPress} variant="outlined">
      <View style={styles.topRow}>
        <View style={styles.iconBadge}>
          <Ionicons name={item.iconName as any} size={22} color={colors.primary} />
        </View>
        {item.badge ? (
          <StatusBadge
            label={item.badge}
            variant={item.badge === 'Active' ? 'success' : 'info'}
          />
        ) : null}
      </View>
      <Text style={styles.title}>{item.title}</Text>
      <Text style={styles.subtitle}>{item.subtitle}</Text>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    width: '47%',
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  iconBadge: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    ...typography.h4,
    color: colors.text,
  },
  subtitle: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.xxs,
  },
});
