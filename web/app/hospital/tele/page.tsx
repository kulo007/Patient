'use client';

import React from 'react';
import { Video, VideoOff, Wifi, Clock, ExternalLink } from 'lucide-react';
import { AppShell } from '@/src/components/layout/AppShell';
import { Card } from '@/src/components/ui/Card';
import { Button } from '@/src/components/ui/Button';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/src/components/ui/Table';
import { StatusBadge } from '@/src/components/ui/StatusBadge';
import { useHospital } from '@/src/context/HospitalContext';

export default function TeleconsultationsPage() {
  const { appointments, doctors, showToast } = useHospital();

  const videoAppts = appointments.filter((a) => a.mode === 'Video');

  const getDoctorName = (docId: number) => {
    return doctors.find((d) => d.id === docId)?.name ?? `Doctor #${docId}`;
  };

  const handleLaunchRoom = (apptId: number, pt: string) => {
    showToast(`Launching secure video session with ${pt}`);
  };

  return (
    <AppShell pageTitle="Teleconsultations">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
        <Card>
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#5B6670] font-medium">Video appointments</span>
            <Video size={18} className="text-[#059669]" />
          </div>
          <div className="text-2xl font-bold text-[#0B0F17] mt-2">{videoAppts.length}</div>
          <span className="text-xs text-[#059669] font-medium">Active today</span>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#5B6670] font-medium">WebRTC Media Gateway</span>
            <Wifi size={18} className="text-[#059669]" />
          </div>
          <div className="text-2xl font-bold text-[#0B0F17] mt-2">Operational</div>
          <span className="text-xs text-[#5B6670]">Latency ~24ms (Mumbai Region)</span>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#5B6670] font-medium">Avg Consultation</span>
            <Clock size={18} className="text-[#5B6670]" />
          </div>
          <div className="text-2xl font-bold text-[#0B0F17] mt-2">14.2 min</div>
          <span className="text-xs text-[#5B6670]">Standard slot 15 min</span>
        </Card>
      </div>

      <Card>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-sm font-bold text-[#0B0F17]">Scheduled teleconsultation sessions</h2>
            <p className="text-xs text-[#5B6670] m-0">End-to-end encrypted video encounters with real-time prescription capture.</p>
          </div>
        </div>

        {videoAppts.length > 0 ? (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Time</TableHead>
                  <TableHead>Patient</TableHead>
                  <TableHead>Doctor</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {videoAppts.map((a) => (
                  <TableRow key={a.id}>
                    <TableCell className="font-bold text-[#0B0F17]">{a.time}</TableCell>
                    <TableCell className="font-medium text-[#0B0F17]">{a.pt}</TableCell>
                    <TableCell className="text-[#0B0F17]">{getDoctorName(a.doc)}</TableCell>
                    <TableCell>
                      <StatusBadge
                        variant={
                          a.status === 'Completed'
                            ? 'success'
                            : a.status === 'In progress' || a.status === 'Checked-in'
                            ? 'warning'
                            : a.status === 'Cancelled'
                            ? 'danger'
                            : 'neutral'
                        }
                        label={a.status}
                      />
                    </TableCell>
                    <TableCell className="text-right">
                      {a.status !== 'Completed' && a.status !== 'Cancelled' ? (
                        <Button
                          size="sm"
                          variant="primary"
                          onClick={() => handleLaunchRoom(a.id, a.pt)}
                        >
                          <ExternalLink size={14} className="mr-1 inline-block" />
                          Join room
                        </Button>
                      ) : (
                        <span className="text-xs text-[#5B6670]">Session closed</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <div className="p-8 text-center text-[#5B6670] text-sm">
            <VideoOff size={32} className="mx-auto mb-2 text-[#5B6670]" />
            No video consultations scheduled today.
          </div>
        )}
      </Card>
    </AppShell>
  );
}
