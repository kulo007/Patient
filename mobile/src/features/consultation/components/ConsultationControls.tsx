import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius } from '@/theme';

export interface ConsultationControlsProps {
  isMuted: boolean;
  isCameraOff: boolean;
  isSpeakerOn: boolean;
  onToggleMute: () => void;
  onToggleCamera: () => void;
  onToggleSpeaker: () => void;
  onToggleChat: () => void;
  onShareRecord: () => void;
  onEndCall: () => void;
}

export const ConsultationControls: React.FC<ConsultationControlsProps> = ({
  isMuted,
  isCameraOff,
  isSpeakerOn,
  onToggleMute,
  onToggleCamera,
  onToggleSpeaker,
  onToggleChat,
  onShareRecord,
  onEndCall,
}) => {
  return (
    <View style={styles.container}>
      <TouchableOpacity
        onPress={onToggleMute}
        style={[styles.btn, isMuted && styles.btnActive]}
      >
        <Ionicons
          name={isMuted ? 'mic-off' : 'mic'}
          size={22}
          color={isMuted ? colors.error : colors.textInverse}
        />
      </TouchableOpacity>

      <TouchableOpacity
        onPress={onToggleCamera}
        style={[styles.btn, isCameraOff && styles.btnActive]}
      >
        <Ionicons
          name={isCameraOff ? 'videocam-off' : 'videocam'}
          size={22}
          color={isCameraOff ? colors.error : colors.textInverse}
        />
      </TouchableOpacity>

      <TouchableOpacity
        onPress={onToggleSpeaker}
        style={[styles.btn, isSpeakerOn && styles.btnSpeaker]}
      >
        <Ionicons
          name={isSpeakerOn ? 'volume-high' : 'volume-off'}
          size={22}
          color={isSpeakerOn ? colors.primary : colors.textInverse}
        />
      </TouchableOpacity>

      <TouchableOpacity onPress={onToggleChat} style={styles.btn}>
        <Ionicons name="chatbubbles-outline" size={22} color={colors.textInverse} />
      </TouchableOpacity>

      <TouchableOpacity onPress={onShareRecord} style={styles.btn}>
        <Ionicons name="document-attach-outline" size={22} color={colors.textInverse} />
      </TouchableOpacity>

      <TouchableOpacity onPress={onEndCall} style={styles.endBtn}>
        <Ionicons name="call" size={24} color={colors.textInverse} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: '#1F2937',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    borderRadius: radius['2xl'],
  },
  btn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  btnActive: {
    backgroundColor: 'rgba(239, 68, 68, 0.25)',
  },
  btnSpeaker: {
    backgroundColor: colors.primaryLight,
  },
  endBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.error,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
