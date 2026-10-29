import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SpecialtyItem } from '../mocks/dashboard.mock';
import { colors, typography, spacing, radius } from '@/theme';

export interface SpecialtyChipProps {
  item: SpecialtyItem;
  onPress: () => void;
}

export const SpecialtyChip: React.FC<SpecialtyChipProps> = ({
  item,
  onPress,
}) => {
  return (
    <TouchableOpacity onPress={onPress} style={styles.chip} activeOpacity={0.7}>
      <View style={styles.iconBox}>
        <Ionicons name={item.iconName as any} size={18} color={colors.primary} />
      </View>
      <Text style={styles.name}>{item.name}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    marginRight: spacing.sm,
  },
  iconBox: {
    marginRight: spacing.xs,
  },
  name: {
    ...typography.bodySmall,
    color: colors.text,
    fontWeight: '600',
  },
});
