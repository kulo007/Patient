import React from 'react';
import { View, StyleSheet, ViewStyle, Text } from 'react-native';
import { SafeAreaScreen } from './SafeAreaScreen';
import { colors, spacing, radius, typography } from '../../theme';
import { useUIStore } from '@/store/ui.store';

export interface ScreenContainerProps {
  children: React.ReactNode;
  style?: ViewStyle;
  padding?: keyof typeof spacing;
  backgroundColor?: string;
  withSafeArea?: boolean;
}

export const ScreenContainer: React.FC<ScreenContainerProps> = ({
  children,
  style,
  padding = 'lg',
  backgroundColor = colors.background,
  withSafeArea = true,
}) => {
  const toastQueue = useUIStore((state) => state.toastQueue);
  const dismissToast = useUIStore((state) => state.dismissToast);

  const activeToast = toastQueue[0];

  React.useEffect(() => {
    if (activeToast) {
      const timer = setTimeout(() => {
        dismissToast(activeToast.id);
      }, activeToast.durationMs || 3000);
      return () => clearTimeout(timer);
    }
  }, [activeToast, dismissToast]);

  const content = (
    <View
      style={[
        styles.outerWrapper,
        { backgroundColor },
      ]}
    >
      <View
        style={[
          styles.container,
          {
            backgroundColor,
            padding: spacing[padding],
          },
          style,
        ]}
      >
        {children}
        {activeToast ? (
          <View
            style={[
              styles.toastBanner,
              activeToast.type === 'error'
                ? styles.toastError
                : activeToast.type === 'warning'
                ? styles.toastWarning
                : styles.toastSuccess,
            ]}
          >
            <Text style={styles.toastText}>{activeToast.message}</Text>
          </View>
        ) : null}
      </View>
    </View>
  );

  if (withSafeArea) {
    return <SafeAreaScreen backgroundColor={backgroundColor}>{content}</SafeAreaScreen>;
  }

  return content;
};

const styles = StyleSheet.create({
  outerWrapper: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
  },
  container: {
    flex: 1,
    width: '100%',
    maxWidth: 768,
  },
  toastBanner: {
    position: 'absolute',
    bottom: spacing.xl,
    left: spacing.lg,
    right: spacing.lg,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    zIndex: 9999,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  toastSuccess: {
    backgroundColor: colors.success,
  },
  toastError: {
    backgroundColor: colors.error,
  },
  toastWarning: {
    backgroundColor: colors.warning,
  },
  toastText: {
    ...typography.bodyMedium,
    color: '#FFFFFF',
    fontWeight: '600',
    textAlign: 'center',
  },
});

