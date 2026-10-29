import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Card } from './Card';
import { colors, typography, spacing } from '../../theme';

export interface FeatureCardProps {
  title: string;
  subtitle: string;
  icon: React.ComponentProps<typeof Feather>['name'];
}

export const FeatureCard: React.FC<FeatureCardProps> = ({ title, subtitle, icon }) => {
  return (
    <Card variant="outlined" style={styles.card} padding="md">
      <View style={styles.iconContainer}>
        <Feather name={icon} size={20} color={colors.primary} />
      </View>
      <View style={styles.textContainer}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
    borderRadius: 16,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#E8F5E9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    ...typography.bodyMedium,
    color: colors.text,
    marginBottom: 4,
    fontWeight: '600',
  },
  subtitle: {
    ...typography.caption,
    color: colors.textSecondary,
  },
});
