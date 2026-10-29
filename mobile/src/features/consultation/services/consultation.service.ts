import {
  ConsultationService,
  ChatMessage,
} from '../types/consultation.types';

/**
 * Isolated Consultation Service Provider Implementation
 * Decouples the UI from WebRTC / Agora / Twilio SDKs.
 */
class MockConsultationService implements ConsultationService {
  private isMutedState = false;
  private isCameraOffState = false;
  private isSpeakerOnState = true;

  async connect(roomId: string): Promise<boolean> {
    // Simulates WebRTC peer connection setup & ICE candidate negotiation
    await new Promise((resolve) => setTimeout(resolve, 800));
    return true;
  }

  async disconnect(): Promise<void> {
    // Simulates WebRTC connection teardown
    await new Promise((resolve) => setTimeout(resolve, 300));
  }

  toggleMute(): boolean {
    this.isMutedState = !this.isMutedState;
    return this.isMutedState;
  }

  toggleCamera(): boolean {
    this.isCameraOffState = !this.isCameraOffState;
    return this.isCameraOffState;
  }

  toggleSpeaker(): boolean {
    this.isSpeakerOnState = !this.isSpeakerOnState;
    return this.isSpeakerOnState;
  }

  sendMessage(text: string): ChatMessage {
    return {
      id: 'msg_' + Date.now(),
      senderName: 'Alex Johnson (You)',
      isDoctor: false,
      message: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
  }

  shareRecord(recordTitle: string): ChatMessage {
    return {
      id: 'msg_rec_' + Date.now(),
      senderName: 'Alex Johnson (You)',
      isDoctor: false,
      message: `📄 Shared Health Document: ${recordTitle}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
  }
}

export const consultationService = new MockConsultationService();
