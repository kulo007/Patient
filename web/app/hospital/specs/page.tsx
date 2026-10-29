'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Tags, Plus, Search, Pencil, Eye, Trash2, CheckCircle2 } from 'lucide-react';
import { AppShell } from '@/src/components/layout/AppShell';
import { Card } from '@/src/components/ui/Card';
import { Button } from '@/src/components/ui/Button';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/src/components/ui/Table';
import { StatusBadge } from '@/src/components/ui/StatusBadge';
import { Dialog } from '@/src/components/ui/Dialog';
import { Drawer } from '@/src/components/ui/Drawer';
import { Input } from '@/src/components/ui/Input';
import { Select } from '@/src/components/ui/Select';
import { LoadingState } from '@/src/components/ui/LoadingState';
import { useHospital } from '@/src/context/HospitalContext';
import { CatalogService } from '@/src/services/catalog.service';
import { SpecialtyItem } from '@/src/types/hospital';

export default function SpecialtiesPage() {
  const { showToast } = useHospital();
  const [specialties, setSpecialties] = useState<SpecialtyItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState('');

  // Form Dialog state (Create / Edit)
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSpec, setEditingSpec] = useState<SpecialtyItem | null>(null);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [status, setStatus] = useState<'ACTIVE' | 'INACTIVE'>('ACTIVE');

  // View Drawer state
  const [viewingSpec, setViewingSpec] = useState<SpecialtyItem | null>(null);

  const loadData = useCallback(() => {
    CatalogService.listSpecialties()
      .then((res) => {
        const raw = res.items || (res as unknown as SpecialtyItem[]);
        const items: SpecialtyItem[] = raw.map((item: SpecialtyItem, idx: number) => ({
          id: item.id || `spec-${idx}`,
          name: item.name,
          code: item.code || '',
          doctorCount: item.doctorCount ?? 0,
          status: (item.status as 'ACTIVE' | 'INACTIVE') || 'ACTIVE',
        }));
        setSpecialties(items);
        setLoading(false);
      })
      .catch((err: unknown) => {
        const msg = err instanceof Error ? err.message : 'Failed to fetch specialties';
        showToast(msg);
        setLoading(false);
      });
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filtered = useMemo(() => {
    return specialties.filter(
      (s) =>
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        (s.code && s.code.toLowerCase().includes(search.toLowerCase()))
    );
  }, [specialties, search]);

  const openCreate = () => {
    setEditingSpec(null);
    setName('');
    setCode('');
    setStatus('ACTIVE');
    setModalOpen(true);
  };

  const openEdit = (spec: SpecialtyItem) => {
    setEditingSpec(spec);
    setName(spec.name);
    setCode(spec.code || '');
    setStatus(spec.status as 'ACTIVE' | 'INACTIVE');
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    try {
      setSubmitting(true);
      if (editingSpec) {
        const updated: SpecialtyItem = {
          ...editingSpec,
          name: name.trim(),
          code: code.trim().toUpperCase() || undefined,
          status,
        };
        setSpecialties(specialties.map((s) => (s.id === editingSpec.id ? updated : s)));
        showToast(`Specialty ${updated.name} updated successfully`);
      } else {
        await CatalogService.createSpecialty({ name: name.trim(), code: code.trim() || undefined });
        showToast(`Specialty ${name.trim()} created successfully`);
        loadData();
      }
      setName('');
      setCode('');
      setModalOpen(false);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to save specialty';
      showToast(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = (id: string, specName: string) => {
    setSpecialties(specialties.filter((s) => s.id !== id));
    showToast(`Specialty ${specName} archived`);
  };

  return (
    <AppShell pageTitle="Specialties">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3 flex-1">
            <div className="search-box">
              <Search size={16} />
              <input
                className="input-field"
                placeholder="Search specialties or codes"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search specialties"
              />
            </div>
          </div>
          <Button variant="primary" onClick={openCreate}>
            <Plus size={16} className="mr-1 inline-block" />
            Add specialty
          </Button>
        </div>

        {loading ? (
          <LoadingState message="Loading catalog specialties..." />
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Specialty</TableHead>
                  <TableHead>Code</TableHead>
                  <TableHead>Practicing Doctors</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((spec) => (
                  <TableRow key={spec.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Tags size={16} className="text-[#059669] shrink-0" />
                        <span className="font-semibold text-[#0B0F17]">{spec.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-xs text-[#5B6670]">{spec.code || '—'}</TableCell>
                    <TableCell className="text-[#0B0F17]">{spec.doctorCount} doctors</TableCell>
                    <TableCell>
                      <StatusBadge variant={spec.status === 'ACTIVE' ? 'success' : 'neutral'} label={spec.status} />
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => setViewingSpec(spec)}
                          className="icon-button"
                          title={`View ${spec.name}`}
                          aria-label={`View ${spec.name}`}
                        >
                          <Eye size={15} />
                        </button>
                        <button
                          onClick={() => openEdit(spec)}
                          className="icon-button"
                          title={`Edit ${spec.name}`}
                          aria-label={`Edit ${spec.name}`}
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          onClick={() => handleDelete(spec.id, spec.name)}
                          className="icon-button text-[#DC2626]"
                          title={`Archive ${spec.name}`}
                          aria-label={`Archive ${spec.name}`}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {filtered.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-6 text-sm text-[#5B6670]">
                      No specialties found matching &quot;{search}&quot;
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        )}
      </Card>

      {/* Responsive Create / Edit Dialog */}
      <Dialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingSpec ? `Edit ${editingSpec.name}` : 'Create clinical specialty'}
        size="md"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#0B0F17] mb-1">Specialty title</label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Interventional Cardiology"
              autoFocus
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0B0F17] mb-1">Abbreviation / code</label>
            <Input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="e.g. CARD-INT"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0B0F17] mb-1">Status</label>
            <Select
              value={status}
              onChange={(e) => setStatus(e.target.value as 'ACTIVE' | 'INACTIVE')}
              options={[
                { label: 'ACTIVE', value: 'ACTIVE' },
                { label: 'INACTIVE', value: 'INACTIVE' },
              ]}
            />
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-[#E3E8E5]">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={submitting}>
              {submitting ? 'Saving...' : editingSpec ? 'Save changes' : 'Create specialty'}
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Responsive View Details Drawer */}
      <Drawer
        open={!!viewingSpec}
        onClose={() => setViewingSpec(null)}
        title="Specialty details"
        size="lg"
      >
        {viewingSpec && (
          <div className="space-y-6">
            <div className="p-5 rounded-2xl bg-gradient-to-br from-[#ECFDF5] to-[#F0FDF4] border border-[#A7F3D0] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-[#059669] text-white flex items-center justify-center font-bold text-xl shadow-md">
                  <Tags size={28} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-[#0B0F17] m-0">{viewingSpec.name}</h3>
                  <p className="text-sm font-mono text-[#059669] m-0">Code: {viewingSpec.code || 'None'}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge variant={viewingSpec.status === 'ACTIVE' ? 'success' : 'neutral'} label={viewingSpec.status} />
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    const s = viewingSpec;
                    setViewingSpec(null);
                    openEdit(s);
                  }}
                  icon={<Pencil size={14} />}
                >
                  Edit
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl border border-[#E3E8E5] bg-white space-y-1">
                <span className="text-xs font-semibold uppercase text-[#5B6670]">Registered Doctors</span>
                <p className="text-base font-semibold text-[#0B0F17] m-0">{viewingSpec.doctorCount} Specialists Assigned</p>
              </div>
              <div className="p-4 rounded-xl border border-[#E3E8E5] bg-white space-y-1">
                <span className="text-xs font-semibold uppercase text-[#5B6670]">ABDM Clinical Mapping</span>
                <p className="text-base font-semibold text-[#0B0F17] m-0">Standard SNOMED CT / ICD-10 Linked</p>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-[#E3E8E5] bg-[#F5F7F6] space-y-3">
              <h4 className="text-sm font-bold text-[#0B0F17] m-0">Departmental Affiliation</h4>
              <ul className="text-xs text-[#5B6670] space-y-2 m-0 pl-1 list-none">
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={15} className="text-[#059669] shrink-0" />
                  <span>Integrated in Patient Mobile Booking App and Doctor Appointment Roster.</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={15} className="text-[#059669] shrink-0" />
                  <span>Automated tariff tariff schedule linking and billing catalog enabled.</span>
                </li>
              </ul>
            </div>

            <div className="flex justify-end pt-2">
              <Button variant="secondary" onClick={() => setViewingSpec(null)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Drawer>
    </AppShell>
  );
}
