'use client';

import React, { useState } from 'react';
import { useHospital } from '@/src/context/HospitalContext';
import { Drawer } from '@/src/components/ui/Drawer';
import { Button } from '@/src/components/ui/Button';
import { Input } from '@/src/components/ui/Input';
import { Select } from '@/src/components/ui/Select';

interface BookWalkInModalProps {
  open: boolean;
  onClose: () => void;
}

const DEFAULT_SLOTS = [
  '09:00', '09:15', '09:30', '09:45',
  '10:00', '10:15', '10:30', '10:45',
  '11:00', '11:15', '11:30', '11:45',
];

export const BookWalkInModal: React.FC<BookWalkInModalProps> = ({ open, onClose }) => {
  const { doctors, appointments, bookWalkIn } = useHospital();
  const activeDoctors = doctors.filter((d) => d.status === 'Active');

  const [patientName, setPatientName] = useState('');
  const [doctorId, setDoctorId] = useState(activeDoctors[0]?.id ? String(activeDoctors[0].id) : '1');
  const [time, setTime] = useState(DEFAULT_SLOTS[0] ?? '09:00');
  const [mode, setMode] = useState<'In-person' | 'Video'>('In-person');
  const [errorName, setErrorName] = useState('');
  const [errorTime, setErrorTime] = useState('');

  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    let valid = true;

    if (!patientName.trim() || patientName.trim().length < 3) {
      setErrorName('Enter the patient’s full name (at least 3 characters).');
      valid = false;
    } else {
      setErrorName('');
    }

    const docNum = Number(doctorId);
    const doctorObj = activeDoctors.find((d) => d.id === docNum);
    const hasConflict = appointments.some(
      (a) => a.doc === docNum && a.time === time && a.status !== 'Cancelled'
    );

    if (hasConflict) {
      setErrorTime(`${doctorObj?.name ?? 'Doctor'} already has a booking at ${time}. Pick another time.`);
      valid = false;
    } else {
      setErrorTime('');
    }

    if (!valid) return;

    setSubmitting(true);
    try {
      await bookWalkIn({
        pt: patientName.trim(),
        doc: docNum,
        time,
        mode,
      });

      setPatientName('');
      onClose();
    } catch (err) {
      setErrorTime(err instanceof Error ? err.message : 'Walk-in booking rejected by server');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Drawer open={open} onClose={onClose} title="Book walk-in" size="lg">
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label className="block text-xs font-semibold text-[#0B0F17] mb-1">Patient name</label>
          <Input
            value={patientName}
            onChange={(e) => setPatientName(e.target.value)}
            placeholder="e.g. Ramesh Kumar"
            error={errorName}
            autoFocus
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#0B0F17] mb-1">Doctor</label>
          <Select
            value={doctorId}
            onChange={(e) => setDoctorId(e.target.value)}
            options={activeDoctors.map((d) => ({
              label: `${d.name} · ${d.spec}`,
              value: String(d.id),
            }))}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#0B0F17] mb-1">Time slot</label>
          <Select
            value={time}
            onChange={(e) => setTime(e.target.value)}
            options={DEFAULT_SLOTS.map((s) => ({ label: s, value: s }))}
            error={errorTime}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#0B0F17] mb-1">Consultation mode</label>
          <Select
            value={mode}
            onChange={(e) => setMode(e.target.value as 'In-person' | 'Video')}
            options={[
              { label: 'In-person', value: 'In-person' },
              { label: 'Video', value: 'Video' },
            ]}
          />
        </div>

        <div className="flex gap-2 pt-4">
          <Button type="submit" variant="primary" disabled={submitting}>
            {submitting ? 'Booking walk-in...' : 'Book walk-in'}
          </Button>
          <Button type="button" variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
        </div>
      </form>
    </Drawer>
  );
};
