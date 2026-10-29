import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Skeleton } from './Skeleton';
import { SkeletonCircle } from './SkeletonCircle';
import { SkeletonCard } from './SkeletonCard';
import { SkeletonText } from './SkeletonText';
import { spacing } from '@/theme/spacing';
import { radius } from '@/theme/radius';

/**
 * Screen-Specific Skeletons designed to visually mirror actual layout structures:
 */

/**
 * 1. Home / Dashboard Skeleton
 * Mirrors: Search bar, Active Queue card, Quick Actions grid, Upcoming Consultation card, Health Metrics.
 */
export const HomeSkeleton: React.FC = () => {
  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.container}>
      {/* SearchBar placeholder */}
      <Skeleton width="100%" height={48} borderRadius={radius.md} style={styles.mbLg} />

      {/* Active Queue Banner */}
      <View style={styles.queueCard}>
        <View style={styles.rowBetween}>
          <Skeleton width="35%" height={16} borderRadius={radius.xs} />
          <Skeleton width={70} height={22} borderRadius={radius.full} />
        </View>
        <View style={[styles.row, styles.mtMd]}>
          <SkeletonCircle size={54} />
          <View style={styles.flex1Ml}>
            <Skeleton width="60%" height={16} borderRadius={radius.xs} />
            <Skeleton width="45%" height={12} borderRadius={radius.xs} style={styles.mtXs} />
          </View>
        </View>
        <Skeleton width="100%" height={38} borderRadius={radius.md} style={styles.mtMd} />
      </View>

      {/* Quick Actions Grid (4 items) */}
      <Skeleton width="40%" height={18} borderRadius={radius.xs} style={styles.mbMd} />
      <View style={styles.gridRow}>
        {[1, 2, 3, 4].map((i) => (
          <View key={i} style={styles.gridItem}>
            <SkeletonCircle size={44} style={styles.alignSelfCenter} />
            <Skeleton width="70%" height={12} borderRadius={radius.xs} style={[styles.mtSm, styles.alignSelfCenter]} />
          </View>
        ))}
      </View>

      {/* Upcoming Section */}
      <View style={[styles.rowBetween, styles.mtLg, styles.mbMd]}>
        <Skeleton width="45%" height={18} borderRadius={radius.xs} />
        <Skeleton width={50} height={14} borderRadius={radius.xs} />
      </View>
      <SkeletonCard>
        <View style={styles.rowBetween}>
          <Skeleton width="50%" height={16} borderRadius={radius.xs} />
          <Skeleton width={80} height={20} borderRadius={radius.full} />
        </View>
        <Skeleton width="70%" height={13} borderRadius={radius.xs} style={styles.mtSm} />
        <Skeleton width="40%" height={12} borderRadius={radius.xs} style={styles.mtXs} />
      </SkeletonCard>
    </ScrollView>
  );
};

/**
 * 2. Doctors List Skeleton
 * Mirrors: Search bar, Filter chips, Doctor profile cards (Avatar, badge, ratings, book button).
 */
export const DoctorsListSkeleton: React.FC = () => {
  return (
    <View style={styles.container}>
      {/* Filter Chips Bar */}
      <View style={[styles.row, styles.mbLg]}>
        {[100, 80, 110, 90].map((w, idx) => (
          <Skeleton
            key={idx}
            width={w}
            height={34}
            borderRadius={radius.full}
            style={idx > 0 ? styles.mlSm : undefined}
          />
        ))}
      </View>

      {/* Doctor Cards */}
      {[1, 2, 3].map((i) => (
        <View key={i} style={styles.doctorCard}>
          <View style={styles.row}>
            <SkeletonCircle size={64} />
            <View style={styles.flex1Ml}>
              <View style={styles.rowBetween}>
                <Skeleton width="65%" height={18} borderRadius={radius.xs} />
                <Skeleton width={44} height={18} borderRadius={radius.xs} />
              </View>
              <Skeleton width="45%" height={13} borderRadius={radius.xs} style={styles.mtXs} />
              <Skeleton width="55%" height={12} borderRadius={radius.xs} style={styles.mtXs} />
            </View>
          </View>
          <View style={styles.divider} />
          <View style={styles.rowBetween}>
            <Skeleton width="30%" height={14} borderRadius={radius.xs} />
            <Skeleton width={110} height={36} borderRadius={radius.md} />
          </View>
        </View>
      ))}
    </View>
  );
};

/**
 * 3. Visits / Appointments List Skeleton
 * Mirrors: Status badges, date/time, doctor name, clinic, action button.
 */
export const VisitsSkeleton: React.FC = () => {
  return (
    <View style={styles.container}>
      {[1, 2, 3, 4].map((i) => (
        <View key={i} style={styles.visitCard}>
          <View style={styles.rowBetween}>
            <Skeleton width={90} height={24} borderRadius={radius.full} />
            <Skeleton width={70} height={16} borderRadius={radius.xs} />
          </View>
          <Skeleton width="60%" height={17} borderRadius={radius.xs} style={styles.mtMd} />
          <Skeleton width="40%" height={13} borderRadius={radius.xs} style={styles.mtXs} />
          <View style={styles.divider} />
          <View style={styles.rowBetween}>
            <Skeleton width="45%" height={12} borderRadius={radius.xs} />
            <Skeleton width={80} height={28} borderRadius={radius.md} />
          </View>
        </View>
      ))}
    </View>
  );
};

/**
 * 4. Vault / Health Records Skeleton
 * Mirrors: Search bar, category pills, record file cards with file type badge and date.
 */
export const VaultSkeleton: React.FC = () => {
  return (
    <View style={styles.container}>
      <View style={[styles.row, styles.mbLg]}>
        {[80, 95, 110, 85].map((w, idx) => (
          <Skeleton
            key={idx}
            width={w}
            height={32}
            borderRadius={radius.full}
            style={idx > 0 ? styles.mlSm : undefined}
          />
        ))}
      </View>
      {[1, 2, 3, 4].map((i) => (
        <View key={i} style={styles.recordCard}>
          <View style={styles.row}>
            <Skeleton width={42} height={48} borderRadius={radius.sm} />
            <View style={styles.flex1Ml}>
              <Skeleton width="70%" height={16} borderRadius={radius.xs} />
              <Skeleton width="40%" height={12} borderRadius={radius.xs} style={styles.mtXs} />
              <Skeleton width="50%" height={11} borderRadius={radius.xs} style={styles.mtXs} />
            </View>
            <SkeletonCircle size={28} />
          </View>
        </View>
      ))}
    </View>
  );
};

/**
 * 5. Family Members Skeleton
 * Mirrors: Family member cards with avatar, relationship badge, blood group, ABHA status.
 */
export const FamilySkeleton: React.FC = () => {
  return (
    <View style={styles.container}>
      {[1, 2, 3].map((i) => (
        <View key={i} style={styles.familyCard}>
          <View style={styles.row}>
            <SkeletonCircle size={56} />
            <View style={styles.flex1Ml}>
              <View style={styles.rowBetween}>
                <Skeleton width="50%" height={17} borderRadius={radius.xs} />
                <Skeleton width={60} height={20} borderRadius={radius.full} />
              </View>
              <Skeleton width="35%" height={13} borderRadius={radius.xs} style={styles.mtXs} />
              <Skeleton width="60%" height={12} borderRadius={radius.xs} style={styles.mtXs} />
            </View>
          </View>
        </View>
      ))}
    </View>
  );
};

/**
 * 6. Live Queue / Waiting Room Skeleton
 * Mirrors: Top hospital badge, live token circular banner, now serving pill, estimated wait, live steps.
 */
export const QueueWaitingSkeleton: React.FC = () => {
  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.container}>
      <Skeleton width="60%" height={22} borderRadius={radius.xs} style={styles.alignSelfCenter} />
      <Skeleton width="40%" height={14} borderRadius={radius.xs} style={[styles.mtXs, styles.alignSelfCenter]} />

      <View style={styles.tokenCircleWrapper}>
        <SkeletonCircle size={150} style={styles.alignSelfCenter} />
      </View>

      <View style={[styles.rowBetween, styles.mtLg]}>
        <View style={styles.statBox}>
          <Skeleton width="50%" height={12} borderRadius={radius.xs} style={styles.alignSelfCenter} />
          <Skeleton width="70%" height={20} borderRadius={radius.xs} style={[styles.mtXs, styles.alignSelfCenter]} />
        </View>
        <View style={styles.statBox}>
          <Skeleton width="50%" height={12} borderRadius={radius.xs} style={styles.alignSelfCenter} />
          <Skeleton width="70%" height={20} borderRadius={radius.xs} style={[styles.mtXs, styles.alignSelfCenter]} />
        </View>
      </View>

      <SkeletonCard style={styles.mtLg}>
        <Skeleton width="50%" height={16} borderRadius={radius.xs} />
        <SkeletonText lines={3} style={styles.mtSm} />
      </SkeletonCard>
    </ScrollView>
  );
};

/**
 * 7. Profile Skeleton
 * Mirrors: User Avatar, Name, Email/Phone chip, info sections (Personal, Address, Medical details).
 */
export const ProfileSkeleton: React.FC = () => {
  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.container}>
      <View style={styles.profileHeader}>
        <SkeletonCircle size={88} style={styles.alignSelfCenter} />
        <Skeleton width="50%" height={20} borderRadius={radius.xs} style={[styles.mtMd, styles.alignSelfCenter]} />
        <Skeleton width="35%" height={14} borderRadius={radius.xs} style={[styles.mtXs, styles.alignSelfCenter]} />
      </View>
      <View style={styles.mtLg}>
        {[1, 2, 3, 4].map((i) => (
          <View key={i} style={styles.profileField}>
            <Skeleton width="30%" height={13} borderRadius={radius.xs} />
            <Skeleton width="60%" height={15} borderRadius={radius.xs} style={styles.mtXs} />
          </View>
        ))}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: spacing.lg,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  gridRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  gridItem: {
    width: '22%',
    padding: spacing.sm,
    backgroundColor: '#FFFFFF',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  flex1Ml: {
    flex: 1,
    marginLeft: spacing.md,
  },
  alignSelfCenter: {
    alignSelf: 'center',
  },
  mbLg: {
    marginBottom: spacing.lg,
  },
  mbMd: {
    marginBottom: spacing.md,
  },
  mtLg: {
    marginTop: spacing.lg,
  },
  mtMd: {
    marginTop: spacing.md,
  },
  mtSm: {
    marginTop: spacing.sm,
  },
  mtXs: {
    marginTop: spacing.xs,
  },
  mlSm: {
    marginLeft: spacing.sm,
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: spacing.md,
  },
  queueCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  doctorCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  visitCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  recordCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  familyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  tokenCircleWrapper: {
    marginVertical: spacing['2xl'],
    alignItems: 'center',
    justifyContent: 'center',
  },
  statBox: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: spacing.md,
  },
  profileHeader: {
    alignItems: 'center',
    marginVertical: spacing.lg,
  },
  profileField: {
    backgroundColor: '#FFFFFF',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
});
