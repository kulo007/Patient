'use client';

import React, { useState } from 'react';
import { useHospital } from '@/src/context/HospitalContext';
import { Dialog } from '@/src/components/ui/Dialog';
import { Button } from '@/src/components/ui/Button';
import { Input } from '@/src/components/ui/Input';
import { Select } from '@/src/components/ui/Select';

interface BroadcastDelayModalProps {
  open: boolean;
  onClose: () => void;
}

const DELAY_REASONS = [
  'Emergency case in OPD',
  'Doctor running late',
  'Equipment maintenance',
];

export const BroadcastDelayModal: React.FC<BroadcastDelayModalProps> = ({ open, onClose }) => {
  const { queue, broadcastDelay } = useHospital();
  const waitingCount = queue.filter((q) => q.st === 'WAITING').length;

  const [minutes, setMinutes] = useState('20');
  const [reason, setReason] = useState(DELAY_REASONS[0] ?? 'Emergency case in OPD');
  const [errorMin, setErrorMin] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const minNum = Number(minutes);
    if (!Number.isInteger(minNum) || minNum < 5 || minNum > 120) {
      setErrorMin('Enter a delay between 5 and 120 minutes.');
      return;
    }

    setSubmitting(true);
    try {
      await broadcastDelay(minNum, reason);
      onClose();
    } catch (err) {
      setErrorMin(err instanceof Error ? err.message : 'Failed to broadcast delay');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} title="Broadcast delay notice">
      <form onSubmit={handleSubmit} className="space-y-4">
        <p className="text-xs text-[#5B6670] -mt-2">
          Notifies {waitingCount} waiting patients in the app.
        </p>

        <div>
          <label className="block text-xs font-semibold text-[#0B0F17] mb-1">
            Extra wait (minutes)
          </label>
          <Input
            type="number"
            value={minutes}
            onChange={(e) => setMinutes(e.target.value)}
            error={errorMin}
            min={5}
            max={120}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#0B0F17] mb-1">Reason</label>
          <Select
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            options={DELAY_REASONS.map((r) => ({ label: r, value: r }))}
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            Send notice
          </Button>
        </div>
      </form>
    </Dialog>
  );
};
