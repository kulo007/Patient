import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScreenContainer, ConfirmationModal, StatusBadge } from '@/components/common';
import { RemoteVideoView } from '@/features/consultation/components/RemoteVideoView';
import { LocalVideoPreview } from '@/features/consultation/components/LocalVideoPreview';
import { ConsultationControls } from '@/features/consultation/components/ConsultationControls';
import { ConsultationChatDrawer } from '@/features/consultation/components/ConsultationChatDrawer';
import { useVideoCall } from '@/features/consultation/hooks/useVideoCall';
import { colors, typography, spacing, radius } from '@/theme';

export default function ConsultationRoomScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const {
    session,
    formattedDuration,
    toggleMute,
    toggleCamera,
    toggleSpeaker,
    sendMessage,
    shareRecord,
    endCall,
  } = useVideoCall(id || '14');

  const [chatVisible, setChatVisible] = useState(false);
  const [endModalVisible, setEndModalVisible] = useState(false);

  const handleConfirmEnd = async () => {
    setEndModalVisible(false);
    await endCall();
    router.replace('/(main)/visits' as any);
  };

  return (
    <ScreenContainer padding="none" backgroundColor="#111827">
      <View style={styles.container}>
        {/* Call Header Bar */}
        <View style={styles.headerBar}>
          <View>
            <Text style={styles.doctorName}>{session.doctorName}</Text>
            <Text style={styles.durationText}>Duration: {formattedDuration}</Text>
          </View>
          <StatusBadge
            label={session.callStatus}
            variant={session.callStatus === 'CONNECTED' ? 'success' : 'warning'}
          />
        </View>

        {/* Video Area */}
        <View style={styles.videoArea}>
          <RemoteVideoView
            doctorName={session.doctorName}
            specialty={session.doctorSpecialty}
            isCallConnected={session.callStatus === 'CONNECTED'}
          />

          <LocalVideoPreview
            isCameraOff={session.isCameraOff}
            isMuted={session.isMuted}
          />
        </View>

        {/* Floating Controls Bar */}
        <View style={styles.controlsArea}>
          <ConsultationControls
            isMuted={session.isMuted}
            isCameraOff={session.isCameraOff}
            isSpeakerOn={session.isSpeakerOn}
            onToggleMute={toggleMute}
            onToggleCamera={toggleCamera}
            onToggleSpeaker={toggleSpeaker}
            onToggleChat={() => setChatVisible(true)}
            onShareRecord={() => setChatVisible(true)}
            onEndCall={() => setEndModalVisible(true)}
          />
        </View>

        {/* Chat & File Sharing Drawer */}
        <ConsultationChatDrawer
          visible={chatVisible}
          onClose={() => setChatVisible(false)}
          messages={session.chatMessages}
          onSendMessage={sendMessage}
          onShareRecord={shareRecord}
        />

        {/* End Call Confirmation */}
        <ConfirmationModal
          visible={endModalVisible}
          title="End Teleconsultation?"
          message="Are you sure you want to end your live video session with Dr. Sarah?"
          confirmText="End Call"
          cancelText="Stay in Call"
          onConfirm={handleConfirmEnd}
          onCancel={() => setEndModalVisible(false)}
          isDanger
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: spacing.md,
    justifyContent: 'space-between',
  },
  headerBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#1F2937',
    padding: spacing.md,
    borderRadius: radius.lg,
    marginBottom: spacing.sm,
  },
  doctorName: {
    ...typography.h4,
    color: colors.textInverse,
  },
  durationText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '700',
    marginTop: 2,
  },
  videoArea: {
    flex: 1,
    position: 'relative',
    marginVertical: spacing.xs,
  },
  controlsArea: {
    marginTop: spacing.sm,
  },
});
