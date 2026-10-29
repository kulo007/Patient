'use client';

import React from 'react';
import { Drawer } from '@/src/components/ui/Drawer';
import { Button } from '@/src/components/ui/Button';
import { StatusBadge } from '@/src/components/ui/StatusBadge';
import { DoctorItem } from '@/src/types/hospital';
import { Stethoscope, Clock, IndianRupee, MapPin, Calendar, CheckCircle2, Pencil } from 'lucide-react';

interface DoctorViewDrawerProps {
  open: boolean;
  doctor: DoctorItem | null;
  onClose: () => void;
  onEdit: (doctor: DoctorItem) => void;
}

export const DoctorViewDrawer: React.FC<DoctorViewDrawerProps> = ({
  open,
  doctor,
  onClose,
  onEdit,
}) => {
  if (!doctor) return null;

  return (
    <Drawer open={open} onClose={onClose} title="Doctor profile details" size="lg">
      <div className="space-y-6">
        {/* Header Hero Card */}
        <div className="p-5 rounded-2xl bg-gradient-to-br from-[#ECFDF5] to-[#F0FDF4] border border-[#A7F3D0] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#059669] text-white flex items-center justify-center font-bold text-xl shadow-md">
              <Stethoscope size={28} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-[#0B0F17] m-0">{doctor.name}</h3>
              <p className="text-sm font-medium text-[#059669] m-0">{doctor.spec}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge
              variant={doctor.status === 'Active' ? 'success' : doctor.status === 'Suspended' ? 'warning' : 'neutral'}
              label={doctor.status}
            />
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                onClose();
                onEdit(doctor);
              }}
              icon={<Pencil size={14} />}
            >
              Edit
            </Button>
          </div>
        </div>

        {/* 2-Column Details Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl border border-[#E3E8E5] bg-white space-y-1">
            <span className="text-xs font-semibold uppercase text-[#5B6670] flex items-center gap-1.5">
              <MapPin size={14} className="text-[#059669]" /> Clinic Room
            </span>
            <p className="text-base font-semibold text-[#0B0F17] m-0">{doctor.room}</p>
          </div>

          <div className="p-4 rounded-xl border border-[#E3E8E5] bg-white space-y-1">
            <span className="text-xs font-semibold uppercase text-[#5B6670] flex items-center gap-1.5">
              <IndianRupee size={14} className="text-[#059669]" /> Consultation Fee
            </span>
            <p className="text-base font-semibold text-[#0B0F17] m-0">₹{doctor.fee.toLocaleString('en-IN')}</p>
          </div>

          <div className="p-4 rounded-xl border border-[#E3E8E5] bg-white space-y-1">
            <span className="text-xs font-semibold uppercase text-[#5B6670] flex items-center gap-1.5">
              <Calendar size={14} className="text-[#059669]" /> Working Days
            </span>
            <p className="text-base font-semibold text-[#0B0F17] m-0">{doctor.days}</p>
          </div>

          <div className="p-4 rounded-xl border border-[#E3E8E5] bg-white space-y-1">
            <span className="text-xs font-semibold uppercase text-[#5B6670] flex items-center gap-1.5">
              <Clock size={14} className="text-[#059669]" /> Slot Duration
            </span>
            <p className="text-base font-semibold text-[#0B0F17] m-0">{doctor.slot} minutes per patient</p>
          </div>
        </div>

        {/* Clinical Capabilities & Credentials */}
        <div className="p-4 rounded-xl border border-[#E3E8E5] bg-[#F5F7F6] space-y-3">
          <h4 className="text-sm font-bold text-[#0B0F17] m-0">OPD & Teleconsultation Availability</h4>
          <ul className="text-xs text-[#5B6670] space-y-2 m-0 pl-1 list-none">
            <li className="flex items-center gap-2">
              <CheckCircle2 size={15} className="text-[#059669] shrink-0" />
              <span>Full OPD Queue Token Scheduling and Emergency Fast-track access enabled.</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 size={15} className="text-[#059669] shrink-0" />
              <span>ABDM Health Professional Registry (HPR) Verified Clinical Signature.</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 size={15} className="text-[#059669] shrink-0" />
              <span>Instant Digital Prescription generation and EHR synchronization active.</span>
            </li>
          </ul>
        </div>

        <div className="flex justify-end pt-2">
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </Drawer>
  );
};
