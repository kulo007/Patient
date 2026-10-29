import React from 'react';
import { View, Text, ActivityIndicator, TouchableOpacity, StyleSheet } from 'react-native';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';
import { spacing } from '@/theme/spacing';

export interface ListFooterLoaderProps {
  isLoadingMore: boolean;
  hasMore: boolean;
  error?: string | null;
  onRetry?: () => void;
  endMessage?: string;
}

export const ListFooterLoader: React.FC<ListFooterLoaderProps> = ({
  isLoadingMore,
  hasMore,
  error,
  onRetry,
  endMessage,
}) => {
  if (isLoadingMore) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="small" color={colors.primary} />
        <Text style={styles.loadingText}>Loading more...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>{error}</Text>
        {onRetry && (
          <TouchableOpacity onPress={onRetry} style={styles.retryBtn}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }

  if (!hasMore && endMessage) {
    return (
      <View style={styles.container}>
        <Text style={styles.endText}>{endMessage}</Text>
      </View>
    );
  }

  return <View style={styles.spacer} />;
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  loadingText: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 4,
  },
  errorText: {
    ...typography.caption,
    color: colors.error,
  },
  retryBtn: {
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    borderRadius: 14,
    backgroundColor: `${colors.primary}15`,
    marginTop: 4,
  },
  retryText: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.primary,
  },
  endText: {
    ...typography.caption,
    color: colors.textMuted,
    fontStyle: 'italic',
  },
  spacer: {
    height: spacing.xl,
  },
});
