'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import {
  DoctorItem,
  AppointmentItem,
  QueueTokenItem,
  BedAvailability,
  SOSTicket,
  DelayNotice,
  OperationsSnapshot,
} from '@/src/types/hospital';
import { OperationsService } from '@/src/services/operations.service';

interface HospitalContextType {
  doctors: DoctorItem[];
  appointments: AppointmentItem[];
  queue: QueueTokenItem[];
  beds: BedAvailability[];
  blood: Record<string, number>;
  sos: SOSTicket[];
  delay: DelayNotice | null;
  loading: boolean;
  error: string | null;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  // Mutators connected directly to backend REST APIs
  bookWalkIn: (data: { pt: string; doc: number; time: string; mode: 'In-person' | 'Video' }) => Promise<number>;
  checkInAppointment: (appointmentId: number) => Promise<number>;
  setAppointmentStatus: (id: number, status: AppointmentItem['status'], reason?: string) => Promise<void>;
  callNextToken: (docId: number) => Promise<QueueTokenItem | null>;
  completeToken: (docId: number) => Promise<void>;
  skipToken: (docId: number) => Promise<void>;
  broadcastDelay: (minutes: number, reason: string) => Promise<void>;
  clearDelay: () => Promise<void>;
  addDoctor: (doc: Omit<DoctorItem, 'id' | 'status'>) => Promise<void>;
  updateDoctor: (id: number, doc: Partial<DoctorItem>) => Promise<void>;
  toggleDoctorStatus: (id: number) => Promise<void>;
  archiveDoctor: (id: number) => Promise<void>;
  adjustBed: (index: number, delta: number) => Promise<void>;
  adjustBlood: (group: string, delta: number) => Promise<void>;
  advanceSos: (id: string) => Promise<void>;
  refreshData: () => Promise<void>;
}

const HospitalContext = createContext<HospitalContextType | undefined>(undefined);

// Initial baseline dataset
const INITIAL_DOCS: DoctorItem[] = [
  { id: 1, name: 'Dr. Priya Raman', spec: 'Cardiology', room: 'OPD 4', fee: 800, days: 'Mon–Sat', slot: 15, status: 'Active' },
  { id: 2, name: 'Dr. Karthik Subramanian', spec: 'General Medicine', room: 'OPD 1', fee: 500, days: 'Mon–Sat', slot: 10, status: 'Active' },
  { id: 3, name: 'Dr. Neha Gupta', spec: 'Pediatrics', room: 'OPD 7', fee: 600, days: 'Mon–Fri', slot: 15, status: 'Active' },
  { id: 4, name: 'Dr. Sameer Khan', spec: 'Orthopedics', room: 'OPD 9', fee: 900, days: 'Tue–Sun', slot: 20, status: 'Active' },
  { id: 5, name: 'Dr. Anand Pillai', spec: 'Dermatology', room: 'OPD 12', fee: 700, days: 'Mon–Fri', slot: 15, status: 'Active' },
  { id: 6, name: 'Dr. Rekha Menon', spec: 'Gynecology', room: 'OPD 6', fee: 750, days: 'Mon–Sat', slot: 15, status: 'Suspended' },
];

const INITIAL_PTS = [
  'Meena Raj', 'Arun Kumar', 'Fatima Sheikh', 'Rohan Iyer',
  'Lakshmi Devi', 'Vikram Singh', 'Divya Menon', 'Suresh Babu',
  'Anitha Nair', 'Imran Khan', 'Kavya Rao', 'Prakash Jain',
];

const INITIAL_SLOTS = [
  '09:00', '09:15', '09:30', '09:45',
  '10:00', '10:15', '10:30', '10:45',
  '11:00', '11:15', '11:30', '11:45',
];

const INITIAL_APPTS: AppointmentItem[] = INITIAL_SLOTS.map((t, j) => ({
  id: j + 1,
  pt: INITIAL_PTS[j] ?? 'Patient',
  doc: (j % 5) + 1,
  time: t,
  mode: j % 4 === 3 ? 'Video' : 'In-person',
  status: j < 3 ? 'Completed' : j === 3 ? 'In progress' : j === 4 ? 'Checked-in' : j === 8 ? 'Cancelled' : 'Scheduled',
  reason: j === 8 ? 'Patient requested' : undefined,
}));

const INITIAL_QUEUE: QueueTokenItem[] = [];
[1, 2, 3, 4].forEach((d) => {
  for (let k = 0; k < 6; k++) {
    INITIAL_QUEUE.push({
      doc: d,
      tok: 11 + k,
      pt: INITIAL_PTS[(d * 3 + k) % 12] ?? 'Patient',
      st: k < 2 ? 'COMPLETED' : k === 2 ? 'SERVING' : 'WAITING',
    });
  }
});

const INITIAL_BEDS: BedAvailability[] = [
  { n: 'ICU beds', f: 6, t: 20 },
  { n: 'Casualty beds', f: 11, t: 30 },
  { n: 'Ventilators', f: 3, t: 10 },
];

const INITIAL_BLOOD: Record<string, number> = {
  'A+': 14, 'A-': 3, 'B+': 18, 'B-': 2,
  'O+': 22, 'O-': 4, 'AB+': 6, 'AB-': 1,
};

const INITIAL_SOS: SOSTicket[] = [
  { id: 'SOS-318', w: 'Road accident near bus stand', s: 0 },
  { id: 'SOS-317', w: 'Chest pain at home, 62 y', s: 1 },
  { id: 'SOS-316', w: 'Fall injury, school ground', s: 2 },
];

export const HospitalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [doctors, setDoctors] = useState<DoctorItem[]>(INITIAL_DOCS);
  const [appointments, setAppointments] = useState<AppointmentItem[]>(INITIAL_APPTS);
  const [queue, setQueue] = useState<QueueTokenItem[]>(INITIAL_QUEUE);
  const [beds, setBeds] = useState<BedAvailability[]>(INITIAL_BEDS);
  const [blood, setBlood] = useState<Record<string, number>>(INITIAL_BLOOD);
  const [sos, setSos] = useState<SOSTicket[]>(INITIAL_SOS);
  const [delay, setDelay] = useState<DelayNotice | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // References to preserve state for rollback on API failure
  const stateRef = useRef({
    doctors,
    appointments,
    queue,
    beds,
    blood,
    sos,
    delay,
  });

  useEffect(() => {
    stateRef.current = { doctors, appointments, queue, beds, blood, sos, delay };
  }, [doctors, appointments, queue, beds, blood, sos, delay]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((cur) => (cur === msg ? null : cur));
    }, 3200);
  }, []);

  const applySnapshot = useCallback((snapshot: OperationsSnapshot) => {
    if (snapshot.doctors && snapshot.doctors.length > 0) setDoctors(snapshot.doctors);
    if (snapshot.appointments && snapshot.appointments.length > 0) setAppointments(snapshot.appointments);
    if (snapshot.queue && snapshot.queue.length > 0) setQueue(snapshot.queue);
    if (snapshot.beds && snapshot.beds.length > 0) setBeds(snapshot.beds);
    if (snapshot.blood) setBlood(snapshot.blood);
    if (snapshot.sos && snapshot.sos.length > 0) setSos(snapshot.sos);
    if (snapshot.delay !== undefined) setDelay(snapshot.delay);
  }, []);

  const refreshData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const snapshot = await OperationsService.getSnapshot();
      if (snapshot) {
        applySnapshot(snapshot);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to synchronize with server';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [applySnapshot]);

  // Initial data synchronization on mount with abort signal
  useEffect(() => {
    const controller = new AbortController();
    const fetchInitial = async () => {
      try {
        const snapshot = await OperationsService.getSnapshot(controller.signal);
        if (snapshot) {
          applySnapshot(snapshot);
        }
      } catch (err: unknown) {
        if (err instanceof Error && err.name === 'AbortError') return;
        // Resilient fallback to initial state
      }
    };
    fetchInitial();
    return () => {
      controller.abort();
    };
  }, [applySnapshot]);

  // ─── Mutations with Persistent Backend Execution & Rollback ─────────────────

  const bookWalkIn = useCallback(
    async (data: { pt: string; doc: number; time: string; mode: 'In-person' | 'Video' }): Promise<number> => {
      const prevAppts = stateRef.current.appointments;
      const prevQueue = stateRef.current.queue;

      try {
        const res = await OperationsService.bookWalkIn({
          pt: data.pt,
          doc: data.doc,
          time: data.time,
          mode: data.mode,
        });

        if (res.appointment) {
          setAppointments((prev) => {
            const next = [...prev, res.appointment];
            return next.sort((a, b) => a.time.localeCompare(b.time));
          });
        }

        if (res.token) {
          setQueue((prev) => [
            ...prev,
            { doc: Number(data.doc), tok: res.token, pt: data.pt.trim(), st: 'WAITING' },
          ]);
        }

        showToast(`Walk-in booked for ${data.pt.trim()}, token #${res.token}`);
        return res.token;
      } catch (err) {
        setAppointments(prevAppts);
        setQueue(prevQueue);
        const msg = err instanceof Error ? err.message : 'Failed to book walk-in';
        showToast(`Booking error: ${msg}`);
        throw err;
      }
    },
    [showToast]
  );

  const checkInAppointment = useCallback(
    async (appointmentId: number): Promise<number> => {
      const prevAppts = stateRef.current.appointments;
      const prevQueue = stateRef.current.queue;

      // Optimistic state
      setAppointments((prev) =>
        prev.map((a) => (a.id === appointmentId ? { ...a, status: 'Checked-in' as const } : a))
      );

      try {
        const res = await OperationsService.checkInAppointment(appointmentId);
        if (res.token) {
          const appt = prevAppts.find((a) => a.id === appointmentId);
          if (appt) {
            setQueue((prev) => [
              ...prev,
              { doc: appt.doc, tok: res.token, pt: appt.pt, st: 'WAITING' },
            ]);
            showToast(`Checked in ${appt.pt}, token #${res.token}`);
          }
          return res.token;
        }
        return 0;
      } catch (err) {
        setAppointments(prevAppts);
        setQueue(prevQueue);
        const msg = err instanceof Error ? err.message : 'Failed to check in appointment';
        showToast(`Check-in error: ${msg}`);
        throw err;
      }
    },
    [showToast]
  );

  const setAppointmentStatus = useCallback(
    async (id: number, status: AppointmentItem['status'], reason?: string): Promise<void> => {
      const prevAppts = stateRef.current.appointments;

      // Optimistic update
      setAppointments((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status, ...(reason ? { reason } : {}) } : a))
      );

      try {
        await OperationsService.setAppointmentStatus(id, status, reason);
        showToast(
          status === 'Completed'
            ? 'Consultation completed'
            : status === 'Cancelled'
            ? 'Appointment cancelled'
            : `Status updated to ${status}`
        );
      } catch (err) {
        setAppointments(prevAppts);
        const msg = err instanceof Error ? err.message : 'Failed to update status';
        showToast(`Error: ${msg}`);
        throw err;
      }
    },
    [showToast]
  );

  const callNextToken = useCallback(
    async (docId: number): Promise<QueueTokenItem | null> => {
      const prevQueue = stateRef.current.queue;

      try {
        const res = await OperationsService.callNextToken(docId);
        if (res.queue) {
          setQueue(res.queue);
        }
        if (res.next) {
          showToast(`Token #${res.next.tok} called, ${res.next.pt}`);
        } else {
          showToast('No patients waiting in queue');
        }
        return res.next;
      } catch (err) {
        setQueue(prevQueue);
        const msg = err instanceof Error ? err.message : 'Failed to advance queue';
        showToast(`Queue error: ${msg}`);
        throw err;
      }
    },
    [showToast]
  );

  const completeToken = useCallback(
    async (docId: number): Promise<void> => {
      const prevQueue = stateRef.current.queue;

      // Optimistic update
      setQueue((prev) =>
        prev.map((item) => (item.doc === docId && item.st === 'SERVING' ? { ...item, st: 'COMPLETED' as const } : item))
      );

      try {
        await OperationsService.completeToken(docId);
        showToast(`Consultation marked as completed`);
      } catch (err) {
        setQueue(prevQueue);
        const msg = err instanceof Error ? err.message : 'Failed to complete token';
        showToast(`Error: ${msg}`);
        throw err;
      }
    },
    [showToast]
  );

  const skipToken = useCallback(
    async (docId: number): Promise<void> => {
      const prevQueue = stateRef.current.queue;

      try {
        const res = await OperationsService.skipToken(docId);
        if (res.queue) {
          setQueue(res.queue);
        }
        if (res.next) {
          showToast(`Token #${res.next.tok} called, ${res.next.pt}`);
        } else {
          showToast('Patient skipped; queue is now clear');
        }
      } catch (err) {
        setQueue(prevQueue);
        const msg = err instanceof Error ? err.message : 'Failed to skip token';
        showToast(`Error: ${msg}`);
        throw err;
      }
    },
    [showToast]
  );

  const broadcastDelay = useCallback(
    async (minutes: number, reason: string): Promise<void> => {
      const prevDelay = stateRef.current.delay;

      try {
        const res = await OperationsService.broadcastDelay(minutes, reason);
        setDelay(res);
        showToast(`Delay notice (+${minutes}m) broadcasted`);
      } catch (err) {
        setDelay(prevDelay);
        const msg = err instanceof Error ? err.message : 'Failed to broadcast delay';
        showToast(`Error: ${msg}`);
        throw err;
      }
    },
    [showToast]
  );

  const clearDelay = useCallback(async (): Promise<void> => {
    const prevDelay = stateRef.current.delay;
    setDelay(null);

    try {
      await OperationsService.clearDelay();
      showToast('Delay notice cleared');
    } catch (err) {
      setDelay(prevDelay);
      const msg = err instanceof Error ? err.message : 'Failed to clear delay';
      showToast(`Error: ${msg}`);
      throw err;
    }
  }, [showToast]);

  const addDoctor = useCallback(
    async (doc: Omit<DoctorItem, 'id' | 'status'>): Promise<void> => {
      const prevDocs = stateRef.current.doctors;

      try {
        const res = await OperationsService.addDoctor({
          name: doc.name,
          spec: doc.spec,
          room: doc.room,
          fee: doc.fee,
          days: doc.days,
          slot: doc.slot,
        });

        if (res.doc) {
          setDoctors((prev) => [res.doc, ...prev]);
        }
        showToast(`${doc.name} successfully registered in OPD`);
      } catch (err) {
        setDoctors(prevDocs);
        const msg = err instanceof Error ? err.message : 'Failed to add doctor';
        showToast(`Error: ${msg}`);
        throw err;
      }
    },
    [showToast]
  );

  const updateDoctor = useCallback(
    async (id: number, doc: Partial<DoctorItem>): Promise<void> => {
      const prevDocs = stateRef.current.doctors;

      // Optimistic update
      setDoctors((prev) => prev.map((d) => (d.id === id ? { ...d, ...doc } : d)));

      try {
        const res = await OperationsService.updateDoctor(id, doc);
        if (res.doc) {
          setDoctors((prev) => prev.map((d) => (d.id === id ? res.doc : d)));
        }
        showToast('Clinician schedule updated');
      } catch (err) {
        setDoctors(prevDocs);
        const msg = err instanceof Error ? err.message : 'Failed to update doctor';
        showToast(`Error: ${msg}`);
        throw err;
      }
    },
    [showToast]
  );

  const toggleDoctorStatus = useCallback(
    async (id: number): Promise<void> => {
      const prevDocs = stateRef.current.doctors;

      // Optimistic toggle
      setDoctors((prev) =>
        prev.map((d) => (d.id === id ? { ...d, status: d.status === 'Active' ? 'Suspended' : 'Active' } : d))
      );

      try {
        const res = await OperationsService.toggleDoctorStatus(id);
        if (res.doc) {
          setDoctors((prev) => prev.map((d) => (d.id === id ? res.doc : d)));
          showToast(`Clinician status updated to ${res.doc.status}`);
        }
      } catch (err) {
        setDoctors(prevDocs);
        const msg = err instanceof Error ? err.message : 'Failed to toggle status';
        showToast(`Error: ${msg}`);
        throw err;
      }
    },
    [showToast]
  );

  const archiveDoctor = useCallback(
    async (id: number): Promise<void> => {
      const prevDocs = stateRef.current.doctors;

      // Optimistic archive
      setDoctors((prev) => prev.map((d) => (d.id === id ? { ...d, status: 'Archived' as const } : d)));

      try {
        await OperationsService.archiveDoctor(id);
        showToast('Clinician archived from active roster');
      } catch (err) {
        setDoctors(prevDocs);
        const msg = err instanceof Error ? err.message : 'Failed to archive doctor';
        showToast(`Error: ${msg}`);
        throw err;
      }
    },
    [showToast]
  );

  const adjustBed = useCallback(
    async (index: number, delta: number): Promise<void> => {
      const prevBeds = stateRef.current.beds;

      // Optimistic update
      setBeds((prev) =>
        prev.map((b, i) => (i === index ? { ...b, f: Math.max(0, Math.min(b.t, b.f + delta)) } : b))
      );

      try {
        const res = await OperationsService.updateBed(index, delta);
        if (res.bed) {
          setBeds((prev) => prev.map((b, i) => (i === index ? res.bed : b)));
        }
        showToast(`Bed capacity updated`);
      } catch (err) {
        setBeds(prevBeds);
        const msg = err instanceof Error ? err.message : 'Failed to adjust bed';
        showToast(`Error: ${msg}`);
        throw err;
      }
    },
    [showToast]
  );

  const adjustBlood = useCallback(
    async (group: string, delta: number): Promise<void> => {
      const prevBlood = stateRef.current.blood;

      // Optimistic update
      setBlood((prev) => ({
        ...prev,
        [group]: Math.max(0, (prev[group] || 0) + delta),
      }));

      try {
        const res = await OperationsService.updateBlood(group, delta);
        if (res && res.units !== undefined) {
          setBlood((prev) => ({ ...prev, [group]: res.units }));
        }
        showToast(`Blood bank units updated (${group})`);
      } catch (err) {
        setBlood(prevBlood);
        const msg = err instanceof Error ? err.message : 'Failed to adjust blood stock';
        showToast(`Error: ${msg}`);
        throw err;
      }
    },
    [showToast]
  );

  const advanceSos = useCallback(
    async (id: string): Promise<void> => {
      const prevSos = stateRef.current.sos;

      // Optimistic update
      setSos((prev) => prev.map((s) => (s.id === id && s.s < 3 ? { ...s, s: s.s + 1 } : s)));

      try {
        const res = await OperationsService.advanceSos(id);
        if (res.sos) {
          setSos((prev) => prev.map((s) => (s.id === id ? res.sos : s)));
        }
        showToast(`Ambulance dispatch status advanced`);
      } catch (err) {
        setSos(prevSos);
        const msg = err instanceof Error ? err.message : 'Failed to advance SOS status';
        showToast(`Error: ${msg}`);
        throw err;
      }
    },
    [showToast]
  );

  return (
    <HospitalContext.Provider
      value={{
        doctors,
        appointments,
        queue,
        beds,
        blood,
        sos,
        delay,
        loading,
        error,
        toastMessage,
        showToast,
        bookWalkIn,
        checkInAppointment,
        setAppointmentStatus,
        callNextToken,
        completeToken,
        skipToken,
        broadcastDelay,
        clearDelay,
        addDoctor,
        updateDoctor,
        toggleDoctorStatus,
        archiveDoctor,
        adjustBed,
        adjustBlood,
        advanceSos,
        refreshData,
      }}
    >
      {children}
    </HospitalContext.Provider>
  );
};

export const useHospital = (): HospitalContextType => {
  const context = useContext(HospitalContext);
  if (!context) {
    throw new Error('useHospital must be used within a HospitalProvider');
  }
  return context;
};
