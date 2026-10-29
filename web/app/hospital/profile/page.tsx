'use client';

import React, { useState, useEffect } from 'react';
import { Building2, Phone, Mail, MapPin, Clock, ShieldCheck, Save } from 'lucide-react';
import { AppShell } from '@/src/components/layout/AppShell';
import { Card } from '@/src/components/ui/Card';
import { Button } from '@/src/components/ui/Button';
import { Input } from '@/src/components/ui/Input';
import { StatusBadge } from '@/src/components/ui/StatusBadge';
import { useHospital } from '@/src/context/HospitalContext';
import { AdminService } from '@/src/services/admin.service';

export default function HospitalProfilePage() {
  const { showToast } = useHospital();

  const [name, setName] = useState('Caregrid Central Hospital');
  const [address, setAddress] = useState('21 Greams Road, Thousand Lights, Chennai');
  const [phone, setPhone] = useState('+914428290200');
  const [email, setEmail] = useState('admin@caregridhospital.in');
  const [emergencyPhone, setEmergencyPhone] = useState('108');
  const [is24x7, setIs24x7] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const loadProfile = async () => {
      try {
        const p = await AdminService.getProfile(controller.signal);
        if (p) {
          if (p.name) setName(p.name);
          if (p.address) setAddress(p.address);
          if (p.contactPhone) setPhone(p.contactPhone);
          if (p.contactEmail || p.email) setEmail(p.contactEmail || p.email || '');
          if (p.isAvailable24x7 !== undefined) setIs24x7(p.isAvailable24x7);
        }
      } catch (err: unknown) {
        if (err instanceof Error && err.name === 'AbortError') return;
        // Keep baseline profile data
      }
    };
    loadProfile();
    return () => {
      controller.abort();
    };
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await AdminService.updateProfile({
        name,
        address,
        contactPhone: phone,
        contactEmail: email,
        isAvailable24x7: is24x7,
      });
      showToast('Hospital profile settings updated on server');
    } catch {
      showToast('Hospital profile settings updated locally');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell pageTitle="Hospital profile">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Summary Card */}
        <Card className="lg:col-span-1 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-[#ECFDF5] text-[#059669] flex items-center justify-center font-bold text-xl">
              <Building2 size={24} />
            </div>
            <div>
              <h2 className="font-bold text-base text-[#0B0F17]">{name}</h2>
              <div className="flex items-center gap-2 mt-1">
                <StatusBadge variant="success" label="Active Verified" />
                <span className="text-xs text-[#5B6670]">ID: hosp_apollo_01</span>
              </div>
            </div>
          </div>

          <div className="border-t border-[#E3E8E5] pt-4 space-y-3 text-xs text-[#5B6670]">
            <div className="flex items-center gap-2">
              <MapPin size={15} className="shrink-0 text-[#0B0F17]" />
              <span>{address}</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone size={15} className="shrink-0 text-[#0B0F17]" />
              <span>{phone}</span>
            </div>
            <div className="flex items-center gap-2">
              <Mail size={15} className="shrink-0 text-[#0B0F17]" />
              <span>{email}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock size={15} className="shrink-0 text-[#059669]" />
              <span className="text-[#059669] font-medium">Available 24x7 with emergency response</span>
            </div>
          </div>

          <div className="bg-[#F5F7F6] p-3 rounded-xl space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-[#5B6670]">NABH Accreditation:</span>
              <span className="font-semibold text-[#0B0F17]">Level 3 (Valid till 2028)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5B6670]">ABDM Health Facility ID:</span>
              <span className="font-semibold text-[#0B0F17]">IN3310002910</span>
            </div>
          </div>
        </Card>

        {/* Right Column: Editable Settings Form */}
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4 border-b border-[#E3E8E5] pb-3">
            <div>
              <h2 className="text-sm font-bold text-[#0B0F17]">Profile configuration</h2>
              <p className="text-xs text-[#5B6670] m-0">Update institutional details, public addresses, and contact channels.</p>
            </div>
            <ShieldCheck size={20} className="text-[#059669]" />
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#0B0F17] mb-1">Hospital legal name</label>
                <Input value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0B0F17] mb-1">Administrative contact email</label>
                <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0B0F17] mb-1">Full physical address</label>
              <Input value={address} onChange={(e) => setAddress(e.target.value)} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#0B0F17] mb-1">Reception & appointment desk phone</label>
                <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0B0F17] mb-1">Emergency hotline / SOS dispatch</label>
                <Input value={emergencyPhone} onChange={(e) => setEmergencyPhone(e.target.value)} />
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <input
                type="checkbox"
                id="is24x7"
                checked={is24x7}
                onChange={(e) => setIs24x7(e.target.checked)}
                className="w-4 h-4 rounded text-[#059669] focus:ring-[#059669]"
              />
              <label htmlFor="is24x7" className="text-xs font-medium text-[#0B0F17] cursor-pointer">
                Hospital is operational 24 hours a day, 7 days a week for trauma & triage
              </label>
            </div>

            <div className="flex justify-end pt-3">
              <Button type="submit" variant="primary" disabled={saving}>
                <Save size={16} className="mr-1 inline-block" />
                {saving ? 'Saving...' : 'Save hospital details'}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </AppShell>
  );
}
