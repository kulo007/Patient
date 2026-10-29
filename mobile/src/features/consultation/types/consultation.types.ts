export type CallStatus = 'CONNECTING' | 'CONNECTED' | 'RECONNECTING' | 'ENDED';

export interface ChatMessage {
  id: string;
  senderName: string;
  isDoctor: boolean;
  message: string;
  timestamp: string;
}

export interface ConsultationSessionState {
  roomId: string;
  doctorName: string;
  doctorSpecialty: string;
  callStatus: CallStatus;
  durationSeconds: number;
  isMuted: boolean;
  isCameraOff: boolean;
  isSpeakerOn: boolean;
  chatMessages: ChatMessage[];
}

export interface ConsultationService {
  connect: (roomId: string) => Promise<boolean>;
  disconnect: () => Promise<void>;
  toggleMute: () => boolean;
  toggleCamera: () => boolean;
  toggleSpeaker: () => boolean;
  sendMessage: (text: string) => ChatMessage;
  shareRecord: (recordTitle: string) => ChatMessage;
}
