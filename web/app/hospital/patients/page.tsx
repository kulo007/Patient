'use client';

import React, { useState, useEffect } from 'react';
import {
  Search,
  Eye,
  Phone,
  Mail,
  Calendar,
  ShieldCheck,
  Activity,
  CheckCircle2,
  AlertCircle,
  MapPin,
  Heart,
  User,
  Clock,
  FileText,
  BadgeCheck,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { AppShell } from '@/src/components/layout/AppShell';
import { Card } from '@/src/components/ui/Card';
import { Button } from '@/src/components/ui/Button';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/src/components/ui/Table';
import { StatusBadge } from '@/src/components/ui/StatusBadge';
import { Drawer } from '@/src/components/ui/Drawer';
import { LoadingState } from '@/src/components/ui/LoadingState';
import { RegisteredPatientItem } from '@/src/types/hospital';
import { OperationsService } from '@/src/services/operations.service';

const INITIAL_PATIENTS: RegisteredPatientItem[] = [
  {
    id: 'pat-1',
    name: 'Meena Raj',
    phone: '+91 98765 43210',
    gender: 'FEMALE',
    bloodGroup: 'B+',
    dob: '1992-04-18',
    email: 'meena.raj@gmail.com',
    medicalId: 'MED-90214',
    abhaId: 'meena.raj@abdm',
    abhaLinked: true,
    address: 'No 45, Anna Salai, Chennai, TN - 600002',
    emergencyContact: '+91 98765 43299 (Spouse - Rajesh)',
    visits: 6,
    lastVisit: 'Today',
    status: 'ACTIVE',
  },
  {
    id: 'pat-2',
    name: 'Arun Kumar',
    phone: '+91 98765 43211',
    gender: 'MALE',
    bloodGroup: 'O+',
    dob: '1988-11-23',
    email: 'arun.k@yahoo.com',
    medicalId: 'MED-78321',
    abhaId: 'arun.k@abdm',
    abhaLinked: true,
    address: 'Flat 3B, Lake View Apts, Velachery, Chennai, TN - 600042',
    emergencyContact: '+91 98765 43288 (Brother - Vignesh)',
    visits: 4,
    lastVisit: 'Today',
    status: 'ACTIVE',
  },
  {
    id: 'pat-3',
    name: 'Fatima Sheikh',
    phone: '+91 98765 43212',
    gender: 'FEMALE',
    bloodGroup: 'A+',
    dob: '1996-07-09',
    email: 'fatima.sheikh@outlook.com',
    medicalId: 'MED-65239',
    abhaId: 'fatima.s@abdm',
    abhaLinked: true,
    address: '12th Cross, Indiranagar, Bangalore, KA - 560038',
    emergencyContact: '+91 98765 43277 (Father - Tariq)',
    visits: 2,
    lastVisit: 'Yesterday',
    status: 'ACTIVE',
  },
  {
    id: 'pat-4',
    name: 'Rohan Iyer',
    phone: '+91 98765 43213',
    gender: 'MALE',
    bloodGroup: 'AB+',
    dob: '1990-02-14',
    email: 'rohan.iyer@gmail.com',
    medicalId: 'MED-54128',
    abhaId: 'rohan.iyer@abdm',
    abhaLinked: true,
    address: 'Plot 7, T Nagar, Chennai, TN - 600017',
    emergencyContact: '+91 98765 43266 (Spouse - Priya)',
    visits: 8,
    lastVisit: 'Today',
    status: 'ACTIVE',
  },
  {
    id: 'pat-5',
    name: 'Lakshmi Devi',
    phone: '+91 98765 43214',
    gender: 'FEMALE',
    bloodGroup: 'O-',
    dob: '1965-09-30',
    email: 'lakshmi.devi@gmail.com',
    medicalId: 'MED-43109',
    abhaId: 'lakshmi.d@abdm',
    abhaLinked: true,
    address: '88 Gandhi Road, Madurai, TN - 625001',
    emergencyContact: '+91 98765 43255 (Son - Karthik)',
    visits: 3,
    lastVisit: '2 days ago',
    status: 'ACTIVE',
  },
  {
    id: 'pat-6',
    name: 'Vikram Singh',
    phone: '+91 98765 43215',
    gender: 'MALE',
    bloodGroup: 'B+',
    dob: '1984-12-05',
    email: 'vikram.singh@gmail.com',
    medicalId: 'MED-32098',
    abhaId: 'vikram.s@abdm',
    abhaLinked: false,
    address: '24 MG Road, Coimbatore, TN - 641001',
    emergencyContact: '+91 98765 43244 (Friend - Rahul)',
    visits: 1,
    lastVisit: '3 days ago',
    status: 'ACTIVE',
  },
];

export default function PatientsPage() {
  const [patients, setPatients] = useState<RegisteredPatientItem[]>(INITIAL_PATIENTS);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');
  const [genderFilter, setGenderFilter] = useState<'ALL' | 'MALE' | 'FEMALE' | 'OTHER'>('ALL');

  // View Details Drawer State (Read-only view)
  const [viewingPatient, setViewingPatient] = useState<RegisteredPatientItem | null>(null);

  const loadPatients = async (showSpinner = false) => {
    if (showSpinner) setLoading(true);
    try {
      const res = await OperationsService.getPatients();
      if (res && res.patients && res.patients.length > 0) {
        setPatients(res.patients);
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.name === 'AbortError') return;
    } finally {
      if (showSpinner) setLoading(false);
    }
  };

  useEffect(() => {
    loadPatients(true);
    // Periodically sync so new patients registered via mobile automatically appear on web
    const interval = setInterval(() => {
      loadPatients(false);
    }, 5000);

    return () => {
      clearInterval(interval);
    };
  }, []);

  const calculateAge = (dobString?: string) => {
    if (!dobString) return null;
    const parts = dobString.split('-');
    if (parts.length >= 1) {
      const birthYear = parseInt(parts[0], 10);
      if (!isNaN(birthYear) && birthYear > 1900 && birthYear <= 2026) {
        return Math.max(0, 2026 - birthYear);
      }
    }
    return null;
  };

  const filtered = patients.filter((p) => {
    const q = search.toLowerCase();
    const matchesSearch =
      p.name.toLowerCase().includes(q) ||
      p.phone.includes(q) ||
      (p.abhaId && p.abhaId.toLowerCase().includes(q)) ||
      (p.medicalId && p.medicalId.toLowerCase().includes(q)) ||
      (p.email && p.email.toLowerCase().includes(q));

    const matchesStatus = statusFilter === 'ALL' || p.status === statusFilter;
    const matchesGender = genderFilter === 'ALL' || p.gender === genderFilter;

    return matchesSearch && matchesStatus && matchesGender;
  });

  return (
    <AppShell pageTitle="Patient Directory (View Only)">
      <Card>
        {/* Top Controls: Search and Filters */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex flex-wrap items-center gap-3 flex-1">
            <div className="search-box min-w-[280px]">
              <Search size={16} />
              <input
                className="input-field"
                placeholder="Search by name, mobile, ABHA, medical ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search patients"
              />
            </div>

            {/* Gender filter */}
            <select
              className="h-9 px-3 text-xs font-medium rounded-lg border border-[#E3E8E5] bg-white text-[#0B0F17] focus:outline-none focus:border-[#059669]"
              value={genderFilter}
              onChange={(e) => setGenderFilter(e.target.value as any)}
              aria-label="Filter by gender"
            >
              <option value="ALL">All Genders</option>
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
              <option value="OTHER">Other</option>
            </select>

            {/* Status filter */}
            <select
              className="h-9 px-3 text-xs font-medium rounded-lg border border-[#E3E8E5] bg-white text-[#0B0F17] focus:outline-none focus:border-[#059669]"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              aria-label="Filter by status"
            >
              <option value="ALL">All Status</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              onClick={() => loadPatients(true)}
              title="Synchronize patient list with mobile app & server"
            >
              <RefreshCw size={14} className="mr-1.5 inline-block" />
              Refresh
            </Button>
          </div>
        </div>

        {/* Directory Table */}
        {loading ? (
          <LoadingState message="Synchronizing patient directory..." />
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Patient & Medical ID</TableHead>
                  <TableHead>Phone / Mobile</TableHead>
                  <TableHead>Gender / Blood</TableHead>
                  <TableHead>Date of Birth / Age</TableHead>
                  <TableHead>ABHA Account</TableHead>
                  <TableHead>Visits</TableHead>
                  <TableHead>Last Visit</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((pt) => {
                  const age = calculateAge(pt.dob);
                  return (
                    <TableRow key={pt.id} className="hover:bg-[#F9FBFA] transition-colors">
                      <TableCell>
                        <div className="flex items-center gap-2.5">
                          <div className="w-9 h-9 rounded-full bg-[#ECFDF5] text-[#059669] flex items-center justify-center font-bold text-xs shrink-0 border border-[#A7F3D0]">
                            {pt.name[0]}
                          </div>
                          <div>
                            <div className="font-semibold text-[#0B0F17]">{pt.name}</div>
                            <div className="text-[11px] font-mono text-[#5B6670]">
                              {pt.medicalId || `PID-${pt.id.slice(0, 8)}`}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-[#0B0F17] font-medium">{pt.phone}</TableCell>
                      <TableCell className="text-xs text-[#5B6670]">
                        <span className="font-medium text-[#0B0F17]">{pt.gender}</span> · {pt.bloodGroup}
                      </TableCell>
                      <TableCell className="text-xs text-[#5B6670]">
                        {pt.dob ? (
                          <div>
                            <span className="text-[#0B0F17] font-medium">{pt.dob}</span>
                            {age !== null && <span className="ml-1 text-[#5B6670]">({age} yrs)</span>}
                          </div>
                        ) : (
                          '—'
                        )}
                      </TableCell>
                      <TableCell>
                        {pt.abhaId ? (
                          <div className="flex items-center gap-1.5">
                            <BadgeCheck size={14} className="text-[#059669] shrink-0" />
                            <span className="font-mono text-xs text-[#0B0F17]">{pt.abhaId}</span>
                          </div>
                        ) : (
                          <span className="text-xs text-[#9CA3AF] italic">Not linked</span>
                        )}
                      </TableCell>
                      <TableCell className="font-medium text-[#0B0F17]">{pt.visits} encounters</TableCell>
                      <TableCell className="text-xs text-[#5B6670]">{pt.lastVisit}</TableCell>
                      <TableCell>
                        <StatusBadge variant={pt.status === 'ACTIVE' ? 'success' : 'neutral'} label={pt.status} />
                      </TableCell>
                      <TableCell className="text-right">
                        <button
                          onClick={() => setViewingPatient(pt)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#CFE6DB] bg-white text-[#0B7A56] hover:bg-[#E3F5EC] hover:border-[#0B7A56] text-xs font-semibold transition-all shadow-sm"
                          title={`View ${pt.name} details`}
                          aria-label={`View ${pt.name} details`}
                        >
                          <Eye size={14} />
                          <span>View</span>
                        </button>
                      </TableCell>
                    </TableRow>
                  );
                })}
                {filtered.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-8 text-sm text-[#5B6670]">
                      No patients found matching current filters.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        )}
      </Card>

      {/* View Details Drawer (Read-Only: Personal, Mobile Profile, Medical Details) */}
      <Drawer
        open={!!viewingPatient}
        onClose={() => setViewingPatient(null)}
        title="Patient Profile & Details"
        size="lg"
      >
        {viewingPatient && (
          <div className="space-y-6">
            {/* Header Badge */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-[#ECFDF5] to-[#F0FDF4] border border-[#A7F3D0] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-[#059669] text-white flex items-center justify-center font-bold text-2xl shadow-md border-2 border-white">
                  {viewingPatient.name[0]}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-[#0B0F17] m-0">{viewingPatient.name}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-white text-[#059669] border border-[#A7F3D0]">
                      {viewingPatient.medicalId || `PID-${viewingPatient.id.slice(0, 8)}`}
                    </span>
                    <StatusBadge variant={viewingPatient.status === 'ACTIVE' ? 'success' : 'neutral'} label={viewingPatient.status} />
                  </div>
                </div>
              </div>

              <div className="text-right">
                <span className="text-xs font-semibold uppercase text-[#5B6670] block">Total Visits</span>
                <span className="text-lg font-bold text-[#059669]">{viewingPatient.visits} encounters</span>
              </div>
            </div>

            {/* Section 1: Personal & Identification Details */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#5B6670] mb-3 flex items-center gap-1.5">
                <User size={14} className="text-[#059669]" /> Personal & Identification
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl border border-[#E3E8E5] bg-white">
                  <span className="text-[11px] font-semibold uppercase text-[#5B6670] block mb-1">Full Name</span>
                  <p className="text-sm font-semibold text-[#0B0F17] m-0">{viewingPatient.name}</p>
                </div>
                <div className="p-3.5 rounded-xl border border-[#E3E8E5] bg-white">
                  <span className="text-[11px] font-semibold uppercase text-[#5B6670] block mb-1">Gender</span>
                  <p className="text-sm font-semibold text-[#0B0F17] m-0">{viewingPatient.gender}</p>
                </div>
                <div className="p-3.5 rounded-xl border border-[#E3E8E5] bg-white">
                  <span className="text-[11px] font-semibold uppercase text-[#5B6670] block mb-1">Date of Birth & Age</span>
                  <p className="text-sm font-semibold text-[#0B0F17] m-0">
                    {viewingPatient.dob || 'Not provided'}
                    {calculateAge(viewingPatient.dob) !== null && (
                      <span className="text-xs font-normal text-[#5B6670] ml-1">
                        ({calculateAge(viewingPatient.dob)} years old)
                      </span>
                    )}
                  </p>
                </div>
              </div>
            </div>

            {/* Section 2: Contact & Emergency Information */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#5B6670] mb-3 flex items-center gap-1.5">
                <Phone size={14} className="text-[#059669]" /> Contact & Emergency Details
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl border border-[#E3E8E5] bg-white flex items-start gap-3">
                  <Phone size={16} className="text-[#059669] mt-0.5 shrink-0" />
                  <div>
                    <span className="text-[11px] font-semibold uppercase text-[#5B6670] block">Mobile Number</span>
                    <p className="text-sm font-semibold text-[#0B0F17] m-0">{viewingPatient.phone}</p>
                  </div>
                </div>
                <div className="p-3.5 rounded-xl border border-[#E3E8E5] bg-white flex items-start gap-3">
                  <Mail size={16} className="text-[#059669] mt-0.5 shrink-0" />
                  <div>
                    <span className="text-[11px] font-semibold uppercase text-[#5B6670] block">Email Address</span>
                    <p className="text-sm font-semibold text-[#0B0F17] m-0">{viewingPatient.email || 'Not registered'}</p>
                  </div>
                </div>
                <div className="p-3.5 rounded-xl border border-[#E3E8E5] bg-white flex items-start gap-3 sm:col-span-2">
                  <MapPin size={16} className="text-[#059669] mt-0.5 shrink-0" />
                  <div>
                    <span className="text-[11px] font-semibold uppercase text-[#5B6670] block">Residential Address</span>
                    <p className="text-sm font-medium text-[#0B0F17] m-0">
                      {viewingPatient.address || 'Address registered via Mobile Patient Portal'}
                    </p>
                  </div>
                </div>
                {viewingPatient.emergencyContact && (
                  <div className="p-3.5 rounded-xl border border-[#FDE68A] bg-[#FEFDF2] flex items-start gap-3 sm:col-span-2">
                    <AlertCircle size={16} className="text-[#D97706] mt-0.5 shrink-0" />
                    <div>
                      <span className="text-[11px] font-semibold uppercase text-[#92400E] block">Emergency Contact</span>
                      <p className="text-sm font-bold text-[#78350F] m-0">{viewingPatient.emergencyContact}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Section 3: Clinical & Medical Profile */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#5B6670] mb-3 flex items-center gap-1.5">
                <Heart size={14} className="text-[#059669]" /> Clinical & Medical Profile
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl border border-[#E3E8E5] bg-white">
                  <span className="text-[11px] font-semibold uppercase text-[#5B6670] block mb-1">Blood Group</span>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-[#EF4444] inline-block"></span>
                    <span className="text-base font-bold text-[#0B0F17]">{viewingPatient.bloodGroup || 'Unknown'}</span>
                  </div>
                </div>
                <div className="p-3.5 rounded-xl border border-[#E3E8E5] bg-white">
                  <span className="text-[11px] font-semibold uppercase text-[#5B6670] block mb-1">Last Hospital Visit</span>
                  <p className="text-sm font-semibold text-[#0B0F17] m-0 flex items-center gap-1.5">
                    <Clock size={14} className="text-[#5B6670]" />
                    {viewingPatient.lastVisit}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl border border-[#E3E8E5] bg-white">
                  <span className="text-[11px] font-semibold uppercase text-[#5B6670] block mb-1">OPD Encounters</span>
                  <p className="text-sm font-semibold text-[#0B0F17] m-0">{viewingPatient.visits} recorded sessions</p>
                </div>
              </div>
            </div>

            {/* Section 4: ABHA / ABDM Digital Health Identity */}
            <div className="p-4 rounded-xl border border-[#CFE6DB] bg-[#F6FBF8] space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-[#0B0F17] m-0 flex items-center gap-2">
                  <ShieldCheck size={16} className="text-[#059669]" />
                  Ayushman Bharat Health Account (ABHA)
                </h4>
                {viewingPatient.abhaId ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0]">
                    <CheckCircle2 size={12} /> Linked
                  </span>
                ) : (
                  <span className="text-xs text-[#6B7280]">Unlinked</span>
                )}
              </div>

              <div className="text-xs space-y-1 text-[#4B5F59]">
                <div>
                  <span className="font-semibold text-[#1F2D2A]">ABHA Address: </span>
                  <span className="font-mono text-[#059669] font-medium">{viewingPatient.abhaId || 'Not connected'}</span>
                </div>
                <p className="text-[11px] text-[#6B7280] m-0 pt-1">
                  Enables digital access to diagnostic lab reports, teleconsultation summaries, and encrypted health lockers under ABDM standards.
                </p>
              </div>
            </div>

            {/* Drawer Footer Actions */}
            <div className="flex justify-end pt-3 border-t border-[#E3E8E5]">
              <Button variant="secondary" onClick={() => setViewingPatient(null)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Drawer>
    </AppShell>
  );
}
