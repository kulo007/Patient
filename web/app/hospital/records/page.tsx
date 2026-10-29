'use client';

import React, { useState } from 'react';
import { Search, FileText, CheckCircle2, Eye, Plus, Pencil, Trash2, Download, ShieldCheck, User, Stethoscope, Calendar } from 'lucide-react';
import { AppShell } from '@/src/components/layout/AppShell';
import { Card } from '@/src/components/ui/Card';
import { Button } from '@/src/components/ui/Button';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/src/components/ui/Table';
import { StatusBadge } from '@/src/components/ui/StatusBadge';
import { Dialog } from '@/src/components/ui/Dialog';
import { Drawer } from '@/src/components/ui/Drawer';
import { Input } from '@/src/components/ui/Input';
import { Select } from '@/src/components/ui/Select';
import { useHospital } from '@/src/context/HospitalContext';
import { MedicalRecordItem } from '@/src/types/hospital';

const INITIAL_RECORDS: MedicalRecordItem[] = [
  { id: 'rec-1', patientName: 'Meena Raj', patientId: 'PID-90124', doctorName: 'Dr. Priya Raman', category: 'PRESCRIPTION', title: 'Hypertension Follow-up Rx', date: '2026-10-24', fileFormat: 'PDF', fileSize: '142 KB', isAbhaSynced: true },
  { id: 'rec-2', patientName: 'Arun Kumar', patientId: 'PID-90125', doctorName: 'Dr. Karthik Subramanian', category: 'LAB_REPORT', title: 'Complete Blood Count (CBC) & Lipid Panel', date: '2026-10-23', fileFormat: 'PDF', fileSize: '210 KB', isAbhaSynced: true },
  { id: 'rec-3', patientName: 'Fatima Sheikh', patientId: 'PID-90126', doctorName: 'Dr. Neha Gupta', category: 'PRESCRIPTION', title: 'Pediatric Growth & Immunization Chart', date: '2026-10-22', fileFormat: 'PDF', fileSize: '98 KB', isAbhaSynced: true },
  { id: 'rec-4', patientName: 'Rohan Iyer', patientId: 'PID-90127', doctorName: 'Dr. Sameer Khan', category: 'SCAN_IMAGING', title: 'Left Knee MRI Radiology Scan', date: '2026-10-20', fileFormat: 'DICOM', fileSize: '14.8 MB', isAbhaSynced: false },
  { id: 'rec-5', patientName: 'Lakshmi Devi', patientId: 'PID-90128', doctorName: 'Dr. Anand Pillai', category: 'DISCHARGE_SUMMARY', title: 'Inpatient Day Care Discharge Summary', date: '2026-10-18', fileFormat: 'PDF', fileSize: '320 KB', isAbhaSynced: true },
];

export default function MedicalRecordsPage() {
  const { showToast } = useHospital();
  const [records, setRecords] = useState<MedicalRecordItem[]>(INITIAL_RECORDS);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');

  // Dialog state (Create / Edit record metadata)
  const [recordModalOpen, setRecordModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<MedicalRecordItem | null>(null);
  const [patientName, setPatientName] = useState('');
  const [patientId, setPatientId] = useState('');
  const [doctorName, setDoctorName] = useState('');
  const [category, setCategory] = useState<'PRESCRIPTION' | 'LAB_REPORT' | 'DISCHARGE_SUMMARY' | 'SCAN_IMAGING'>('PRESCRIPTION');
  const [title, setTitle] = useState('');

  // Drawer state (View Details)
  const [viewingRecord, setViewingRecord] = useState<MedicalRecordItem | null>(null);

  const filtered = records.filter((r) => {
    const matchesCat = categoryFilter === 'ALL' || r.category === categoryFilter;
    const q = search.toLowerCase();
    const matchesSearch =
      r.patientName.toLowerCase().includes(q) ||
      r.title.toLowerCase().includes(q) ||
      r.patientId.toLowerCase().includes(q) ||
      r.doctorName.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  const openCreate = () => {
    setEditingRecord(null);
    setPatientName('');
    setPatientId(`PID-${Math.floor(10000 + Math.random() * 90000)}`);
    setDoctorName('Dr. Priya Raman');
    setCategory('PRESCRIPTION');
    setTitle('');
    setRecordModalOpen(true);
  };

  const openEdit = (r: MedicalRecordItem) => {
    setEditingRecord(r);
    setPatientName(r.patientName);
    setPatientId(r.patientId);
    setDoctorName(r.doctorName);
    setCategory(r.category);
    setTitle(r.title);
    setRecordModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientName.trim() || !title.trim()) return;

    if (editingRecord) {
      const updated: MedicalRecordItem = {
        ...editingRecord,
        patientName: patientName.trim(),
        patientId: patientId.trim(),
        doctorName: doctorName.trim(),
        category,
        title: title.trim(),
      };
      setRecords(records.map((r) => (r.id === editingRecord.id ? updated : r)));
      showToast(`Record ${updated.title} updated`);
    } else {
      const newRec: MedicalRecordItem = {
        id: `rec-${Date.now()}`,
        patientName: patientName.trim(),
        patientId: patientId.trim(),
        doctorName: doctorName.trim(),
        category,
        title: title.trim(),
        date: new Date().toISOString().split('T')[0],
        fileFormat: 'PDF',
        fileSize: '150 KB',
        isAbhaSynced: true,
      };
      setRecords([newRec, ...records]);
      showToast(`Record ${newRec.title} uploaded & linked`);
    }

    setRecordModalOpen(false);
  };

  const handleDelete = (id: string, titleStr: string) => {
    setRecords(records.filter((r) => r.id !== id));
    showToast(`Record deleted: ${titleStr}`);
  };

  return (
    <AppShell pageTitle="Medical records">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex flex-wrap items-center gap-3 flex-1">
            <div className="search-box">
              <Search size={16} />
              <input
                className="input-field"
                placeholder="Search patient, medical ID, or title"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search records"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="select-field w-auto text-xs"
              aria-label="Filter by category"
            >
              <option value="ALL">All categories</option>
              <option value="PRESCRIPTION">Prescriptions</option>
              <option value="LAB_REPORT">Lab reports</option>
              <option value="DISCHARGE_SUMMARY">Discharge summaries</option>
              <option value="SCAN_IMAGING">Radiology & scans</option>
            </select>
          </div>

          <Button variant="primary" onClick={openCreate}>
            <Plus size={16} className="mr-1 inline-block" />
            Upload record
          </Button>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Patient</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Clinician</TableHead>
                <TableHead>File</TableHead>
                <TableHead>ABDM Sync</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="font-medium text-xs text-[#5B6670]">{r.date}</TableCell>
                  <TableCell>
                    <div className="font-semibold text-[#0B0F17]">{r.patientName}</div>
                    <div className="text-xs font-mono text-[#5B6670]">{r.patientId}</div>
                  </TableCell>
                  <TableCell>
                    <span className="badge badge-neutral text-xs">
                      {r.category.replace('_', ' ')}
                    </span>
                  </TableCell>
                  <TableCell className="font-medium text-[#0B0F17]">
                    <div className="flex items-center gap-2">
                      <FileText size={15} className="text-[#059669] shrink-0" />
                      <span>{r.title}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-[#0B0F17]">{r.doctorName}</TableCell>
                  <TableCell className="text-xs text-[#5B6670]">
                    {r.fileFormat} · {r.fileSize}
                  </TableCell>
                  <TableCell>
                    {r.isAbhaSynced ? (
                      <span className="inline-flex items-center gap-1 text-xs text-[#059669] font-medium">
                        <CheckCircle2 size={14} /> Synced
                      </span>
                    ) : (
                      <StatusBadge variant="neutral" label="Local" />
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => setViewingRecord(r)}
                        className="icon-button"
                        title={`View ${r.title}`}
                        aria-label={`View ${r.title}`}
                      >
                        <Eye size={15} />
                      </button>
                      <button
                        onClick={() => openEdit(r)}
                        className="icon-button"
                        title={`Edit ${r.title}`}
                        aria-label={`Edit ${r.title}`}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        onClick={() => handleDelete(r.id, r.title)}
                        className="icon-button text-[#DC2626]"
                        title={`Delete ${r.title}`}
                        aria-label={`Delete ${r.title}`}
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
                    No medical records found matching &quot;{search}&quot;
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* Responsive Upload / Edit Dialog */}
      <Dialog
        open={recordModalOpen}
        onClose={() => setRecordModalOpen(false)}
        title={editingRecord ? `Edit record: ${editingRecord.title}` : 'Upload electronic medical record'}
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#0B0F17] mb-1">Patient name</label>
              <Input
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                placeholder="e.g. Meena Raj"
                autoFocus
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B0F17] mb-1">Patient MRN / ID</label>
              <Input
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
                placeholder="PID-90124"
                required
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#0B0F17] mb-1">Document Category</label>
              <Select value={category} onChange={(e) => setCategory(e.target.value as 'PRESCRIPTION' | 'LAB_REPORT' | 'DISCHARGE_SUMMARY' | 'SCAN_IMAGING')}>
                <option value="PRESCRIPTION">Prescription</option>
                <option value="LAB_REPORT">Lab Report</option>
                <option value="DISCHARGE_SUMMARY">Discharge Summary</option>
                <option value="SCAN_IMAGING">Radiology & Scan</option>
              </Select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B0F17] mb-1">Authoring Clinician</label>
              <Input
                value={doctorName}
                onChange={(e) => setDoctorName(e.target.value)}
                placeholder="Dr. Priya Raman"
                required
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0B0F17] mb-1">Record title</label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Comprehensive Metabolic Panel (CMP)"
              required
            />
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-[#E3E8E5]">
            <Button type="button" variant="secondary" onClick={() => setRecordModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              {editingRecord ? 'Save changes' : 'Upload & sync record'}
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Responsive View Details Drawer */}
      <Drawer
        open={!!viewingRecord}
        onClose={() => setViewingRecord(null)}
        title="Electronic medical record viewer"
        size="lg"
      >
        {viewingRecord && (
          <div className="space-y-6">
            <div className="p-5 rounded-2xl bg-gradient-to-br from-[#ECFDF5] to-[#F0FDF4] border border-[#A7F3D0] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-[#059669] text-white flex items-center justify-center font-bold text-xl shadow-md">
                  <FileText size={28} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-[#0B0F17] m-0">{viewingRecord.title}</h3>
                  <p className="text-sm font-semibold text-[#059669] m-0">{viewingRecord.category.replace('_', ' ')} · {viewingRecord.fileFormat}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => showToast(`Downloading ${viewingRecord.title} (${viewingRecord.fileFormat})`)}
                  icon={<Download size={14} />}
                >
                  Download
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl border border-[#E3E8E5] bg-white space-y-1">
                <span className="text-xs font-semibold uppercase text-[#5B6670] flex items-center gap-1.5">
                  <User size={14} className="text-[#059669]" /> Patient
                </span>
                <p className="text-sm font-semibold text-[#0B0F17] m-0">{viewingRecord.patientName}</p>
                <p className="text-xs font-mono text-[#5B6670] m-0">{viewingRecord.patientId}</p>
              </div>
              <div className="p-4 rounded-xl border border-[#E3E8E5] bg-white space-y-1">
                <span className="text-xs font-semibold uppercase text-[#5B6670] flex items-center gap-1.5">
                  <Stethoscope size={14} className="text-[#059669]" /> Clinician
                </span>
                <p className="text-sm font-semibold text-[#0B0F17] m-0">{viewingRecord.doctorName}</p>
                <p className="text-xs text-[#5B6670] m-0">Verified Signature</p>
              </div>
              <div className="p-4 rounded-xl border border-[#E3E8E5] bg-white space-y-1">
                <span className="text-xs font-semibold uppercase text-[#5B6670] flex items-center gap-1.5">
                  <Calendar size={14} className="text-[#059669]" /> Date & File
                </span>
                <p className="text-sm font-semibold text-[#0B0F17] m-0">{viewingRecord.date}</p>
                <p className="text-xs text-[#5B6670] m-0">{viewingRecord.fileFormat} ({viewingRecord.fileSize})</p>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-[#E3E8E5] bg-[#F5F7F6] space-y-3">
              <h4 className="text-sm font-bold text-[#0B0F17] m-0 flex items-center gap-2">
                <ShieldCheck size={16} className="text-[#059669]" /> ABDM Compliance & Encryption Audit
              </h4>
              <ul className="text-xs text-[#5B6670] space-y-2 m-0 pl-1 list-none">
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={15} className="text-[#059669] shrink-0" />
                  <span>256-bit AES cryptographic encryption applied at rest and transit.</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={15} className="text-[#059669] shrink-0" />
                  <span>FHIR R4 format validated for cross-hospital interoperability and consent flows.</span>
                </li>
              </ul>
            </div>

            <div className="flex justify-end pt-2">
              <Button variant="secondary" onClick={() => setViewingRecord(null)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Drawer>
    </AppShell>
  );
}
