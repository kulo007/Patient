import { useState, useEffect } from 'react';
import { WaitingRoomSession, mockWaitingRoomSession } from '../mocks/waitingRoom.mock';

export interface VideoProviderInterface {
  initializeRoom: (roomId: string) => Promise<boolean>;
  leaveRoom: () => Promise<void>;
  toggleMic: (enabled: boolean) => void;
  toggleCamera: (enabled: boolean) => void;
}

export const mockVideoProvider: VideoProviderInterface = {
  initializeRoom: async (roomId: string) => {
    // Interface abstraction ready for WebRTC / Agora / Twilio integration
    return true;
  },
  leaveRoom: async () => {},
  toggleMic: () => {},
  toggleCamera: () => {},
};

export const useWaitingRoom = (sessionId: string = '14') => {
  const [session, setSession] = useState<WaitingRoomSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSession({
        ...mockWaitingRoomSession,
        sessionId,
      });
      setIsLoading(false);
    }, 600);

    return () => clearTimeout(timer);
  }, [sessionId]);

  const runDiagnosticsCheck = () => {
    if (!session) return;
    setSession({
      ...session,
      diagnostics: {
        network: 'READY',
        audio: 'READY',
        video: 'READY',
        healthLink: 'READY',
      },
    });
  };

  return {
    session,
    isLoading,
    error,
    runDiagnosticsCheck,
    videoProvider: mockVideoProvider,
  };
};
