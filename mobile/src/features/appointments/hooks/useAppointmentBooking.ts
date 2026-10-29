import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  appointmentApi,
  CreateAppointmentDTO,
  TimeSlot,
  AvailableDate,
  mockTimeSlots,
  mockBookingPatients,
} from '@/api/appointment.api';
import { useAppointmentStore } from '@/store/appointment.store';
import { useAuthStore } from '@/store/auth.store';
import { ActiveAppointment, ConsultationMode } from '@/types/appointment.types';

export const generateUpcomingDates = (daysCount = 7): AvailableDate[] => {
  const dates: AvailableDate[] = [];
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const today = new Date();

  for (let i = 0; i < daysCount; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const dateStr = `${yyyy}-${mm}-${dd}`;
    dates.push({
      date: dateStr,
      dayName: dayNames[d.getDay()],
      dayNumber: dd,
      isAvailable: true,
    });
  }
  return dates;
};

export const useAppointmentBooking = (doctorId: string) => {
  const { setActiveAppointment } = useAppointmentStore();
  const { isMockDataEnabled, user } = useAuthStore();

  const dates = useMemo(() => generateUpcomingDates(7), []);
  const [selectedDate, setSelectedDate] = useState(dates[0]?.date || '2026-10-25');
  const [slots, setSlots] = useState<TimeSlot[]>(mockTimeSlots);
  const [isSlotsLoading, setIsSlotsLoading] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [selectedPatientId, setSelectedPatientId] = useState('self');
  const [consultationMode, setConsultationMode] = useState<ConsultationMode>('IN_PERSON');

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSlots = useCallback(async () => {
    if (!doctorId || !selectedDate) return;
    setIsSlotsLoading(true);
    try {
      const res = await appointmentApi.getAvailableSlots(doctorId, selectedDate);
      if (res.data && res.data.length > 0) {
        setSlots(res.data);
      } else {
        setSlots(mockTimeSlots);
      }
    } catch {
      setSlots(mockTimeSlots);
    } finally {
      setIsSlotsLoading(false);
    }
  }, [doctorId, selectedDate]);

  useEffect(() => {
    fetchSlots();
    setSelectedSlot(null);
  }, [fetchSlots]);

  const confirmBooking = async (fee: number): Promise<ActiveAppointment> => {
    if (isLoading) {
      throw new Error('Booking already in progress. Please wait.');
    }

    if (!selectedSlot) {
      const err = 'Please select a time slot to proceed with booking.';
      setError(err);
      throw new Error(err);
    }

    setIsLoading(true);
    setError(null);

    const payload: CreateAppointmentDTO = {
      doctorId,
      date: selectedDate,
      slotId: selectedSlot.id,
      slotTime: selectedSlot.time,
      patientId: selectedPatientId,
      mode: consultationMode,
      consultationFee: fee,
    };

    try {
      const response = await appointmentApi.createAppointment(payload);
      setActiveAppointment(response.data);
      return response.data;
    } catch (err: any) {
      const msg = err.message || 'Failed to book appointment.';
      setError(msg);
      throw new Error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return {
    dates,
    slots,
    isSlotsLoading,
    patients: isMockDataEnabled
      ? mockBookingPatients
      : [{ id: 'self', name: user?.fullName || 'Self', relation: 'Self' }],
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
  };
};

export default useAppointmentBooking;
