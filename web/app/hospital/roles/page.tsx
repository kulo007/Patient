'use client';

import React, { useState } from 'react';
import { UserPlus, Search, Pencil, Eye, Trash2, CheckCircle2, ShieldCheck, Mail, Building2, Calendar } from 'lucide-react';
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
import { StaffRoleItem } from '@/src/types/hospital';

const INITIAL_STAFF: StaffRoleItem[] = [
  { id: 'staff-1', name: 'Asha Nair', email: 'asha.nair@sunrisehospital.in', role: 'HOSPITAL_ADMIN', department: 'Administration', permissionsCount: 28, status: 'ACTIVE', joinedDate: 'Jan 2024' },
  { id: 'staff-2', name: 'Dr. Priya Raman', email: 'priya.raman@sunrisehospital.in', role: 'CHIEF_MEDICAL_OFFICER', department: 'Cardiology', permissionsCount: 22, status: 'ACTIVE', joinedDate: 'Mar 2024' },
  { id: 'staff-3', name: 'Kavitha Sundaram', email: 'kavitha.s@sunrisehospital.in', role: 'OPD_RECEPTIONIST', department: 'Front Desk', permissionsCount: 8, status: 'ACTIVE', joinedDate: 'Jul 2024' },
  { id: 'staff-4', name: 'Manoj Pillai', email: 'manoj.p@sunrisehospital.in', role: 'TRIAGE_COORDINATOR', department: 'Emergency Trauma', permissionsCount: 14, status: 'ACTIVE', joinedDate: 'Sep 2024' },
  { id: 'staff-5', name: 'Deepa Krishnan', email: 'deepa.k@sunrisehospital.in', role: 'PHARMACY_MANAGER', department: 'Pharmacy & Stock', permissionsCount: 11, status: 'ACTIVE', joinedDate: 'Nov 2024' },
];

export default function StaffRolesPage() {
  const { showToast } = useHospital();
  const [staff, setStaff] = useState<StaffRoleItem[]>(INITIAL_STAFF);
  const [search, setSearch] = useState('');

  // Dialog state (Invite / Edit)
  const [modalOpen, setModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<StaffRoleItem | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('OPD_RECEPTIONIST');
  const [department, setDepartment] = useState('Front Desk');
  const [status, setStatus] = useState<'ACTIVE' | 'PENDING' | 'REVOKED'>('ACTIVE');

  // Drawer state (View Details)
  const [viewingStaff, setViewingStaff] = useState<StaffRoleItem | null>(null);

  const filtered = staff.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase()) ||
      s.role.toLowerCase().includes(search.toLowerCase()) ||
      s.department.toLowerCase().includes(search.toLowerCase())
  );

  const openCreate = () => {
    setEditingStaff(null);
    setName('');
    setEmail('');
    setRole('OPD_RECEPTIONIST');
    setDepartment('Front Desk');
    setStatus('PENDING');
    setModalOpen(true);
  };

  const openEdit = (s: StaffRoleItem) => {
    setEditingStaff(s);
    setName(s.name);
    setEmail(s.email);
    setRole(s.role);
    setDepartment(s.department);
    setStatus(s.status);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;

    if (editingStaff) {
      const updated: StaffRoleItem = {
        ...editingStaff,
        name: name.trim(),
        email: email.trim(),
        role,
        department,
        status,
      };
      setStaff(staff.map((s) => (s.id === editingStaff.id ? updated : s)));
      showToast(`Staff profile for ${updated.name} updated`);
    } else {
      const newStaff: StaffRoleItem = {
        id: `staff-${Date.now()}`,
        name: name.trim(),
        email: email.trim(),
        role,
        department,
        permissionsCount: 8,
        status: 'PENDING',
        joinedDate: 'Just now',
      };
      setStaff([newStaff, ...staff]);
      showToast(`Invitation sent to ${newStaff.email}`);
    }


    setName('');
    setEmail('');
    setModalOpen(false);
  };

  const handleDelete = (id: string, staffName: string) => {
    setStaff(staff.filter((s) => s.id !== id));
    showToast(`Staff access revoked for ${staffName}`);
  };

  return (
    <AppShell pageTitle="Staff & roles">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3 flex-1">
            <div className="search-box">
              <Search size={16} />
              <input
                className="input-field"
                placeholder="Search staff by name, email, department or role"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search staff"
              />
            </div>
          </div>
          <Button variant="primary" onClick={openCreate}>
            <UserPlus size={16} className="mr-1 inline-block" />
            Invite staff member
          </Button>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Staff Member</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Permissions</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((s) => (
                <TableRow key={s.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-[#ECFDF5] text-[#059669] flex items-center justify-center font-bold text-xs shrink-0">
                        {s.name[0]}
                      </div>
                      <div>
                        <div className="font-semibold text-[#0B0F17]">{s.name}</div>
                        <div className="text-xs text-[#5B6670]">{s.email}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="font-mono text-xs font-semibold text-[#0B0F17]">
                      {s.role.replace(/_/g, ' ')}
                    </span>
                  </TableCell>
                  <TableCell className="text-[#0B0F17]">{s.department}</TableCell>
                  <TableCell className="text-[#5B6670]">{s.permissionsCount} grants</TableCell>
                  <TableCell>
                    <StatusBadge
                      variant={s.status === 'ACTIVE' ? 'success' : s.status === 'PENDING' ? 'warning' : 'neutral'}
                      label={s.status}
                    />
                  </TableCell>
                  <TableCell className="text-xs text-[#5B6670]">{s.joinedDate}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => setViewingStaff(s)}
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
                        title={`Revoke access for ${s.name}`}
                        aria-label={`Revoke access for ${s.name}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-6 text-sm text-[#5B6670]">
                    No staff members found matching &quot;{search}&quot;
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* Responsive Invite / Edit Dialog */}
      <Dialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingStaff ? `Edit staff: ${editingStaff.name}` : 'Invite hospital staff member'}
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#0B0F17] mb-1">Staff full name</label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Ramesh Varma"
                autoFocus
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B0F17] mb-1">Work email address</label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. ramesh.v@sunrisehospital.in"
                required
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#0B0F17] mb-1">Designated role</label>
              <Select value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="OPD_RECEPTIONIST">OPD Receptionist</option>
                <option value="HOSPITAL_ADMIN">Hospital Administrator</option>
                <option value="CHIEF_MEDICAL_OFFICER">Chief Medical Officer (CMO)</option>
                <option value="TRIAGE_COORDINATOR">Triage Coordinator</option>
                <option value="PHARMACY_MANAGER">Pharmacy Manager</option>
                <option value="BILLING_EXECUTIVE">Billing Executive</option>
              </Select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B0F17] mb-1">Department</label>
              <Select value={department} onChange={(e) => setDepartment(e.target.value)}>
                <option value="Front Desk">Front Desk</option>
                <option value="Administration">Administration</option>
                <option value="Cardiology">Cardiology</option>
                <option value="Emergency Trauma">Emergency Trauma</option>
                <option value="Pharmacy & Stock">Pharmacy & Stock</option>
                <option value="Accounts & Finance">Accounts & Finance</option>
              </Select>
            </div>
          </div>
          {editingStaff && (
            <div>
              <label className="block text-xs font-semibold text-[#0B0F17] mb-1">Account Status</label>
              <Select value={status} onChange={(e) => setStatus(e.target.value as 'ACTIVE' | 'PENDING' | 'REVOKED')}>
                <option value="ACTIVE">ACTIVE</option>
                <option value="PENDING">PENDING INVITATION</option>
                <option value="REVOKED">REVOKED / SUSPENDED</option>
              </Select>
            </div>
          )}
          <div className="flex justify-end gap-2 pt-3 border-t border-[#E3E8E5]">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              {editingStaff ? 'Save changes' : 'Send invitation'}
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Responsive View Details Drawer */}
      <Drawer
        open={!!viewingStaff}
        onClose={() => setViewingStaff(null)}
        title="Staff member credentials"
        size="lg"
      >
        {viewingStaff && (
          <div className="space-y-6">
            <div className="p-5 rounded-2xl bg-gradient-to-br from-[#ECFDF5] to-[#F0FDF4] border border-[#A7F3D0] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-[#059669] text-white flex items-center justify-center font-bold text-xl shadow-md">
                  {viewingStaff.name[0]}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-[#0B0F17] m-0">{viewingStaff.name}</h3>
                  <p className="text-sm font-semibold text-[#059669] m-0">{viewingStaff.role.replace(/_/g, ' ')}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge
                  variant={viewingStaff.status === 'ACTIVE' ? 'success' : viewingStaff.status === 'PENDING' ? 'warning' : 'neutral'}
                  label={viewingStaff.status}
                />
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    const st = viewingStaff;
                    setViewingStaff(null);
                    openEdit(st);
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
                  <Mail size={14} className="text-[#059669]" /> Email
                </span>
                <p className="text-sm font-semibold text-[#0B0F17] m-0 truncate">{viewingStaff.email}</p>
              </div>
              <div className="p-4 rounded-xl border border-[#E3E8E5] bg-white space-y-1">
                <span className="text-xs font-semibold uppercase text-[#5B6670] flex items-center gap-1.5">
                  <Building2 size={14} className="text-[#059669]" /> Department
                </span>
                <p className="text-sm font-semibold text-[#0B0F17] m-0">{viewingStaff.department}</p>
              </div>
              <div className="p-4 rounded-xl border border-[#E3E8E5] bg-white space-y-1">
                <span className="text-xs font-semibold uppercase text-[#5B6670] flex items-center gap-1.5">
                  <Calendar size={14} className="text-[#059669]" /> Joined Date
                </span>
                <p className="text-sm font-semibold text-[#0B0F17] m-0">{viewingStaff.joinedDate}</p>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-[#E3E8E5] bg-[#F5F7F6] space-y-3">
              <h4 className="text-sm font-bold text-[#0B0F17] m-0 flex items-center gap-2">
                <ShieldCheck size={16} className="text-[#059669]" />
                Assigned RBAC Security Permissions ({viewingStaff.permissionsCount} Policies)
              </h4>
              <ul className="text-xs text-[#5B6670] space-y-2 m-0 pl-1 list-none">
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={15} className="text-[#059669] shrink-0" />
                  <span>Hospital tenant operations access with ABAC & OAuth2 verification.</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={15} className="text-[#059669] shrink-0" />
                  <span>Two-factor SMS OTP authentication and audit-logged clinical actions.</span>
                </li>
              </ul>
            </div>

            <div className="flex justify-end pt-2">
              <Button variant="secondary" onClick={() => setViewingStaff(null)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Drawer>
    </AppShell>
  );
}
