import { useState, useEffect, useCallback } from 'react';
import { consultationService } from '../services/consultation.service';
import { ConsultationSessionState, ChatMessage } from '../types/consultation.types';

export const useVideoCall = (roomId: string = '14') => {
  const [session, setSession] = useState<ConsultationSessionState>({
    roomId,
    doctorName: 'Dr. Sarah Jenkins',
    doctorSpecialty: 'Cardiologist',
    callStatus: 'CONNECTING',
    durationSeconds: 0,
    isMuted: false,
    isCameraOff: false,
    isSpeakerOn: true,
    chatMessages: [
      {
        id: 'msg_0',
        senderName: 'Dr. Sarah Jenkins',
        isDoctor: true,
        message: 'Hello Alex, I have reviewed your latest blood panel report.',
        timestamp: '10:31 AM',
      },
    ],
  });

  // Connect to session
  useEffect(() => {
    let isMounted = true;
    consultationService.connect(roomId).then(() => {
      if (isMounted) {
        setSession((prev) => ({ ...prev, callStatus: 'CONNECTED' }));
      }
    });

    return () => {
      isMounted = false;
      consultationService.disconnect();
    };
  }, [roomId]);

  // Duration timer
  useEffect(() => {
    if (session.callStatus !== 'CONNECTED') return;
    const interval = setInterval(() => {
      setSession((prev) => ({
        ...prev,
        durationSeconds: prev.durationSeconds + 1,
      }));
    }, 1000);

    return () => clearInterval(interval);
  }, [session.callStatus]);

  const toggleMute = useCallback(() => {
    const isMuted = consultationService.toggleMute();
    setSession((prev) => ({ ...prev, isMuted }));
  }, []);

  const toggleCamera = useCallback(() => {
    const isCameraOff = consultationService.toggleCamera();
    setSession((prev) => ({ ...prev, isCameraOff }));
  }, []);

  const toggleSpeaker = useCallback(() => {
    const isSpeakerOn = consultationService.toggleSpeaker();
    setSession((prev) => ({ ...prev, isSpeakerOn }));
  }, []);

  const sendMessage = useCallback((text: string) => {
    if (!text.trim()) return;
    const newMsg = consultationService.sendMessage(text);
    setSession((prev) => ({
      ...prev,
      chatMessages: [...prev.chatMessages, newMsg],
    }));
  }, []);

  const shareRecord = useCallback((recordTitle: string) => {
    const newMsg = consultationService.shareRecord(recordTitle);
    setSession((prev) => ({
      ...prev,
      chatMessages: [...prev.chatMessages, newMsg],
    }));
  }, []);

  const endCall = useCallback(async () => {
    await consultationService.disconnect();
    setSession((prev) => ({ ...prev, callStatus: 'ENDED' }));
  }, []);

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return {
    session,
    formattedDuration: formatDuration(session.durationSeconds),
    toggleMute,
    toggleCamera,
    toggleSpeaker,
    sendMessage,
    shareRecord,
    endCall,
  };
};
