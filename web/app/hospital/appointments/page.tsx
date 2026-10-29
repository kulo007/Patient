'use client';

import React, { useState, useMemo } from 'react';
import {
  UserCheck,
  X,
  Play,
  Check,
  Plus,
  Eye,
  Calendar,
  Clock,
  MapPin,
  Stethoscope,
  User,
  CheckCircle2,
} from 'lucide-react';
import { AppShell } from '@/src/components/layout/AppShell';
import { Card } from '@/src/components/ui/Card';
import { Button } from '@/src/components/ui/Button';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/src/components/ui/Table';
import { StatusBadge } from '@/src/components/ui/StatusBadge';
import { EmptyState } from '@/src/components/ui/EmptyState';
import { useHospital } from '@/src/context/HospitalContext';
import { AppointmentItem } from '@/src/types/hospital';
import { Drawer } from '@/src/components/ui/Drawer';
import { BookWalkInModal } from '@/src/components/modals/BookWalkInModal';
import { CancelAppointmentModal } from '@/src/components/modals/CancelAppointmentModal';

const STATUS_TABS = [
  'all',
  'Scheduled',
  'Checked-in',
  'In progress',
  'Completed',
  'Cancelled',
] as const;

export default function AppointmentsPage() {
  const {
    appointments,
    doctors,
    checkInAppointment,
    setAppointmentStatus,
  } = useHospital();

  const [activeTab, setActiveTab] = useState<string>('all');
  const [selectedDocId, setSelectedDocId] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 8;

  const [walkInOpen, setWalkInOpen] = useState(false);
  const [cancellingApptId, setCancellingApptId] = useState<number | null>(null);
  const [viewingAppt, setViewingAppt] = useState<AppointmentItem | null>(null);

  // Filtered appointments
  const filtered = useMemo(() => {
    return appointments.filter((a) => {
      const matchesStatus = activeTab === 'all' || a.status === activeTab;
      const matchesDoc = selectedDocId === 'all' || a.doc === Number(selectedDocId);
      return matchesStatus && matchesDoc;
    });
  }, [appointments, activeTab, selectedDocId]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / itemsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedItems = filtered.slice((safePage - 1) * itemsPerPage, safePage * itemsPerPage);

  const getDoctorName = (docId: number) => {
    return doctors.find((d) => d.id === docId)?.name ?? `Doctor #${docId}`;
  };

  const statusVariantMap: Record<AppointmentItem['status'], 'success' | 'warning' | 'danger' | 'neutral'> = {
    Completed: 'success',
    'Checked-in': 'warning',
    'In progress': 'warning',
    Cancelled: 'danger',
    Scheduled: 'neutral',
  };

  return (
    <AppShell pageTitle="Appointments">
      <Card>
        {/* Top Filter and Actions Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex flex-wrap items-center gap-3 flex-1">
            {/* Tabs */}
            <div className="flex gap-1 bg-[#F5F7F6] p-1 rounded-lg">
              {STATUS_TABS.map((tab) => (
                <button
                  key={tab}
                  onClick={() => {
                    setActiveTab(tab);
                    setCurrentPage(1);
                  }}
                  className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
                    activeTab === tab
                      ? 'bg-white text-[#0B0F17] shadow-sm'
                      : 'text-[#5B6670] hover:text-[#0B0F17]'
                  }`}
                >
                  {tab === 'all' ? 'All' : tab}
                </button>
              ))}
            </div>

            {/* Doctor Filter */}
            <select
              value={selectedDocId}
              onChange={(e) => {
                setSelectedDocId(e.target.value);
                setCurrentPage(1);
              }}
              className="select-field w-auto text-xs"
              aria-label="Filter by doctor"
            >
              <option value="all">All doctors</option>
              {doctors.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <Button variant="primary" onClick={() => setWalkInOpen(true)}>
            <Plus size={16} className="mr-1 inline-block" />
            Book walk-in
          </Button>
        </div>

        {/* Appointments Table */}
        {paginatedItems.length > 0 ? (
          <>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Time</TableHead>
                    <TableHead>Patient</TableHead>
                    <TableHead>Doctor</TableHead>
                    <TableHead>Mode</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedItems.map((appt) => (
                    <TableRow key={appt.id}>
                      <TableCell className="font-bold text-[#0B0F17]">{appt.time}</TableCell>
                      <TableCell className="font-medium text-[#0B0F17]">{appt.pt}</TableCell>
                      <TableCell className="text-[#0B0F17]">{getDoctorName(appt.doc)}</TableCell>
                      <TableCell className="text-[#5B6670]">{appt.mode}</TableCell>
                      <TableCell>
                        <StatusBadge
                          variant={statusVariantMap[appt.status]}
                          label={appt.status}
                        />
                        {appt.reason && (
                          <div className="text-xs text-[#5B6670] mt-0.5">{appt.reason}</div>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => setViewingAppt(appt)}
                            className="icon-button"
                            title="View appointment details"
                            aria-label="View appointment details"
                          >
                            <Eye size={15} />
                          </button>
                          {appt.status === 'Scheduled' && (
                            <>
                              <button
                                onClick={() => checkInAppointment(appt.id)}
                                className="icon-button text-[#059669]"
                                title="Check in"
                                aria-label="Check in"
                              >
                                <UserCheck size={16} />
                              </button>
                              <button
                                onClick={() => setCancellingApptId(appt.id)}
                                className="icon-button text-[#DC2626]"
                                title="Cancel appointment"
                                aria-label="Cancel appointment"
                              >
                                <X size={16} />
                              </button>
                            </>
                          )}
                          {appt.status === 'Checked-in' && (
                            <>
                              <button
                                onClick={() => setAppointmentStatus(appt.id, 'In progress')}
                                className="icon-button text-[#059669]"
                                title="Start consult"
                                aria-label="Start consult"
                              >
                                <Play size={16} />
                              </button>
                              <button
                                onClick={() => setCancellingApptId(appt.id)}
                                className="icon-button text-[#DC2626]"
                                title="Cancel appointment"
                                aria-label="Cancel appointment"
                              >
                                <X size={16} />
                              </button>
                            </>
                          )}
                          {appt.status === 'In progress' && (
                            <button
                              onClick={() => setAppointmentStatus(appt.id, 'Completed')}
                              className="icon-button text-[#059669]"
                              title="Complete consult"
                              aria-label="Complete consult"
                            >
                              <Check size={16} />
                            </button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {/* Pagination footer */}
            <div className="flex items-center justify-between pt-4 border-t border-[#E3E8E5] text-xs text-[#5B6670]">
              <span>{filtered.length} appointments today</span>
              <div className="flex items-center gap-3">
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={safePage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                >
                  Prev
                </Button>
                <span>
                  Page {safePage} of {totalPages}
                </span>
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={safePage >= totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                </Button>
              </div>
            </div>
          </>
        ) : (
          <EmptyState
            title="No appointments match"
            message="Change the status or doctor filter."
            actionLabel="Clear filters"
            onAction={() => {
              setActiveTab('all');
              setSelectedDocId('all');
            }}
          />
        )}
      </Card>

      {/* Modals & View Drawers */}
      <BookWalkInModal open={walkInOpen} onClose={() => setWalkInOpen(false)} />
      <CancelAppointmentModal
        open={cancellingApptId !== null}
        appointmentId={cancellingApptId}
        onClose={() => setCancellingApptId(null)}
      />

      <Drawer
        open={!!viewingAppt}
        onClose={() => setViewingAppt(null)}
        title="Appointment encounter details"
        size="lg"
      >
        {viewingAppt && (
          <div className="space-y-6">
            <div className="p-5 rounded-2xl bg-gradient-to-br from-[#ECFDF5] to-[#F0FDF4] border border-[#A7F3D0] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-[#059669] text-white flex items-center justify-center font-bold text-xl shadow-md">
                  <Calendar size={28} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-[#0B0F17] m-0">{viewingAppt.pt}</h3>
                  <p className="text-sm font-semibold text-[#059669] m-0">Slot: {viewingAppt.time} · {viewingAppt.mode}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge variant={statusVariantMap[viewingAppt.status]} label={viewingAppt.status} />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl border border-[#E3E8E5] bg-white space-y-1">
                <span className="text-xs font-semibold uppercase text-[#5B6670] flex items-center gap-1.5">
                  <Stethoscope size={14} className="text-[#059669]" /> Attending Doctor
                </span>
                <p className="text-base font-semibold text-[#0B0F17] m-0">{getDoctorName(viewingAppt.doc)}</p>
              </div>
              <div className="p-4 rounded-xl border border-[#E3E8E5] bg-white space-y-1">
                <span className="text-xs font-semibold uppercase text-[#5B6670] flex items-center gap-1.5">
                  <Clock size={14} className="text-[#059669]" /> Scheduled Time
                </span>
                <p className="text-base font-semibold text-[#0B0F17] m-0">{viewingAppt.time} (Today)</p>
              </div>
              <div className="p-4 rounded-xl border border-[#E3E8E5] bg-white space-y-1">
                <span className="text-xs font-semibold uppercase text-[#5B6670] flex items-center gap-1.5">
                  <MapPin size={14} className="text-[#059669]" /> Consultation Mode
                </span>
                <p className="text-base font-semibold text-[#0B0F17] m-0">{viewingAppt.mode} Clinic Visit</p>
              </div>
            </div>

            {viewingAppt.reason && (
              <div className="p-4 rounded-xl border border-[#E3E8E5] bg-white space-y-1">
                <span className="text-xs font-semibold uppercase text-[#5B6670]">Chief Complaint / Reason</span>
                <p className="text-sm text-[#0B0F17] m-0">{viewingAppt.reason}</p>
              </div>
            )}

            <div className="p-4 rounded-xl border border-[#E3E8E5] bg-[#F5F7F6] space-y-3">
              <h4 className="text-sm font-bold text-[#0B0F17] m-0 flex items-center gap-2">
                <CheckCircle2 size={16} className="text-[#059669]" /> OPD Token & Queue Lifecycle
              </h4>
              <p className="text-xs text-[#5B6670] m-0">
                Patient receives live WhatsApp & SMS token alerts. Upon check-in, real-time board updates OPD queue display.
              </p>
            </div>

            <div className="flex justify-end pt-2">
              <Button variant="secondary" onClick={() => setViewingAppt(null)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Drawer>
    </AppShell>
  );
}
