import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card, Avatar, StatusBadge, PrimaryButton } from '@/components/common';
import { Doctor } from '../mocks/doctors.mock';
import { colors, typography, spacing, radius } from '@/theme';

export interface DoctorCardProps {
  doctor: Doctor;
  onPressCard: () => void;
  onPressBook: () => void;
}

export const DoctorCard: React.FC<DoctorCardProps> = React.memo(({
  doctor,
  onPressCard,
  onPressBook,
}) => {
  const getConsultationBadge = () => {
    switch (doctor.consultationType) {
      case 'IN_CLINIC':
        return <StatusBadge label="In-Clinic" variant="info" />;
      case 'TELECONSULT':
        return <StatusBadge label="Teleconsult" variant="warning" />;
      case 'BOTH':
      default:
        return <StatusBadge label="In-Clinic & Tele" variant="success" />;
    }
  };

  return (
    <Card style={styles.card} onPress={onPressCard} variant="elevated">
      <View style={styles.topRow}>
        <Avatar name={doctor.name} source={doctor.avatarUrl} size={60} />
        <View style={styles.mainInfo}>
          <View style={styles.nameRow}>
            <Text style={styles.name}>{doctor.name}</Text>
            {doctor.isVerified ? (
              <Ionicons name="checkmark-circle" size={18} color={colors.primary} style={styles.verifiedIcon} />
            ) : null}
          </View>
          <Text style={styles.specialty}>{doctor.specialty} • {doctor.experienceYears} Yrs Exp</Text>
          <Text style={styles.degree}>{doctor.title}</Text>
        </View>
      </View>

      <View style={styles.detailsRow}>
        <View style={styles.ratingBadge}>
          <Ionicons name="star" size={14} color="#F59E0B" />
          <Text style={styles.ratingText}>{doctor.rating}</Text>
          <Text style={styles.reviewsText}>({doctor.reviewCount})</Text>
        </View>
        {getConsultationBadge()}
      </View>

      <View style={styles.hospitalRow}>
        <Ionicons name="location-outline" size={16} color={colors.textSecondary} />
        <Text style={styles.hospitalText} numberOfLines={1}>
          {doctor.hospitalName}, {doctor.location}
        </Text>
      </View>

      <View style={styles.footerRow}>
        <View style={styles.feeGroup}>
          <Text style={styles.feeLabel}>Consultation Fee</Text>
          <Text style={styles.feeAmount}>₹{doctor.consultationFee}</Text>
        </View>
        <PrimaryButton
          title="Book Appointment"
          onPress={onPressBook}
          fullWidth={false}
          style={styles.bookButton}
        />
      </View>
    </Card>
  );
});

const styles = StyleSheet.create({
  card: {
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  mainInfo: {
    flex: 1,
    marginLeft: spacing.md,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  name: {
    ...typography.h4,
    color: colors.text,
  },
  verifiedIcon: {
    marginLeft: spacing.xs,
  },
  specialty: {
    ...typography.bodySmall,
    color: colors.primary,
    fontWeight: '600',
    marginTop: 2,
  },
  degree: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: spacing.sm,
    paddingTop: spacing.xs,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceSecondary,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    borderRadius: radius.sm,
  },
  ratingText: {
    ...typography.caption,
    fontWeight: '700',
    color: colors.text,
    marginLeft: 4,
  },
  reviewsText: {
    ...typography.caption,
    color: colors.textMuted,
    marginLeft: 4,
  },
  hospitalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xxs,
    marginBottom: spacing.sm,
  },
  hospitalText: {
    ...typography.caption,
    color: colors.textSecondary,
    marginLeft: spacing.xs,
    flex: 1,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
  },
  feeGroup: {},
  feeLabel: {
    ...typography.caption,
    color: colors.textMuted,
  },
  feeAmount: {
    ...typography.h4,
    color: colors.primary,
    fontWeight: '700',
  },
  bookButton: {
    paddingHorizontal: spacing.lg,
    height: 40,
  },
});
