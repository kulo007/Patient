'use client';

import React, { useState } from 'react';
import { useHospital } from '@/src/context/HospitalContext';
import { Dialog } from '@/src/components/ui/Dialog';
import { Button } from '@/src/components/ui/Button';
import { DoctorItem } from '@/src/types/hospital';

interface ArchiveDoctorModalProps {
  open: boolean;
  doctor: DoctorItem | null;
  onClose: () => void;
}

export const ArchiveDoctorModal: React.FC<ArchiveDoctorModalProps> = ({
  open,
  doctor,
  onClose,
}) => {
  const { archiveDoctor } = useHospital();
  const [submitting, setSubmitting] = useState(false);

  if (!doctor) return null;

  const handleArchive = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      await archiveDoctor(doctor.id);
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} title={`Archive ${doctor.name}?`}>
      <div className="space-y-4">
        <p className="text-sm text-[#5B6670]">
          The doctor disappears from booking in the patient app. Existing medical records and visit logs stay on file.
        </p>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="button" variant="danger" onClick={handleArchive}>
            Archive doctor
          </Button>
        </div>
      </div>
    </Dialog>
  );
};
