'use client';

import React, { useState } from 'react';
import { useHospital } from '@/src/context/HospitalContext';
import { Dialog } from '@/src/components/ui/Dialog';
import { Button } from '@/src/components/ui/Button';
import { Select } from '@/src/components/ui/Select';

interface CancelAppointmentModalProps {
  open: boolean;
  appointmentId: number | null;
  onClose: () => void;
}

const CANCEL_REASONS = [
  'Doctor unavailable',
  'Patient requested',
  'Emergency delay',
  'Duplicate booking',
];

export const CancelAppointmentModal: React.FC<CancelAppointmentModalProps> = ({
  open,
  appointmentId,
  onClose,
}) => {
  const { setAppointmentStatus } = useHospital();
  const [reason, setReason] = useState(CANCEL_REASONS[0] ?? 'Patient requested');

  const [submitting, setSubmitting] = useState(false);

  const handleCancel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (appointmentId !== null && !submitting) {
      setSubmitting(true);
      try {
        await setAppointmentStatus(appointmentId, 'Cancelled', reason);
        onClose();
      } finally {
        setSubmitting(false);
      }
    }
  };

  return (
    <Dialog open={open} onClose={onClose} title="Cancel appointment">
      <form onSubmit={handleCancel} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-[#0B0F17] mb-1">
            Reason for cancelling
          </label>
          <Select
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            options={CANCEL_REASONS.map((r) => ({ label: r, value: r }))}
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Keep appointment
          </Button>
          <Button type="submit" variant="danger">
            Cancel appointment
          </Button>
        </div>
      </form>
    </Dialog>
  );
};
