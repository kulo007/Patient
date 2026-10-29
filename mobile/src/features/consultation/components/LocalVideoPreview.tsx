import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, radius, shadows } from '@/theme';

export interface LocalVideoPreviewProps {
  isCameraOff: boolean;
  isMuted: boolean;
}

export const LocalVideoPreview: React.FC<LocalVideoPreviewProps> = ({
  isCameraOff,
  isMuted,
}) => {
  return (
    <View style={styles.container}>
      {isCameraOff ? (
        <View style={styles.cameraOffBox}>
          <Ionicons name="videocam-off" size={24} color={colors.textMuted} />
          <Text style={styles.offText}>Camera Off</Text>
        </View>
      ) : (
        <View style={styles.cameraOnBox}>
          <Text style={styles.userLabel}>You (Self)</Text>
          {isMuted ? (
            <View style={styles.muteBadge}>
              <Ionicons name="mic-off" size={14} color={colors.error} />
            </View>
          ) : null}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: 110,
    height: 150,
    borderRadius: radius.lg,
    backgroundColor: '#1F2937',
    borderWidth: 2,
    borderColor: colors.primary,
    overflow: 'hidden',
    position: 'absolute',
    top: spacing.lg,
    right: spacing.lg,
    ...shadows.lg,
  },
  cameraOffBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#374151',
  },
  offText: {
    ...typography.caption,
    fontSize: 10,
    color: colors.textMuted,
    marginTop: 4,
  },
  cameraOnBox: {
    flex: 1,
    backgroundColor: '#1F2937',
    justifyContent: 'space-between',
    padding: spacing.xs,
  },
  userLabel: {
    ...typography.caption,
    fontSize: 10,
    color: colors.textInverse,
    fontWeight: '700',
  },
  muteBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    padding: 4,
    borderRadius: 8,
  },
});
