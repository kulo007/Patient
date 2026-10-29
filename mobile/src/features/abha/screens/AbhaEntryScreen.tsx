import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BackHeader } from '@/components/common';
import { colors, typography, spacing, radius } from '@/theme';
import { AbhaChoiceCard } from '../components/AbhaChoiceCard';

export interface AbhaEntryScreenProps {
  onSelectLink: () => void;
  onSelectCreate: () => void;
  onSkip: () => void;
  onBack: () => void;
}

export const AbhaEntryScreen: React.FC<AbhaEntryScreenProps> = ({
  onSelectLink,
  onSelectCreate,
  onSkip,
  onBack,
}) => {
  return (
    <View style={styles.flex}>
      <BackHeader title="ABHA Health ID" onBackPress={onBack} />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero banner */}
        <View style={styles.heroBanner}>
          <View style={styles.heroIconBadge}>
            <Ionicons name="id-card-outline" size={40} color={colors.primary} />
          </View>
          <Text style={styles.heroTitle}>Do you have an ABHA ID?</Text>
          <Text style={styles.heroSubtitle}>
            Ayushman Bharat Health Account (ABHA) lets you store, access, and share your digital medical records securely with doctors nationwide.
          </Text>
        </View>

        {/* Value Proposition List */}
        <View style={styles.benefitsCard}>
          <View style={styles.benefitRow}>
            <Ionicons name="checkmark-circle" size={18} color={colors.primary} />
            <Text style={styles.benefitText}>Instant digital OPD registration at 50,000+ hospitals</Text>
          </View>
          <View style={styles.benefitRow}>
            <Ionicons name="checkmark-circle" size={18} color={colors.primary} />
            <Text style={styles.benefitText}>Seamlessly sync prescriptions and lab reports</Text>
          </View>
          <View style={styles.benefitRow}>
            <Ionicons name="checkmark-circle" size={18} color={colors.primary} />
            <Text style={styles.benefitText}>Complete control over who accesses your health records</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Select an option</Text>

        {/* Option 1: Link Existing (Highlighted by default) */}
        <AbhaChoiceCard
          title="Yes, link my ABHA"
          description="Already have a 14-digit ABHA number or address? Verify via OTP to connect."
          icon="link-outline"
          isHighlighted={true}
          onPress={onSelectLink}
        />

        {/* Option 2: Create New */}
        <AbhaChoiceCard
          title="No, create ABHA"
          description="Create a new 14-digit ABHA ID in minutes using your Aadhaar number."
          icon="add-circle-outline"
          isHighlighted={false}
          onPress={onSelectCreate}
        />

        {/* Option 3: Skip for now */}
        <TouchableOpacity style={styles.skipButton} onPress={onSkip} activeOpacity={0.7}>
          <Text style={styles.skipText}>Skip for now</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing['4xl'],
  },
  heroBanner: {
    alignItems: 'center',
    marginVertical: spacing.md,
  },
  heroIconBadge: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  heroTitle: {
    ...typography.h2,
    color: colors.text,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  heroSubtitle: {
    ...typography.bodyMedium,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: spacing.sm,
  },
  benefitsCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginVertical: spacing.lg,
    gap: spacing.sm,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  benefitText: {
    ...typography.bodySmall,
    color: colors.text,
    flex: 1,
  },
  sectionTitle: {
    ...typography.caption,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: spacing.sm,
    marginLeft: spacing.xs,
  },
  skipButton: {
    alignItems: 'center',
    paddingVertical: spacing.md,
    marginTop: spacing.sm,
  },
  skipText: {
    ...typography.bodyMedium,
    color: colors.textMuted,
    fontWeight: '600',
  },
});
