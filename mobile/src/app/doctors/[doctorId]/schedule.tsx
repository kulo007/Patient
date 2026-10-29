import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import DoctorBookingScreen from '../booking/[doctorId]';

/**
 * Route: /doctors/[doctorId]/schedule
 * Provides the interactive doctor availability schedule and slot selection flow.
 */
export default function DoctorScheduleScreen() {
  return <DoctorBookingScreen />;
}
