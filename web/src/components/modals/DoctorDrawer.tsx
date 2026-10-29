'use client';

import React, { useState } from 'react';
import { useHospital } from '@/src/context/HospitalContext';
import { Drawer } from '@/src/components/ui/Drawer';
import { Button } from '@/src/components/ui/Button';
import { Input } from '@/src/components/ui/Input';
import { Select } from '@/src/components/ui/Select';
import { DoctorItem } from '@/src/types/hospital';

interface DoctorDrawerProps {
  open: boolean;
  doctor?: DoctorItem | null;
  onClose: () => void;
}

const SPECIALTIES = [
  'Cardiology',
  'Pediatrics',
  'General Medicine',
  'Orthopedics',
  'Dermatology',
  'Gynecology',
];

interface DoctorFormProps {
  doctor?: DoctorItem | null;
  onClose: () => void;
}

const DoctorForm: React.FC<DoctorFormProps> = ({ doctor, onClose }) => {
  const { addDoctor, updateDoctor } = useHospital();

  const [name, setName] = useState(doctor?.name ?? '');
  const [spec, setSpec] = useState(doctor?.spec ?? SPECIALTIES[0] ?? 'Cardiology');
  const [room, setRoom] = useState(doctor?.room ?? '');
  const [fee, setFee] = useState(doctor ? String(doctor.fee) : '500');
  const [slot, setSlot] = useState(doctor ? String(doctor.slot) : '15');
  const [days, setDays] = useState(doctor?.days ?? 'Mon–Sat');

  const [errorName, setErrorName] = useState('');
  const [errorRoom, setErrorRoom] = useState('');
  const [errorFee, setErrorFee] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    let valid = true;

    if (!name.trim() || name.trim().length < 3) {
      setErrorName('Enter the doctor’s full name (at least 3 characters).');
      valid = false;
    } else {
      setErrorName('');
    }

    if (!room.trim()) {
      setErrorRoom('Enter the clinic room (e.g. OPD 5).');
      valid = false;
    } else {
      setErrorRoom('');
    }

    const feeNum = Number(fee);
    if (Number.isNaN(feeNum) || feeNum <= 0) {
      setErrorFee('Enter a fee greater than 0.');
      valid = false;
    } else {
      setErrorFee('');
    }

    if (!valid) return;

    setSubmitting(true);
    try {
      if (doctor) {
        await updateDoctor(doctor.id, {
          name: name.trim(),
          spec,
          room: room.trim(),
          fee: feeNum,
          slot: Number(slot),
          days,
        });
      } else {
        await addDoctor({
          name: name.trim(),
          spec,
          room: room.trim(),
          fee: feeNum,
          slot: Number(slot),
          days,
        });
      }
      onClose();
    } catch (err) {
      setErrorName(err instanceof Error ? err.message : 'Failed to save doctor details');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div>
        <label className="block text-xs font-semibold text-[#0B0F17] mb-1">Full name</label>
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Dr. Priya Raman"
          error={errorName}
          autoFocus
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#0B0F17] mb-1">Specialty</label>
        <Select
          value={spec}
          onChange={(e) => setSpec(e.target.value)}
          options={SPECIALTIES.map((s) => ({ label: s, value: s }))}
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#0B0F17] mb-1">Clinic room</label>
        <Input
          value={room}
          onChange={(e) => setRoom(e.target.value)}
          placeholder="e.g. OPD 4"
          error={errorRoom}
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#0B0F17] mb-1">Consultation fee (₹)</label>
        <Input
          type="number"
          value={fee}
          onChange={(e) => setFee(e.target.value)}
          placeholder="800"
          error={errorFee}
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#0B0F17] mb-1">Slot length</label>
        <Select
          value={slot}
          onChange={(e) => setSlot(e.target.value)}
          options={[
            { label: '10 minutes', value: '10' },
            { label: '15 minutes', value: '15' },
            { label: '20 minutes', value: '20' },
            { label: '30 minutes', value: '30' },
          ]}
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#0B0F17] mb-1">Working days</label>
        <Select
          value={days}
          onChange={(e) => setDays(e.target.value)}
          options={[
            { label: 'Mon–Sat', value: 'Mon–Sat' },
            { label: 'Mon–Fri', value: 'Mon–Fri' },
            { label: 'Tue–Sun', value: 'Tue–Sun' },
          ]}
        />
      </div>

      <div className="flex gap-2 pt-4">
        <Button type="submit" variant="primary" disabled={submitting}>
          {submitting ? 'Saving...' : doctor ? 'Save changes' : 'Add doctor'}
        </Button>
        <Button type="button" variant="secondary" onClick={onClose} disabled={submitting}>
          Cancel
        </Button>
      </div>
    </form>
  );
};

export const DoctorDrawer: React.FC<DoctorDrawerProps> = ({ open, doctor, onClose }) => {
  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={doctor ? `Edit ${doctor.name}` : 'Add doctor'}
      size="lg"
    >
      <DoctorForm
        key={doctor ? `edit-${doctor.id}` : open ? 'new-open' : 'new-closed'}
        doctor={doctor}
        onClose={onClose}
      />
    </Drawer>
  );
};

