'use client';

import React, { useState, useMemo } from 'react';
import {
  Search,
  Pencil,
  Pause,
  Play,
  Archive,
  UserPlus,
  Eye,
} from 'lucide-react';
import { AppShell } from '@/src/components/layout/AppShell';
import { Card } from '@/src/components/ui/Card';
import { Button } from '@/src/components/ui/Button';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/src/components/ui/Table';
import { StatusBadge } from '@/src/components/ui/StatusBadge';
import { EmptyState } from '@/src/components/ui/EmptyState';
import { useHospital } from '@/src/context/HospitalContext';
import { DoctorItem } from '@/src/types/hospital';
import { DoctorDrawer } from '@/src/components/modals/DoctorDrawer';
import { DoctorViewDrawer } from '@/src/components/modals/DoctorViewDrawer';
import { ArchiveDoctorModal } from '@/src/components/modals/ArchiveDoctorModal';

export default function DoctorsPage() {
  const { doctors, toggleDoctorStatus } = useHospital();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'Active' | 'Suspended' | 'Archived'>('all');

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState<DoctorItem | null>(null);
  const [viewingDoctor, setViewingDoctor] = useState<DoctorItem | null>(null);
  const [archivingDoctor, setArchivingDoctor] = useState<DoctorItem | null>(null);

  const filteredDoctors = useMemo(() => {
    return doctors.filter((doc) => {
      const matchesStatus = statusFilter === 'all' || doc.status === statusFilter;
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        doc.name.toLowerCase().includes(q) || doc.spec.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [doctors, statusFilter, searchQuery]);

  const handleEdit = (doc: DoctorItem) => {
    setEditingDoctor(doc);
    setDrawerOpen(true);
  };

  const handleAdd = () => {
    setEditingDoctor(null);
    setDrawerOpen(true);
  };

  const statusVariantMap = {
    Active: 'success' as const,
    Suspended: 'warning' as const,
    Archived: 'neutral' as const,
  };

  return (
    <AppShell pageTitle="Doctors & schedules">
      <Card>
        {/* Filter bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex flex-wrap items-center gap-3 flex-1">
            <div className="search-box">
              <Search size={16} />
              <input
                className="input-field"
                placeholder="Search doctor or specialty"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search doctors"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | 'Active' | 'Suspended' | 'Archived')}
              className="select-field w-auto text-xs"
              aria-label="Filter by status"
            >
              <option value="all">All statuses</option>
              <option value="Active">Active</option>
              <option value="Suspended">Suspended</option>
              <option value="Archived">Archived</option>
            </select>
          </div>

          <Button variant="primary" onClick={handleAdd}>
            <UserPlus size={16} className="mr-1 inline-block" />
            Add doctor
          </Button>
        </div>

        {/* Doctors Table */}
        {filteredDoctors.length > 0 ? (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Doctor</TableHead>
                  <TableHead>Room</TableHead>
                  <TableHead>Fee</TableHead>
                  <TableHead>Schedule</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredDoctors.map((doc) => (
                  <TableRow key={doc.id}>
                    <TableCell>
                      <div className="font-semibold text-[#0B0F17]">{doc.name}</div>
                      <div className="text-xs text-[#5B6670]">{doc.spec}</div>
                    </TableCell>
                    <TableCell className="text-[#0B0F17]">{doc.room}</TableCell>
                    <TableCell className="font-medium text-[#0B0F17]">
                      ₹{doc.fee.toLocaleString('en-IN')}
                    </TableCell>
                    <TableCell className="text-xs text-[#5B6670]">
                      {doc.days} · {doc.slot}-min slots
                    </TableCell>
                    <TableCell>
                      <StatusBadge
                        variant={statusVariantMap[doc.status]}
                        label={doc.status}
                      />
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => setViewingDoctor(doc)}
                          className="icon-button"
                          title={`View details for ${doc.name}`}
                          aria-label={`View details for ${doc.name}`}
                        >
                          <Eye size={15} />
                        </button>
                        <button
                          onClick={() => handleEdit(doc)}
                          className="icon-button"
                          title={`Edit ${doc.name}`}
                          aria-label={`Edit ${doc.name}`}
                        >
                          <Pencil size={15} />
                        </button>
                        {doc.status !== 'Archived' && (
                          <button
                            onClick={() => toggleDoctorStatus(doc.id)}
                            className="icon-button"
                            title={doc.status === 'Active' ? 'Suspend doctor' : 'Activate doctor'}
                            aria-label={doc.status === 'Active' ? 'Suspend doctor' : 'Activate doctor'}
                          >
                            {doc.status === 'Active' ? <Pause size={15} /> : <Play size={15} />}
                          </button>
                        )}
                        <button
                          onClick={() => setArchivingDoctor(doc)}
                          className="icon-button text-[#DC2626]"
                          title={`Archive ${doc.name}`}
                          aria-label={`Archive ${doc.name}`}
                        >
                          <Archive size={15} />
                        </button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <EmptyState
            title="No doctors found"
            message="Check the spelling or clear the status filter."
            actionLabel="Reset filters"
            onAction={() => {
              setSearchQuery('');
              setStatusFilter('all');
            }}
          />
        )}
      </Card>

      {/* Modals & Drawers */}
      <DoctorDrawer
        open={drawerOpen}
        doctor={editingDoctor}
        onClose={() => setDrawerOpen(false)}
      />
      <DoctorViewDrawer
        open={!!viewingDoctor}
        doctor={viewingDoctor}
        onClose={() => setViewingDoctor(null)}
        onEdit={(doc) => handleEdit(doc)}
      />
      <ArchiveDoctorModal
        open={!!archivingDoctor}
        doctor={archivingDoctor}
        onClose={() => setArchivingDoctor(null)}
      />
    </AppShell>
  );
}
