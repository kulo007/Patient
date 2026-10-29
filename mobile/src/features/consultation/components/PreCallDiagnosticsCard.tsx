import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '@/components/common/Card';
import { DeviceDiagnostics, ReadinessState } from '../mocks/waitingRoom.mock';
import { colors, typography, spacing, radius } from '@/theme';

export interface PreCallDiagnosticsCardProps {
  diagnostics: DeviceDiagnostics;
  onRecheck: () => void;
}

export const PreCallDiagnosticsCard: React.FC<PreCallDiagnosticsCardProps> = ({ diagnostics }) => {
  const renderItem = (title: string, state: ReadinessState, iconName: keyof typeof Ionicons.glyphMap) => {
    const isReady = state === 'READY';
    return (
      <View style={styles.item}>
        <View style={styles.itemLeft}>
          <Ionicons name={iconName} size={18} color={isReady ? colors.primary : colors.textMuted} />
          <Text style={styles.itemTitle}>{title}</Text>
        </View>
        <View style={styles.itemRight}>
          <Ionicons
            name={isReady ? 'checkmark-circle' : 'time-outline'}
            size={18}
            color={isReady ? colors.success : colors.warning}
          />
          <Text style={[styles.stateText, { color: isReady ? colors.success : colors.warning }]}>
            {isReady ? 'Connected' : 'Checking...'}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <Card style={styles.card} variant="outlined">
      <Text style={styles.cardTitle}>System & Device Diagnostics</Text>
      {renderItem('Internet Network', diagnostics.network, 'wifi-outline')}
      {renderItem('Microphone Audio', diagnostics.audio, 'mic-outline')}
      {renderItem('Camera Video', diagnostics.video, 'videocam-outline')}
      {renderItem('HIPAA Health Encryption', diagnostics.healthLink, 'shield-checkmark-outline')}
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  cardTitle: {
    ...typography.h4,
    color: colors.text,
    marginBottom: spacing.md,
  },
  item: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  itemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  itemTitle: {
    ...typography.bodyMedium,
    color: colors.text,
  },
  itemRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  stateText: {
    ...typography.caption,
    fontWeight: '700',
  },
});
