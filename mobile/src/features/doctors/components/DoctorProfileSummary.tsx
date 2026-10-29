import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card, Avatar, StatusBadge } from '@/components/common';
import { Doctor } from '../mocks/doctors.mock';
import { colors, typography, spacing, radius } from '@/theme';

export interface DoctorProfileSummaryProps {
  doctor: Doctor;
}

export const DoctorProfileSummary: React.FC<DoctorProfileSummaryProps> = ({ doctor }) => {
  return (
    <Card style={styles.card} variant="elevated">
      <View style={styles.header}>
        <Avatar name={doctor.name} source={doctor.avatarUrl} size={80} />
        <View style={styles.nameSection}>
          <View style={styles.nameRow}>
            <Text style={styles.name}>{doctor.name}</Text>
            {doctor.isVerified ? (
              <Ionicons name="checkmark-circle" size={20} color={colors.primary} style={{ marginLeft: 4 }} />
            ) : null}
          </View>
          <Text style={styles.specialty}>{doctor.specialty}</Text>
          <Text style={styles.title}>{doctor.title}</Text>
        </View>
      </View>

      <View style={styles.statsGrid}>
        <View style={styles.statBox}>
          <Text style={styles.statValue}>{doctor.experienceYears}+ Yrs</Text>
          <Text style={styles.statLabel}>Experience</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statBox}>
          <Text style={styles.statValue}>★ {doctor.rating}</Text>
          <Text style={styles.statLabel}>{doctor.reviewCount} Reviews</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statBox}>
          <Text style={styles.statValue}>₹{doctor.consultationFee}</Text>
          <Text style={styles.statLabel}>Fee</Text>
        </View>
      </View>

      <View style={styles.bioSection}>
        <Text style={styles.bioHeading}>About Doctor</Text>
        <Text style={styles.bioText}>{doctor.aboutBio}</Text>
      </View>

      <View style={styles.clinicSection}>
        <Text style={styles.bioHeading}>Hospital & Clinic Location</Text>
        <View style={styles.locationRow}>
          <Ionicons name="location" size={18} color={colors.primary} />
          <Text style={styles.locationText}>
            {doctor.hospitalName}, {doctor.location}
          </Text>
        </View>
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    padding: spacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  nameSection: {
    marginLeft: spacing.md,
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  name: {
    ...typography.h3,
    color: colors.text,
  },
  specialty: {
    ...typography.bodyMedium,
    color: colors.primary,
    fontWeight: '700',
    marginTop: 2,
  },
  title: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  statsGrid: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceSecondary,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    justifyContent: 'space-around',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  statBox: {
    alignItems: 'center',
  },
  statValue: {
    ...typography.h4,
    color: colors.text,
    fontWeight: '700',
  },
  statLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 24,
    backgroundColor: colors.border,
  },
  bioSection: {
    marginBottom: spacing.lg,
  },
  bioHeading: {
    ...typography.h4,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  bioText: {
    ...typography.bodyMedium,
    color: colors.textSecondary,
    lineHeight: 22,
  },
  clinicSection: {},
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  locationText: {
    ...typography.bodyMedium,
    color: colors.text,
    marginLeft: spacing.xs,
    flex: 1,
  },
});
