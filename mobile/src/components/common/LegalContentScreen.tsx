import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer } from './ScreenContainer';
import { BackHeader } from './BackHeader';
import { colors, typography, spacing } from '../../theme';

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

export type LegalBlock =
  | { type: 'heading'; text: string }
  | { type: 'subheading'; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'bullet'; items: string[] }
  | { type: 'divider' }
  | { type: 'note'; text: string };

export interface LegalContentScreenProps {
  title: string;
  effectiveDate: string;
  lastUpdated: string;
  blocks: LegalBlock[];
  style?: ViewStyle;
}

// ─────────────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────────────

export const LegalContentScreen: React.FC<LegalContentScreenProps> = ({
  title,
  effectiveDate,
  lastUpdated,
  blocks,
}) => {
  const router = useRouter();

  return (
    <ScreenContainer padding="none">
      <BackHeader title={title} onBackPress={() => router.back()} />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Meta bar */}
        <View style={styles.metaBar}>
          <View style={styles.metaBadge}>
            <Text style={styles.metaLabel}>Effective</Text>
            <Text style={styles.metaValue}>{effectiveDate}</Text>
          </View>
          <View style={styles.metaDivider} />
          <View style={styles.metaBadge}>
            <Text style={styles.metaLabel}>Last updated</Text>
            <Text style={styles.metaValue}>{lastUpdated}</Text>
          </View>
        </View>

        {/* Content blocks */}
        {blocks.map((block, i) => {
          switch (block.type) {
            case 'heading':
              return (
                <Text key={i} style={styles.heading}>
                  {block.text}
                </Text>
              );

            case 'subheading':
              return (
                <Text key={i} style={styles.subheading}>
                  {block.text}
                </Text>
              );

            case 'paragraph':
              return (
                <Text key={i} style={styles.paragraph}>
                  {block.text}
                </Text>
              );

            case 'bullet':
              return (
                <View key={i} style={styles.bulletList}>
                  {block.items.map((item, j) => (
                    <View key={j} style={styles.bulletRow}>
                      <View style={styles.bullet} />
                      <Text style={styles.bulletText}>{item}</Text>
                    </View>
                  ))}
                </View>
              );

            case 'divider':
              return <View key={i} style={styles.divider} />;

            case 'note':
              return (
                <View key={i} style={styles.noteBox}>
                  <Text style={styles.noteText}>{block.text}</Text>
                </View>
              );

            default:
              return null;
          }
        })}

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            If you have any questions, contact us at{' '}
            <Text style={styles.footerLink}>support@patientportal.com</Text>
          </Text>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// Styles
// ─────────────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing['4xl'],
  },

  /* Meta bar */
  metaBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceSecondary,
    borderRadius: 12,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    marginVertical: spacing.md,
  },
  metaBadge: {
    flex: 1,
    alignItems: 'center',
  },
  metaDivider: {
    width: 1,
    height: 28,
    backgroundColor: colors.border,
    marginHorizontal: spacing.sm,
  },
  metaLabel: {
    ...typography.caption,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    fontWeight: '600',
  },
  metaValue: {
    ...typography.bodySmall,
    color: colors.text,
    fontWeight: '600',
    marginTop: 2,
  },

  /* Content */
  heading: {
    ...typography.h3,
    color: colors.text,
    fontWeight: '700',
    marginTop: spacing.lg,
    marginBottom: spacing.xs,
  },
  subheading: {
    ...typography.bodyMedium,
    color: colors.text,
    fontWeight: '700',
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  paragraph: {
    ...typography.bodyMedium,
    color: colors.textSecondary,
    lineHeight: 22,
    marginBottom: spacing.sm,
  },

  /* Bullets */
  bulletList: {
    marginBottom: spacing.sm,
    gap: spacing.xs,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  bullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.primary,
    marginTop: 7,
    flexShrink: 0,
  },
  bulletText: {
    ...typography.bodyMedium,
    color: colors.textSecondary,
    flex: 1,
    lineHeight: 22,
  },

  /* Divider */
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.md,
  },

  /* Note box */
  noteBox: {
    backgroundColor: colors.primaryLight,
    borderLeftWidth: 3,
    borderLeftColor: colors.primary,
    borderRadius: 8,
    padding: spacing.md,
    marginVertical: spacing.sm,
  },
  noteText: {
    ...typography.bodySmall,
    color: colors.text,
    lineHeight: 20,
  },

  /* Footer */
  footer: {
    marginTop: spacing.xl,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    alignItems: 'center',
  },
  footerText: {
    ...typography.caption,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 18,
  },
  footerLink: {
    color: colors.primary,
    fontWeight: '600',
  },
});
