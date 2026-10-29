import React from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  ScreenContainer,
  BackHeader,
  PrimaryButton,
  ErrorState,
} from '@/components/common';
import { ConsultationTypeSelector } from '@/features/appointments/components/ConsultationTypeSelector';
import { PatientSelector } from '@/features/appointments/components/PatientSelector';
import { DateSelector } from '@/features/appointments/components/DateSelector';
import { TimeSlotSelector } from '@/features/appointments/components/TimeSlotSelector';
import { AppointmentSummary } from '@/features/appointments/components/AppointmentSummary';
import { useAppointmentBooking } from '@/features/appointments/hooks/useAppointmentBooking';
import { useDoctors } from '@/features/doctors/hooks/useDoctors';
import { mockTimeSlots } from '@/api/appointment.api';
import { spacing } from '@/theme';

export default function DoctorBookingScreen() {
  const { doctorId } = useLocalSearchParams<{ doctorId: string }>();
  const router = useRouter();

  const { getDoctorById } = useDoctors();
  const doctor = getDoctorById(doctorId || 'doc-101');

  const {
    dates,
    slots,
    isSlotsLoading,
    patients,
    selectedDate,
    setSelectedDate,
    selectedSlot,
    setSelectedSlot,
    selectedPatientId,
    setSelectedPatientId,
    consultationMode,
    setConsultationMode,
    isLoading,
    error,
    confirmBooking,
  } = useAppointmentBooking(doctor?.id || 'doc-101');

  const selectedPatient = patients.find((p) => p.id === selectedPatientId) || patients[0];

  const handleConfirm = async () => {
    if (!doctor) return;
    try {
      const activeAppointment = await confirmBooking(doctor.consultationFee);
      // Navigate to Boarding Pass / Success modal screen
      router.push(`/appointments/boarding-pass/${activeAppointment.tokenNumber}` as any);
    } catch {
      // handled via error state
    }
  };

  if (!doctor) {
    return (
      <ScreenContainer padding="none">
        <BackHeader title="Book Appointment" onBackPress={() => router.back()} />
        <ErrorState title="Doctor Details Missing" message="Could not find doctor for booking." />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer padding="none">
      <BackHeader title={`Book ${doctor.name}`} onBackPress={() => router.back()} />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <ConsultationTypeSelector
          selectedMode={consultationMode}
          onSelectMode={setConsultationMode}
          feeInClinic={doctor.consultationFee}
        />

        <PatientSelector
          patients={patients}
          selectedPatientId={selectedPatientId}
          onSelectPatient={setSelectedPatientId}
        />

        <DateSelector
          dates={dates}
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
        />

        <TimeSlotSelector
          slots={slots}
          selectedSlotId={selectedSlot?.id || null}
          onSelectSlot={setSelectedSlot}
        />

        {selectedSlot ? (
          <AppointmentSummary
            doctor={doctor}
            selectedDate={selectedDate}
            selectedTime={selectedSlot.time}
            patientName={selectedPatient.name}
            mode={consultationMode}
            fee={doctor.consultationFee}
          />
        ) : null}

        <PrimaryButton
          title={selectedSlot ? `Confirm & Reserve Token` : 'Select a Time Slot'}
          onPress={handleConfirm}
          loading={isLoading}
          disabled={!selectedSlot || isLoading}
          style={styles.confirmButton}
        />

        {error ? (
          <ErrorState
            title="Booking Failed"
            message={error}
            onRetry={handleConfirm}
            retryText="Try Reserving Again"
            style={styles.errorMargin}
          />
        ) : null}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing['4xl'],
  },
  confirmButton: {
    marginTop: spacing.md,
  },
  errorMargin: {
    marginTop: spacing.lg,
  },
});
