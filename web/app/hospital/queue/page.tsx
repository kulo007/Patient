'use client';

import React, { useState } from 'react';
import {
  ClockAlert,
  Bell,
  Play,
  Check,
  SkipForward,
} from 'lucide-react';
import { AppShell } from '@/src/components/layout/AppShell';
import { Card } from '@/src/components/ui/Card';
import { Button } from '@/src/components/ui/Button';
import { StatusBadge } from '@/src/components/ui/StatusBadge';
import { useHospital } from '@/src/context/HospitalContext';
import { BroadcastDelayModal } from '@/src/components/modals/BroadcastDelayModal';

export default function QueuePage() {
  const {
    doctors,
    queue,
    delay,
    clearDelay,
    callNextToken,
    completeToken,
    skipToken,
  } = useHospital();

  const [delayModalOpen, setDelayModalOpen] = useState(false);

  const activeDoctors = doctors.filter((d) => d.status === 'Active');

  const statusVariantMap = {
    WAITING: 'warning' as const,
    SERVING: 'success' as const,
    COMPLETED: 'neutral' as const,
    SKIPPED: 'danger' as const,
  };

  return (
    <AppShell pageTitle="OPD live queue">
      {/* Broadcast delay banner */}
      {delay && (
        <div className="bg-[#FEF3C7] border border-[#F59E0B] text-[#B45309] px-4 py-3 rounded-xl mb-4 flex items-center justify-between text-sm font-medium">
          <div className="flex items-center gap-2">
            <ClockAlert size={18} />
            <span>Delay notice sent: +{delay.min} min, {delay.msg.toLowerCase()}.</span>
          </div>
          <Button size="sm" variant="secondary" onClick={clearDelay}>
            Dismiss
          </Button>
        </div>
      )}

      {/* Top action row */}
      <div className="flex justify-between items-center mb-4">
        <div>
          <p className="text-xs text-[#5B6670] m-0">Real-time doctor dispatching and token coordination.</p>
        </div>
        <Button variant="secondary" onClick={() => setDelayModalOpen(true)}>
          <Bell size={16} className="mr-1 inline-block" />
          Broadcast delay notice
        </Button>
      </div>

      {/* Doctor Queue Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {activeDoctors
          .filter((d) => queue.some((x) => x.doc === d.id))
          .map((doc) => {
            const currentServing = queue.find((x) => x.doc === doc.id && x.st === 'SERVING');
            const waitingTokens = queue.filter((x) => x.doc === doc.id && x.st === 'WAITING');
            const docWaitMinutes = waitingTokens.length * 8 + (delay ? delay.min : 0);
            const activeQueueList = queue.filter((x) => x.doc === doc.id && x.st !== 'COMPLETED');

            return (
              <Card key={doc.id} className="flex flex-col justify-between">
                <div>
                  {/* Doctor header */}
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div>
                      <h2 className="text-sm font-bold text-[#0B0F17] m-0">{doc.name}</h2>
                      <div className="text-xs text-[#5B6670]">{doc.spec} · {doc.room}</div>
                    </div>
                    <span className="badge badge-amber text-xs">
                      {waitingTokens.length} waiting · ~{docWaitMinutes} min
                    </span>
                  </div>

                  {/* Serving Callout */}
                  <div className="text-2xl font-bold tracking-tight text-[#0B0F17] my-3">
                    {currentServing ? (
                      <span className="text-[#059669]">Serving #{currentServing.tok}</span>
                    ) : (
                      <span className="text-[#5B6670] font-normal text-lg">No token serving</span>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-2 mb-4">
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => callNextToken(doc.id)}
                    >
                      <Play size={14} className="mr-1 inline-block" />
                      Call next
                    </Button>
                    {currentServing && (
                      <>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => completeToken(doc.id)}
                        >
                          <Check size={14} className="mr-1 inline-block" />
                          Complete
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => skipToken(doc.id)}
                        >
                          <SkipForward size={14} className="mr-1 inline-block" />
                          Skip
                        </Button>
                      </>
                    )}
                  </div>
                </div>

                {/* Queue Table */}
                <div className="border-t border-[#E3E8E5] pt-3">
                  <table className="w-full text-xs">
                    <tbody>
                      {activeQueueList.length > 0 ? (
                        activeQueueList.map((token) => (
                          <tr key={`${token.doc}-${token.tok}`} className="border-b border-[#E3E8E5] last:border-0">
                            <td className="py-1.5 font-bold text-[#0B0F17]">#{token.tok}</td>
                            <td className="py-1.5 text-[#0B0F17]">{token.pt}</td>
                            <td className="py-1.5 text-right">
                              <StatusBadge
                                variant={statusVariantMap[token.st]}
                                label={token.st[0] + token.st.slice(1).toLowerCase()}
                              />
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={3} className="py-4 text-center text-[#5B6670]">
                            Queue is clear.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </Card>
            );
          })}
      </div>

      {/* Broadcast Delay Modal */}
      <BroadcastDelayModal
        open={delayModalOpen}
        onClose={() => setDelayModalOpen(false)}
      />
    </AppShell>
  );
}
