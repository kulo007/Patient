'use client';

import React, { useState, useEffect } from 'react';
import { Network, Plus, Search, Pencil, Eye, Trash2, CheckCircle2 } from 'lucide-react';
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
import { DepartmentItem } from '@/src/types/hospital';
import { CatalogService } from '@/src/services/catalog.service';

const INITIAL_DEPTS: DepartmentItem[] = [
  { id: 'dept-1', name: 'Cardiology & Cardiovascular Sciences', code: 'CARD', headDoctor: 'Dr. Priya Raman', doctorCount: 3, status: 'ACTIVE' },
  { id: 'dept-2', name: 'Internal & General Medicine', code: 'GMED', headDoctor: 'Dr. Karthik Subramanian', doctorCount: 4, status: 'ACTIVE' },
  { id: 'dept-3', name: 'Pediatrics & Neonatal Care', code: 'PED', headDoctor: 'Dr. Neha Gupta', doctorCount: 2, status: 'ACTIVE' },
  { id: 'dept-4', name: 'Orthopedics & Joint Replacement', code: 'ORTHO', headDoctor: 'Dr. Sameer Khan', doctorCount: 3, status: 'ACTIVE' },
  { id: 'dept-5', name: 'Dermatology & Cosmetology', code: 'DERM', headDoctor: 'Dr. Anand Pillai', doctorCount: 2, status: 'ACTIVE' },
  { id: 'dept-6', name: 'Obstetrics & Gynecology', code: 'OBGYN', headDoctor: 'Dr. Rekha Menon', doctorCount: 2, status: 'ACTIVE' },
  { id: 'dept-7', name: 'Trauma & Emergency Services', code: 'EMERG', headDoctor: 'Dr. Arjun Roy', doctorCount: 5, status: 'ACTIVE' },
];

export default function DepartmentsPage() {
  const { showToast } = useHospital();
  const [departments, setDepartments] = useState<DepartmentItem[]>(INITIAL_DEPTS);
  const [search, setSearch] = useState('');
  
  // Create / Edit modal state
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingDept, setEditingDept] = useState<DepartmentItem | null>(null);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [headDoctor, setHeadDoctor] = useState('');
  const [status, setStatus] = useState<'ACTIVE' | 'INACTIVE'>('ACTIVE');
  const [submitting, setSubmitting] = useState(false);

  // View drawer state
  const [viewingDept, setViewingDept] = useState<DepartmentItem | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const loadDepts = async () => {
      try {
        const res = await CatalogService.listDepartments(undefined, 1, 50, controller.signal);
        if (res && res.items && res.items.length > 0) {
          setDepartments(res.items);
        }
      } catch (err: unknown) {
        if (err instanceof Error && err.name === 'AbortError') return;
      }
    };
    loadDepts();
    return () => {
      controller.abort();
    };
  }, []);

  const openCreate = () => {
    setEditingDept(null);
    setName('');
    setCode('');
    setHeadDoctor('');
    setStatus('ACTIVE');
    setFormModalOpen(true);
  };

  const openEdit = (dept: DepartmentItem) => {
    setEditingDept(dept);
    setName(dept.name);
    setCode(dept.code || '');
    setHeadDoctor(dept.headDoctor || '');
    setStatus(dept.status);
    setFormModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setSubmitting(true);
    if (editingDept) {
      // Edit existing
      const updated: DepartmentItem = {
        ...editingDept,
        name: name.trim(),
        code: code.trim().toUpperCase() || 'DEPT',
        headDoctor: headDoctor.trim() || undefined,
        status,
      };
      setDepartments(departments.map((d) => (d.id === editingDept.id ? updated : d)));
      showToast(`Department ${updated.name} updated successfully`);
      setFormModalOpen(false);
      setSubmitting(false);
    } else {
      // Create new
      const newDept: DepartmentItem = {
        id: `dept-${Date.now()}`,
        name: name.trim(),
        code: code.trim().toUpperCase() || 'DEPT',
        headDoctor: headDoctor.trim() || undefined,
        doctorCount: 0,
        status,
      };

      try {
        await CatalogService.createDepartment({
          name: newDept.name,
          code: newDept.code,
        });
        setDepartments([newDept, ...departments]);
        showToast(`Department ${newDept.name} created and synchronized`);
      } catch {
        setDepartments([newDept, ...departments]);
        showToast(`Department ${newDept.name} created locally`);
      } finally {
        setSubmitting(false);
        setFormModalOpen(false);
      }
    }
  };

  const handleDelete = (id: string, deptName: string) => {
    setDepartments(departments.filter((d) => d.id !== id));
    showToast(`Department ${deptName} archived`);
  };

  const filteredDepts = departments.filter((d) => {
    const q = search.toLowerCase();
    return (
      d.name.toLowerCase().includes(q) ||
      (d.code && d.code.toLowerCase().includes(q)) ||
      (d.headDoctor && d.headDoctor.toLowerCase().includes(q))
    );
  });


  return (
    <AppShell pageTitle="Departments">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex flex-wrap items-center gap-3 flex-1">
            <div className="search-box">
              <Search size={16} />
              <input
                className="input-field"
                placeholder="Search department, code, or HOD"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search departments"
              />
            </div>
          </div>
          <Button variant="primary" onClick={openCreate}>
            <Plus size={16} className="mr-1 inline-block" />
            Add department
          </Button>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Department</TableHead>
                <TableHead>Code</TableHead>
                <TableHead>Head of Department</TableHead>
                <TableHead>Doctors</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredDepts.map((dept) => (
                <TableRow key={dept.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Network size={16} className="text-[#059669] shrink-0" />
                      <span className="font-semibold text-[#0B0F17]">{dept.name}</span>
                    </div>
                  </TableCell>
                  <TableCell className="font-mono text-xs text-[#5B6670]">{dept.code}</TableCell>
                  <TableCell className="text-[#0B0F17]">{dept.headDoctor || '—'}</TableCell>
                  <TableCell className="text-[#0B0F17]">{dept.doctorCount} doctors</TableCell>
                  <TableCell>
                    <StatusBadge variant={dept.status === 'ACTIVE' ? 'success' : 'neutral'} label={dept.status} />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => setViewingDept(dept)}
                        className="icon-button"
                        title={`View ${dept.name}`}
                        aria-label={`View ${dept.name}`}
                      >
                        <Eye size={15} />
                      </button>
                      <button
                        onClick={() => openEdit(dept)}
                        className="icon-button"
                        title={`Edit ${dept.name}`}
                        aria-label={`Edit ${dept.name}`}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        onClick={() => handleDelete(dept.id, dept.name)}
                        className="icon-button text-[#DC2626]"
                        title={`Archive ${dept.name}`}
                        aria-label={`Archive ${dept.name}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* Responsive Create & Edit Dialog */}
      <Dialog
        open={formModalOpen}
        onClose={() => setFormModalOpen(false)}
        title={editingDept ? `Edit ${editingDept.name}` : 'Create clinical department'}
        size="md"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#0B0F17] mb-1">Department title</label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Neurology & Spine"
              autoFocus
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0B0F17] mb-1">Code / abbreviation</label>
            <Input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="e.g. NEURO"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0B0F17] mb-1">Head of Department (HOD)</label>
            <Input
              value={headDoctor}
              onChange={(e) => setHeadDoctor(e.target.value)}
              placeholder="e.g. Dr. Ramesh Chander"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0B0F17] mb-1">Operational status</label>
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
            <Button type="button" variant="secondary" onClick={() => setFormModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={submitting}>
              {submitting ? 'Saving...' : editingDept ? 'Save changes' : 'Create department'}
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Responsive View Details Drawer */}
      <Drawer
        open={!!viewingDept}
        onClose={() => setViewingDept(null)}
        title="Department details"
        size="lg"
      >
        {viewingDept && (
          <div className="space-y-6">
            <div className="p-5 rounded-2xl bg-gradient-to-br from-[#ECFDF5] to-[#F0FDF4] border border-[#A7F3D0] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-[#059669] text-white flex items-center justify-center font-bold text-xl shadow-md">
                  <Network size={28} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-[#0B0F17] m-0">{viewingDept.name}</h3>
                  <p className="text-sm font-mono text-[#059669] m-0">Code: {viewingDept.code}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge variant={viewingDept.status === 'ACTIVE' ? 'success' : 'neutral'} label={viewingDept.status} />
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    const d = viewingDept;
                    setViewingDept(null);
                    openEdit(d);
                  }}
                  icon={<Pencil size={14} />}
                >
                  Edit
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl border border-[#E3E8E5] bg-white space-y-1">
                <span className="text-xs font-semibold uppercase text-[#5B6670]">Head of Department</span>
                <p className="text-base font-semibold text-[#0B0F17] m-0">{viewingDept.headDoctor || 'To be appointed'}</p>
              </div>
              <div className="p-4 rounded-xl border border-[#E3E8E5] bg-white space-y-1">
                <span className="text-xs font-semibold uppercase text-[#5B6670]">Allocated Staff</span>
                <p className="text-base font-semibold text-[#0B0F17] m-0">{viewingDept.doctorCount} Active Physicians</p>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-[#E3E8E5] bg-[#F5F7F6] space-y-3">
              <h4 className="text-sm font-bold text-[#0B0F17] m-0">Clinical Division Capabilities</h4>
              <ul className="text-xs text-[#5B6670] space-y-2 m-0 pl-1 list-none">
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={15} className="text-[#059669] shrink-0" />
                  <span>OPD triage coordination and multi-slot booking enabled.</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={15} className="text-[#059669] shrink-0" />
                  <span>Inpatient ward transfers and cross-department consultations active.</span>
                </li>
              </ul>
            </div>

            <div className="flex justify-end pt-2">
              <Button variant="secondary" onClick={() => setViewingDept(null)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Drawer>
    </AppShell>
  );
}
