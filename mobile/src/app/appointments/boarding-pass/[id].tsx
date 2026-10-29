import React from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScreenContainer, BackHeader } from '@/components/common';
import { BoardingPassCard } from '@/features/queue/components/BoardingPassCard';
import { mockBoardingPassData, DigitalBoardingPassData } from '@/features/queue/mocks/boardingPass.mock';
import { useAuthStore } from '@/store/auth.store';
import { useAppointmentStore } from '@/store/appointment.store';
import { spacing } from '@/theme';

export default function BoardingPassScreen() {
  const params = useLocalSearchParams<{ id?: string; appointmentId?: string }>();
  const router = useRouter();

  const { isMockDataEnabled, user } = useAuthStore();
  const { activeAppointment } = useAppointmentStore();
  const tokenParam = params.id || params.appointmentId;

  let data: DigitalBoardingPassData;

  if (isMockDataEnabled) {
    data = {
      ...mockBoardingPassData,
      tokenNumber: tokenParam ? parseInt(tokenParam, 10) || 14 : 14,
    };
  } else if (activeAppointment) {
    data = {
      appointmentId: activeAppointment.id,
      tokenNumber: activeAppointment.tokenNumber,
      qrPayload: `OPD-PATIENT-TOKEN-${activeAppointment.tokenNumber}`,
      patientName: user?.fullName || 'Patient',
      medicalId: 'PID-NEW',
      doctorName: activeAppointment.doctorName,
      doctorSpecialty: activeAppointment.specialty,
      hospitalName: activeAppointment.clinicName,
      locationAddress: '',
      roomNumber: `${activeAppointment.wing || ''} ${activeAppointment.floor || ''}`,
      appointmentDate: activeAppointment.date,
      appointmentTime: activeAppointment.timeSlot,
      reportingWindow: '15 mins before',
      consultationFeePaid: 0,
      securityHash: 'hash',
    };
  } else {
    data = { ...mockBoardingPassData }; // Fallback (should ideally redirect or show error)
  }

  const handleReturnHome = () => {
    router.replace('/(main)/home' as any);
  };

  return (
    <ScreenContainer padding="none">
      <BackHeader title="Digital Boarding Pass" onBackPress={() => router.back()} />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <BoardingPassCard data={data} onDone={handleReturnHome} />
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing['4xl'],
  },
});
