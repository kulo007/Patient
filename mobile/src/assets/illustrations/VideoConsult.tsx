import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/theme/colors';

interface Props {
  width?: number;
  height?: number;
  accessibilityLabel?: string;
}

export const VideoConsult: React.FC<Props> = ({
  accessibilityLabel = 'Video consultation illustration showing smartphone screen with doctor video call and orange camera badge',
}) => {
  return (
    <View
      style={styles.container}
      accessibilityLabel={accessibilityLabel}
      accessible={true}
    >
      {/* Soft light-green circle background */}
      <View style={styles.backgroundCircle} />

      {/* Smartphone mockup */}
      <View style={styles.phoneBody}>
        {/* Notch / Speaker line */}
        <View style={styles.phoneNotch} />

        {/* Video Call Screen */}
        <View style={styles.phoneScreen}>
          {/* Doctor Avatar Circle */}
          <View style={styles.doctorAvatar}>
            <View style={styles.avatarHead} />
            <View style={styles.avatarShoulders} />
          </View>

          {/* Doctor Name & Status */}
          <Text style={styles.doctorName}>Dr. Priya</Text>
          <Text style={styles.consultType}>Video consultation</Text>

          {/* Call Controls: Light green accept, red decline */}
          <View style={styles.callControls}>
            <View style={styles.acceptButton} />
            <View style={styles.declineButton} />
          </View>
        </View>

        {/* Home indicator bar */}
        <View style={styles.homeBar} />
      </View>

      {/* Floating Orange Video Camera Badge */}
      <View style={styles.floatingBadge}>
        <Ionicons name="videocam" size={19} color="#FFFFFF" />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: 220,
    height: 220,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  backgroundCircle: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: colors.onboarding.lightGreen,
  },
  phoneBody: {
    width: 106,
    height: 172,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    borderWidth: 2.5,
    borderColor: colors.onboarding.primary,
    alignItems: 'center',
    paddingTop: 8,
    paddingBottom: 6,
    paddingHorizontal: 8,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  phoneNotch: {
    width: 24,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: '#CBD5E1',
    marginBottom: 6,
  },
  phoneScreen: {
    flex: 1,
    width: '100%',
    backgroundColor: '#FAFCFB',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    paddingHorizontal: 4,
  },
  doctorAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#CDEAE0',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginBottom: 6,
  },
  avatarHead: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#E0A98B',
    marginBottom: 2,
  },
  avatarShoulders: {
    width: 28,
    height: 16,
    borderRadius: 14,
    backgroundColor: '#0B7A56',
  },
  doctorName: {
    fontSize: 9.5,
    fontWeight: '700',
    color: colors.onboarding.textHeading,
    marginBottom: 2,
  },
  consultType: {
    fontSize: 7,
    fontWeight: '500',
    color: '#64748B',
    marginBottom: 8,
  },
  callControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  acceptButton: {
    width: 15,
    height: 15,
    borderRadius: 7.5,
    backgroundColor: '#D1F2E2',
  },
  declineButton: {
    width: 15,
    height: 15,
    borderRadius: 7.5,
    backgroundColor: '#DC2626',
  },
  homeBar: {
    width: 28,
    height: 2.5,
    borderRadius: 1.5,
    backgroundColor: '#94A3B8',
    marginTop: 4,
  },
  floatingBadge: {
    position: 'absolute',
    right: 18,
    top: 52,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.onboarding.accent,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.onboarding.accent,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.35,
    shadowRadius: 5,
    elevation: 4,
  },
});
