import { useState, useEffect, useCallback } from 'react';
import { queueApi } from '@/api/queue.api';
import { useQueueStore } from '@/store/queue.store';
import { useAuthStore } from '@/store/auth.store';
import { DetailedQueueSnapshot, mockQueueSnapshot } from '../mocks/queue.mock';

export const useLiveQueue = (appointmentId: string = '14') => {
  const { isMockDataEnabled } = useAuthStore();
  const { setConnectionStatus, setQueueState } = useQueueStore();

  const [snapshot, setSnapshot] = useState<DetailedQueueSnapshot | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStatus = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    useQueueStore.getState().setConnectionStatus('RECONNECTING');

    try {
      const response = await queueApi.getQueueStatus(appointmentId);
      const isMock = useAuthStore.getState().isMockDataEnabled;
      const data = response.data || (isMock ? mockQueueSnapshot : null);
      if (!data) {
        setSnapshot(null);
        useQueueStore.getState().setConnectionStatus('DISCONNECTED');
        return;
      }
      setSnapshot(data);
      useQueueStore.getState().setConnectionStatus('CONNECTED');

      useQueueStore.getState().setQueueState({
        appointmentId: data.appointmentId,
        myTokenNumber: data.myTokenNumber,
        currentlyServing: data.currentlyServing,
        tokensAhead: data.tokensAhead,
        estimatedArrivalTime: data.recommendedArrivalTime,
        averageMinutesPerPatient: 4,
        doctorStatus: data.doctorStatus,
        delayMinutes: data.delayMinutes,
        rescheduledTime: null,
        lastUpdated: new Date(),
      });
    } catch (err: any) {
      const msg = err.message || 'Failed to fetch queue status.';
      setError(msg);
      useQueueStore.getState().setConnectionStatus('DISCONNECTED');
    } finally {
      setIsLoading(false);
    }
  }, [appointmentId]);

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  const acknowledgeDelay = async () => {
    if (!snapshot) return;
    try {
      await queueApi.acknowledgeQueueDelay(appointmentId);
      setSnapshot({
        ...snapshot,
        acknowledged: true,
      });
    } catch {
      // SILENT
    }
  };

  return {
    snapshot,
    isLoading,
    error,
    refresh: fetchStatus,
    acknowledgeDelay,
  };
};
