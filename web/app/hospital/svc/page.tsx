'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { ReceiptText, Plus, Search, Pencil, Eye, Trash2, CheckCircle2, Clock, IndianRupee, Layers } from 'lucide-react';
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
import { TariffItem } from '@/src/types/hospital';

export default function ServicesPage() {
  const { showToast } = useHospital();
  const [services, setServices] = useState<TariffItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState('');

  // Dialog state (Create / Edit)
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSvc, setEditingSvc] = useState<TariffItem | null>(null);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [department, setDepartment] = useState('General Medicine');
  const [mode, setMode] = useState<'IN_PERSON' | 'VIDEO' | 'BOTH'>('BOTH');
  const [fee, setFee] = useState('500');
  const [duration, setDuration] = useState('15');

  // Drawer state (View Details)
  const [viewingSvc, setViewingSvc] = useState<TariffItem | null>(null);

  const loadData = useCallback(() => {
    CatalogService.listServices(search)
      .then((res) => {
        const raw = res.items || (res as unknown as TariffItem[]);
        const items: TariffItem[] = raw.map((item: TariffItem, idx: number) => ({
          id: item.id || `svc-${idx}`,
          name: item.name,
          code: item.code || '',
          department: item.department || 'General Medicine',
          mode: (item.mode as 'IN_PERSON' | 'VIDEO' | 'BOTH') || 'BOTH',
          durationMinutes: item.durationMinutes ?? 15,
          feeMinor: item.feeMinor ?? 50000,
          status: (item.status as 'ACTIVE' | 'INACTIVE') || 'ACTIVE',
        }));
        setServices(items);
        setLoading(false);
      })
      .catch((err: unknown) => {
        const msg = err instanceof Error ? err.message : 'Failed to fetch services';
        showToast(msg);
        setLoading(false);
      });
  }, [search, showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filtered = services.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.code.toLowerCase().includes(search.toLowerCase()) ||
      s.department.toLowerCase().includes(search.toLowerCase())
  );

  const openCreate = () => {
    setEditingSvc(null);
    setName('');
    setCode('');
    setDepartment('General Medicine');
    setMode('BOTH');
    setFee('500');
    setDuration('15');
    setModalOpen(true);
  };

  const openEdit = (s: TariffItem) => {
    setEditingSvc(s);
    setName(s.name);
    setCode(s.code);
    setDepartment(s.department);
    setMode(s.mode);
    setFee(String(Math.round(s.feeMinor / 100)));
    setDuration(String(s.durationMinutes));
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    try {
      setSubmitting(true);
      if (editingSvc) {
        const updated: TariffItem = {
          ...editingSvc,
          name: name.trim(),
          code: code.trim().toUpperCase() || 'SVC',
          department,
          mode,
          feeMinor: Math.round((Number(fee) || 0) * 100),
          durationMinutes: Number(duration) || 15,
        };
        setServices(services.map((item) => (item.id === editingSvc.id ? updated : item)));
        showToast(`Tariff ${updated.name} updated successfully`);
      } else {
        await CatalogService.createService({
          name: name.trim(),
          code: code.trim().toUpperCase() || 'SVC',
          consultationMode: mode,
          durationMinutes: Number(duration) || 15,
          price: Math.round((Number(fee) || 0) * 100),
        });
        showToast(`Service tariff ${name.trim()} added successfully`);
        loadData();
      }
      setName('');
      setCode('');
      setModalOpen(false);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to save service tariff';
      showToast(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = (id: string, svcName: string) => {
    setServices(services.filter((s) => s.id !== id));
    showToast(`Service tariff ${svcName} archived`);
  };

  return (
    <AppShell pageTitle="Services & tariffs">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3 flex-1">
            <div className="search-box">
              <Search size={16} />
              <input
                className="input-field"
                placeholder="Search services or codes"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search services"
              />
            </div>
          </div>
          <Button variant="primary" onClick={openCreate}>
            <Plus size={16} className="mr-1 inline-block" />
            Add service tariff
          </Button>
        </div>

        {loading ? (
          <LoadingState message="Loading catalog tariffs..." />
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Service</TableHead>
                  <TableHead>Code</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Mode</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead>Fee (₹)</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <ReceiptText size={16} className="text-[#059669] shrink-0" />
                        <span className="font-semibold text-[#0B0F17]">{s.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-xs text-[#5B6670]">{s.code}</TableCell>
                    <TableCell className="text-[#0B0F17]">{s.department}</TableCell>
                    <TableCell>
                      <span className="text-xs font-semibold px-2 py-0.5 rounded bg-[#F1F3F2] text-[#0B0F17]">
                        {s.mode === 'BOTH' ? 'In-person & Video' : s.mode === 'VIDEO' ? 'Video only' : 'In-person only'}
                      </span>
                    </TableCell>
                    <TableCell className="text-[#5B6670]">{s.durationMinutes} mins</TableCell>
                    <TableCell className="font-bold text-[#0B0F17]">₹{Math.round(s.feeMinor / 100)}</TableCell>
                    <TableCell>
                      <StatusBadge variant="success" label={s.status} />
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => setViewingSvc(s)}
                          className="icon-button"
                          title={`View ${s.name}`}
                          aria-label={`View ${s.name}`}
                        >
                          <Eye size={15} />
                        </button>
                        <button
                          onClick={() => openEdit(s)}
                          className="icon-button"
                          title={`Edit ${s.name}`}
                          aria-label={`Edit ${s.name}`}
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          onClick={() => handleDelete(s.id, s.name)}
                          className="icon-button text-[#DC2626]"
                          title={`Archive ${s.name}`}
                          aria-label={`Archive ${s.name}`}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {filtered.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-6 text-sm text-[#5B6670]">
                      No services found matching &quot;{search}&quot;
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
        title={editingSvc ? `Edit ${editingSvc.name}` : 'Add hospital service tariff'}
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#0B0F17] mb-1">Service name</label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Cardiology OPD Visit"
              autoFocus
              required
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#0B0F17] mb-1">Service Code</label>
              <Input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="e.g. CARD-01"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B0F17] mb-1">Department</label>
              <Select value={department} onChange={(e) => setDepartment(e.target.value)}>
                <option value="General Medicine">General Medicine</option>
                <option value="Cardiology">Cardiology</option>
                <option value="Pediatrics">Pediatrics</option>
                <option value="Orthopedics">Orthopedics</option>
                <option value="Dermatology">Dermatology</option>
                <option value="Emergency & Trauma">Emergency & Trauma</option>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#0B0F17] mb-1">Consultation Mode</label>
              <Select value={mode} onChange={(e) => setMode(e.target.value as 'IN_PERSON' | 'VIDEO' | 'BOTH')}>
                <option value="BOTH">In-person & Video</option>
                <option value="IN_PERSON">In-person Only</option>
                <option value="VIDEO">Video Teleconsult</option>
              </Select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B0F17] mb-1">Standard Fee (₹)</label>
              <Input type="number" value={fee} onChange={(e) => setFee(e.target.value)} required />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B0F17] mb-1">Duration (minutes)</label>
              <Input type="number" value={duration} onChange={(e) => setDuration(e.target.value)} required />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-[#E3E8E5]">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)} disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={submitting}>
              {submitting ? 'Saving...' : editingSvc ? 'Save changes' : 'Add tariff'}
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Responsive View Details Drawer */}
      <Drawer
        open={!!viewingSvc}
        onClose={() => setViewingSvc(null)}
        title="Service tariff details"
        size="lg"
      >
        {viewingSvc && (
          <div className="space-y-6">
            <div className="p-5 rounded-2xl bg-gradient-to-br from-[#ECFDF5] to-[#F0FDF4] border border-[#A7F3D0] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-[#059669] text-white flex items-center justify-center font-bold text-xl shadow-md">
                  <ReceiptText size={28} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-[#0B0F17] m-0">{viewingSvc.name}</h3>
                  <p className="text-sm font-mono text-[#059669] m-0">Code: {viewingSvc.code}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge variant="success" label={viewingSvc.status} />
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    const s = viewingSvc;
                    setViewingSvc(null);
                    openEdit(s);
                  }}
                  icon={<Pencil size={14} />}
                >
                  Edit
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl border border-[#E3E8E5] bg-white space-y-1">
                <span className="text-xs font-semibold uppercase text-[#5B6670] flex items-center gap-1.5">
                  <Layers size={14} className="text-[#059669]" /> Department
                </span>
                <p className="text-base font-semibold text-[#0B0F17] m-0">{viewingSvc.department}</p>
              </div>
              <div className="p-4 rounded-xl border border-[#E3E8E5] bg-white space-y-1">
                <span className="text-xs font-semibold uppercase text-[#5B6670] flex items-center gap-1.5">
                  <IndianRupee size={14} className="text-[#059669]" /> Standard Tariff
                </span>
                <p className="text-base font-semibold text-[#0B0F17] m-0">₹{Math.round(viewingSvc.feeMinor / 100)}</p>
              </div>
              <div className="p-4 rounded-xl border border-[#E3E8E5] bg-white space-y-1">
                <span className="text-xs font-semibold uppercase text-[#5B6670] flex items-center gap-1.5">
                  <Clock size={14} className="text-[#059669]" /> Slot Duration
                </span>
                <p className="text-base font-semibold text-[#0B0F17] m-0">{viewingSvc.durationMinutes} mins</p>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-[#E3E8E5] bg-[#F5F7F6] space-y-3">
              <h4 className="text-sm font-bold text-[#0B0F17] m-0">Billing & Payment Gateway Integration</h4>
              <ul className="text-xs text-[#5B6670] space-y-2 m-0 pl-1 list-none">
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={15} className="text-[#059669] shrink-0" />
                  <span>Applicable across UPI, Cards, Netbanking, Cash counters, and PM-JAY / ABDM claims.</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={15} className="text-[#059669] shrink-0" />
                  <span>Instant receipt generation and automated GST invoice dispatch.</span>
                </li>
              </ul>
            </div>

            <div className="flex justify-end pt-2">
              <Button variant="secondary" onClick={() => setViewingSvc(null)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Drawer>
    </AppShell>
  );
}
