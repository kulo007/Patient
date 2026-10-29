import React from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  ScreenContainer,
  BackHeader,
  PrimaryButton,
  ErrorState,
} from '@/components/common';
import { DoctorProfileSummary } from '@/features/doctors/components/DoctorProfileSummary';
import { useDoctors } from '@/features/doctors/hooks/useDoctors';
import { spacing } from '@/theme';

export default function DoctorProfileScreen() {
  const { doctorId } = useLocalSearchParams<{ doctorId: string }>();
  const router = useRouter();
  const { getDoctorById } = useDoctors();

  const doctor = getDoctorById(doctorId || 'doc-101');

  if (!doctor) {
    return (
      <ScreenContainer padding="none">
        <BackHeader title="Doctor Profile" onBackPress={() => router.back()} />
        <ErrorState title="Doctor Not Found" message="The requested doctor profile does not exist." />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer padding="none">
      <BackHeader title={doctor.name} onBackPress={() => router.back()} />
      <ScrollView contentContainerStyle={styles.content}>
        <DoctorProfileSummary doctor={doctor} />
        <PrimaryButton
          title="Proceed to Book Slot"
          onPress={() => router.push(`/doctors/booking/${doctor.id}` as any)}
          style={styles.bookButton}
        />
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.lg,
    paddingBottom: spacing['4xl'],
  },
  bookButton: {
    marginTop: spacing.lg,
  },
});
