import React from 'react';
import {
  TouchableOpacity,
  View,
  Text,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, radius } from '@/theme';

export interface AbhaChoiceCardProps {
  title: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  isHighlighted?: boolean;
  onPress: () => void;
  style?: ViewStyle;
}

export const AbhaChoiceCard: React.FC<AbhaChoiceCardProps> = ({
  title,
  description,
  icon,
  isHighlighted = false,
  onPress,
  style,
}) => {
  return (
    <TouchableOpacity
      style={[
        styles.card,
        isHighlighted && styles.highlightedCard,
        style,
      ]}
      onPress={onPress}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={title}
    >
      <View
        style={[
          styles.iconContainer,
          isHighlighted && styles.iconContainerHighlighted,
        ]}
      >
        <Ionicons
          name={icon}
          size={24}
          color={isHighlighted ? colors.primary : colors.textSecondary}
        />
      </View>
      <View style={styles.textContainer}>
        <View style={styles.titleRow}>
          <Text
            style={[styles.title, isHighlighted && styles.titleHighlighted]}
          >
            {title}
          </Text>
          {isHighlighted ? (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>RECOMMENDED</Text>
            </View>
          ) : null}
        </View>
        <Text style={styles.description}>{description}</Text>
      </View>
      <Ionicons
        name="chevron-forward"
        size={20}
        color={isHighlighted ? colors.primary : colors.textMuted}
      />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
    marginBottom: spacing.md,
  },
  highlightedCard: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceSecondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  iconContainerHighlighted: {
    backgroundColor: '#fff',
  },
  textContainer: {
    flex: 1,
    marginRight: spacing.sm,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: 4,
  },
  title: {
    ...typography.bodyLarge,
    fontWeight: '600',
    color: colors.text,
  },
  titleHighlighted: {
    color: colors.primary,
  },
  badge: {
    backgroundColor: colors.primary,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radius.sm,
  },
  badgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.textInverse,
    letterSpacing: 0.5,
  },
  description: {
    ...typography.caption,
    color: colors.textSecondary,
    lineHeight: 18,
  },
});
