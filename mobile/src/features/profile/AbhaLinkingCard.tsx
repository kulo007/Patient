import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppInput, StatusBadge, Card } from '@/components/common';
import { colors, typography, spacing } from '@/theme';

export interface AbhaLinkingCardProps {
  value: string;
  onChangeText: (text: string) => void;
  isLinked?: boolean;
}

export const AbhaLinkingCard: React.FC<AbhaLinkingCardProps> = ({
  value,
  onChangeText,
  isLinked = false,
}) => {
  return (
    <Card style={styles.card} variant="outlined">
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <Ionicons name="card-outline" size={20} color={colors.primary} />
          <Text style={styles.title}>ABHA Health Identity</Text>
        </View>
        <StatusBadge
          label={isLinked ? 'LINKED' : 'UNLINKED'}
          variant={isLinked ? 'success' : 'warning'}
        />
      </View>
      <Text style={styles.description}>
        Link your National Health ID (ABHA) for seamless digital health record sync across clinics.
      </Text>
      <AppInput
        placeholder="enter your abha number"
        value={value}
        onChangeText={onChangeText}
        containerStyle={styles.inputContainer}
      />
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    padding: spacing.md,
    marginTop: spacing.sm,
    marginBottom: spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  titleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  title: {
    ...typography.h4,
    color: colors.text,
  },
  description: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  inputContainer: {
    marginBottom: 0,
  },
});
