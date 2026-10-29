'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import {
  CalendarCheck,
  ListOrdered,
  Stethoscope,
  BedDouble,
  ClockAlert,
  AlertTriangle,
} from 'lucide-react';
import { AppShell } from '@/src/components/layout/AppShell';
import { KPICard, Card } from '@/src/components/ui/Card';
import { Button } from '@/src/components/ui/Button';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/src/components/ui/Table';
import { ErrorState } from '@/src/components/ui/ErrorState';
import { useHospital } from '@/src/context/HospitalContext';
import { OperationsService } from '@/src/services/operations.service';
import { BookWalkInModal } from '@/src/components/modals/BookWalkInModal';
import { BroadcastDelayModal } from '@/src/components/modals/BroadcastDelayModal';

export default function DashboardPage() {
  const {
    doctors,
    appointments,
    queue,
    beds,
    delay,
    clearDelay,
  } = useHospital();

  const [range, setRange] = useState<7 | 30 | 90>(30);
  const [activeTab, setActiveTab] = useState<'appt' | 'walk'>('appt');
  const [simulateError, setSimulateError] = useState(false);
  const [tooltip, setTooltip] = useState<{ x: number; y: number; text: string } | null>(null);

  const [walkInOpen, setWalkInOpen] = useState(false);
  const [delayModalOpen, setDelayModalOpen] = useState(false);

  // Active doctors & metrics calculation matching EasyMedic Admin.html
  const activeDoctors = doctors.filter((d) => d.status === 'Active');
  const nonCancelledAppts = appointments.filter((a) => a.status !== 'Cancelled');
  const waitingCount = queue.filter((q) => q.st === 'WAITING').length;

  const totalBedsFree = beds.reduce((acc, b) => acc + b.f, 0);
  const totalBedsTotal = beds.reduce((acc, b) => acc + b.t, 0);
  const icuBed = beds[0] ?? { f: 6, t: 20 };

  const avgWaitMin = activeDoctors.length > 0
    ? Math.round((waitingCount * 8 + (delay ? delay.min : 0)) / activeDoctors.length)
    : 0;

  const [backendPoints, setBackendPoints] = useState<{ day: string; volume: number; date: string }[] | null>(null);

  // Fetch volume trends from backend REST API
  useEffect(() => {
    const controller = new AbortController();
    const fetchTrends = async () => {
      try {
        const res = await OperationsService.getVolumeTrends(
          range,
          activeTab === 'walk' ? 'walkin' : 'appt',
          controller.signal,
        );
        if (res && res.data) {
          setBackendPoints(res.data);
        }
      } catch (err: unknown) {
        if (err instanceof Error && err.name === 'AbortError') return;
        // Fallback to deterministic calculation
      }
    };
    fetchTrends();
    return () => {
      controller.abort();
    };
  }, [range, activeTab]);

  // Use backend aggregated data when available, with deterministic fallback
  const seriesData = useMemo(() => {
    if (backendPoints && backendPoints.length > 0) {
      return backendPoints.map((p) => p.volume);
    }
    const n = range === 90 ? 13 : range;
    const k = range === 90 ? 7 : 1;
    const o: number[] = [];
    let seed = activeTab === 'appt' ? 3 : 11;
    const rnd = () => {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };
    for (let i = 0; i < n; i++) {
      const b = activeTab === 'appt' ? 38 : 9;
      o.push(Math.max(1, Math.round(b * k * (0.75 + 0.3 * Math.sin(i / 2.3) * 0.5 + rnd() * 0.35 + (i / n) * 0.12))));
    }
    return o;
  }, [backendPoints, range, activeTab]);

  // Chart coordinates calculation
  const chartW = 720;
  const chartH = 240;
  const margin = 34;
  const maxVal = Math.max(...seriesData) * 1.1;
  const getX = (i: number) => margin + (i * (chartW - margin - 8)) / Math.max(1, seriesData.length - 1);
  const getY = (v: number) => chartH - 24 - (v / maxVal) * (chartH - 40);

  const points = seriesData.map((v, i) => `${getX(i)},${getY(v)}`).join(' ');
  const polygonPoints = `${margin},${chartH - 24} ${points} ${getX(seriesData.length - 1)},${chartH - 24}`;

  if (simulateError) {
    return (
      <AppShell pageTitle="Dashboard">
        <ErrorState
          title="Couldn't load hospital data"
          message="The sample data source is switched off (Simulated Error)."
          onRetry={() => setSimulateError(false)}
        />
      </AppShell>
    );
  }

  return (
    <AppShell pageTitle="Dashboard">
      {/* Broadcast delay banner */}
      {delay && (
        <div className="bg-[#FEF3C7] border border-[#F59E0B] text-[#B45309] px-4 py-3 rounded-xl mb-4 flex items-center justify-between text-sm font-medium">
          <div className="flex items-center gap-2">
            <ClockAlert size={18} />
            <span>Delay notice active: +{delay.min} min, {delay.msg.toLowerCase()}.</span>
          </div>
          <Button size="sm" variant="secondary" onClick={clearDelay}>
            Dismiss
          </Button>
        </div>
      )}

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        <KPICard
          title="Today’s appointments"
          value={String(nonCancelledAppts.length)}
          subtext="+9% vs yesterday"
          trend="up"
          icon={<CalendarCheck size={18} />}
        />
        <KPICard
          title="Patients in queue"
          value={String(waitingCount)}
          subtext={`avg wait ${avgWaitMin} min`}
          trend="neutral"
          icon={<ListOrdered size={18} />}
        />
        <KPICard
          title="Active doctors"
          value={`${activeDoctors.length}/${doctors.length}`}
          subtext="1 suspended"
          trend="neutral"
          icon={<Stethoscope size={18} />}
        />
        <KPICard
          title="Bed capacity"
          value={`${totalBedsFree}/${totalBedsTotal} free`}
          subtext={icuBed.f <= 6 ? 'ICU running low' : 'Stable'}
          trend={icuBed.f <= 6 ? 'down' : 'up'}
          icon={<BedDouble size={18} />}
        />
      </div>

      {/* Charts & Quick Actions 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        {/* Trend Chart (2 Cols) */}
        <Card className="lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
            <div className="flex gap-1 bg-[#F5F7F6] p-1 rounded-lg">
              <button
                onClick={() => setActiveTab('appt')}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
                  activeTab === 'appt' ? 'bg-white text-[#0B0F17] shadow-sm' : 'text-[#5B6670] hover:text-[#0B0F17]'
                }`}
              >
                Appointments
              </button>
              <button
                onClick={() => setActiveTab('walk')}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
                  activeTab === 'walk' ? 'bg-white text-[#0B0F17] shadow-sm' : 'text-[#5B6670] hover:text-[#0B0F17]'
                }`}
              >
                Walk-ins
              </button>
            </div>

            <select
              value={range}
              onChange={(e) => setRange(Number(e.target.value) as 7 | 30 | 90)}
              className="text-xs border border-[#E3E8E5] rounded-lg px-2.5 py-1.5 bg-white text-[#0B0F17] focus:outline-none focus:border-[#059669]"
              aria-label="Date range"
            >
              <option value={7}>Last 7 days</option>
              <option value={30}>Last 30 days</option>
              <option value={90}>Last 90 days</option>
            </select>
          </div>

          {/* SVG Chart */}
          <div
            className="relative mt-2"
            onMouseLeave={() => setTooltip(null)}
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const idx = Math.max(
                0,
                Math.min(seriesData.length - 1, Math.round(((e.clientX - rect.left) / rect.width) * (seriesData.length - 1)))
              );
              setTooltip({
                x: Math.min(e.clientX - rect.left + 8, rect.width - 160),
                y: 10,
                text: `${range === 90 ? 'Week' : 'Day'} ${idx + 1}: ${seriesData[idx]} ${
                  activeTab === 'appt' ? 'appointments' : 'walk-ins'
                }`,
              });
            }}
          >
            <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full h-48 block overflow-visible">
              {[0, 0.5, 1].map((t) => (
                <g key={t}>
                  <line
                    x1={margin}
                    x2={chartW}
                    y1={getY(maxVal * t)}
                    y2={getY(maxVal * t)}
                    stroke="#E3E8E5"
                    strokeWidth="1"
                  />
                  <text x="0" y={getY(maxVal * t) + 4} fontSize="10" fill="#5B6670">
                    {Math.round(maxVal * t)}
                  </text>
                </g>
              ))}
              <polygon points={polygonPoints} fill="#10B981" fillOpacity="0.12" />
              <polyline
                points={points}
                fill="none"
                stroke="#059669"
                strokeWidth="2.2"
                vectorEffect="non-scaling-stroke"
              />
            </svg>

            {tooltip && (
              <div
                style={{ left: `${tooltip.x}px`, top: `${tooltip.y}px` }}
                className="absolute pointer-events-none bg-[#0B0F17] text-white text-xs px-2.5 py-1 rounded-md shadow-md"
              >
                {tooltip.text}
              </div>
            )}
          </div>
        </Card>

        {/* Quick Actions (1 Col) */}
        <Card>
          <h2 className="text-sm font-bold text-[#0B0F17] mb-3">Quick actions</h2>
          <div className="flex flex-col gap-2">
            <Button variant="primary" className="w-full justify-start" onClick={() => setWalkInOpen(true)}>
              Book walk-in
            </Button>
            <Link href="/hospital/queue" className="w-full">
              <Button variant="secondary" className="w-full justify-start">
                Open live queue
              </Button>
            </Link>
            <Button variant="secondary" className="w-full justify-start" onClick={() => setDelayModalOpen(true)}>
              Broadcast delay notice
            </Button>
            <Button variant="secondary" className="w-full justify-start text-[#DC2626]" onClick={() => setSimulateError(true)}>
              Simulate error
            </Button>
          </div>

          {icuBed.f <= 6 && (
            <div className="mt-4 p-3 rounded-xl bg-[#FEE2E2] text-[#DC2626] text-xs flex items-center gap-2 font-medium">
              <AlertTriangle size={16} className="shrink-0" />
              <span>Only {icuBed.f} ICU beds free.</span>
            </div>
          )}
        </Card>
      </div>

      {/* Live Queue Snapshot Card */}
      <Card>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-bold text-[#0B0F17]">Live queue snapshot</h2>
          <Link href="/hospital/queue">
            <Button variant="secondary" size="sm">
              Open dispatcher
            </Button>
          </Link>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Doctor</TableHead>
              <TableHead>Room</TableHead>
              <TableHead>Now serving</TableHead>
              <TableHead>Waiting</TableHead>
              <TableHead>Est. wait</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {activeDoctors
              .filter((d) => queue.some((x) => x.doc === d.id))
              .map((doc) => {
                const curServing = queue.find((x) => x.doc === doc.id && x.st === 'SERVING');
                const docWaitCount = queue.filter((x) => x.doc === doc.id && x.st === 'WAITING').length;
                const docEstWait = docWaitCount * 8 + (delay ? delay.min : 0);

                return (
                  <TableRow key={doc.id}>
                    <TableCell>
                      <div className="font-semibold text-[#0B0F17]">{doc.name}</div>
                      <div className="text-xs text-[#5B6670]">{doc.spec}</div>
                    </TableCell>
                    <TableCell className="text-[#0B0F17]">{doc.room}</TableCell>
                    <TableCell className="font-semibold text-[#059669]">
                      {curServing ? `#${curServing.tok}` : '—'}
                    </TableCell>
                    <TableCell className="text-[#0B0F17]">{docWaitCount}</TableCell>
                    <TableCell className="text-[#5B6670]">{docEstWait} min</TableCell>
                  </TableRow>
                );
              })}
          </TableBody>
        </Table>
      </Card>

      {/* Modals */}
      <BookWalkInModal open={walkInOpen} onClose={() => setWalkInOpen(false)} />
      <BroadcastDelayModal open={delayModalOpen} onClose={() => setDelayModalOpen(false)} />
    </AppShell>
  );
}
