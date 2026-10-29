'use client';

import React from 'react';
import {
  Minus,
  Plus,
  Siren,
  Bed,
  Droplet,
} from 'lucide-react';
import { AppShell } from '@/src/components/layout/AppShell';
import { Card } from '@/src/components/ui/Card';
import { Button } from '@/src/components/ui/Button';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/src/components/ui/Table';
import { StatusBadge } from '@/src/components/ui/StatusBadge';
import { useHospital } from '@/src/context/HospitalContext';

const SOS_STEPS = ['Dispatched', 'En route', 'Arrived', 'Handed over'];

export default function EmergencyPage() {
  const {
    beds,
    blood,
    sos,
    adjustBed,
    adjustBlood,
    advanceSos,
  } = useHospital();

  return (
    <AppShell pageTitle="Emergency & blood bank">
      {/* 2-Column Bed & Blood Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        {/* Bed Availability Card */}
        <Card>
          <div className="flex items-center gap-2 mb-3">
            <Bed size={18} className="text-[#059669]" />
            <h2 className="text-sm font-bold text-[#0B0F17]">Bed availability</h2>
          </div>

          <div className="space-y-3">
            {beds.map((b, i) => (
              <div
                key={b.n}
                className="flex items-center justify-between p-3 rounded-xl border border-[#E3E8E5] bg-white"
              >
                <div>
                  <div className="font-semibold text-sm text-[#0B0F17]">{b.n}</div>
                  <div className="text-xs text-[#5B6670]">
                    {b.f} of {b.t} free
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => adjustBed(i, -1)}
                    className="icon-button"
                    aria-label={`Decrease ${b.n}`}
                  >
                    <Minus size={14} />
                  </button>
                  <span className="w-8 text-center font-bold text-base text-[#0B0F17]">
                    {b.f}
                  </span>
                  <button
                    onClick={() => adjustBed(i, 1)}
                    className="icon-button"
                    aria-label={`Increase ${b.n}`}
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Blood Bank Stock Card */}
        <Card>
          <div className="flex items-center gap-2 mb-3">
            <Droplet size={18} className="text-[#DC2626]" />
            <h2 className="text-sm font-bold text-[#0B0F17]">Blood bank stock (units)</h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {Object.entries(blood).map(([group, units]) => (
              <div
                key={group}
                className="border border-[#E3E8E5] rounded-xl p-2.5 bg-white flex flex-col justify-between"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-[#0B0F17]">{group}</span>
                  {units < 5 && (
                    <StatusBadge variant="danger" label="Low" />
                  )}
                </div>

                <div className="flex items-center justify-between mt-3">
                  <button
                    onClick={() => adjustBlood(group, -1)}
                    className="w-7 h-7 rounded-lg border border-[#E3E8E5] flex items-center justify-center text-[#5B6670] hover:bg-[#F5F7F6]"
                    aria-label={`Decrease ${group}`}
                  >
                    <Minus size={12} />
                  </button>
                  <span className="font-bold text-sm text-[#0B0F17]">{units}</span>
                  <button
                    onClick={() => adjustBlood(group, 1)}
                    className="w-7 h-7 rounded-lg border border-[#E3E8E5] flex items-center justify-center text-[#5B6670] hover:bg-[#F5F7F6]"
                    aria-label={`Increase ${group}`}
                  >
                    <Plus size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Incoming SOS Requests Card */}
      <Card>
        <div className="flex items-center gap-2 mb-3">
          <Siren size={18} className="text-[#DC2626]" />
          <h2 className="text-sm font-bold text-[#0B0F17]">Incoming SOS requests</h2>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Ticket</TableHead>
                <TableHead>Details</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sos.map((ticket) => (
                <TableRow key={ticket.id}>
                  <TableCell className="font-bold text-[#0B0F17]">{ticket.id}</TableCell>
                  <TableCell className="text-[#0B0F17]">{ticket.w}</TableCell>
                  <TableCell>
                    <StatusBadge
                      variant={ticket.s === 3 ? 'success' : 'warning'}
                      label={SOS_STEPS[ticket.s] ?? 'Pending'}
                    />
                  </TableCell>
                  <TableCell className="text-right">
                    {ticket.s < 3 && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => advanceSos(ticket.id)}
                      >
                        Mark {SOS_STEPS[ticket.s + 1]?.toLowerCase()}
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>
    </AppShell>
  );
}
