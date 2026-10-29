import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/theme/colors';

interface Props {
  width?: number;
  height?: number;
  accessibilityLabel?: string;
}

export const SkipQueue: React.FC<Props> = ({
  accessibilityLabel = 'Skip the queue illustration showing smartphone with live queue token A-24',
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

        {/* Screen */}
        <View style={styles.phoneScreen}>
          {/* Top Token Header */}
          <Text style={styles.tokenHeaderLabel}>YOUR TOKEN</Text>
          <Text style={styles.tokenNumber}>A-24</Text>

          {/* Divider line */}
          <View style={styles.divider} />

          {/* Sub text: Now serving */}
          <Text style={styles.nowServingLabel}>Now serving</Text>
          <Text style={styles.nowServingValue}>A-19</Text>

          {/* 15 min wait pill */}
          <View style={styles.waitPill}>
            <Text style={styles.waitPillText}>15 min wait</Text>
          </View>
        </View>

        {/* Home indicator bar */}
        <View style={styles.homeBar} />
      </View>

      {/* Floating Orange Clock Badge */}
      <View style={styles.floatingBadge}>
        <Ionicons name="time" size={20} color="#FFFFFF" />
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
    paddingVertical: 4,
    paddingHorizontal: 4,
  },
  tokenHeaderLabel: {
    fontSize: 7.5,
    fontWeight: '700',
    color: '#64748B',
    letterSpacing: 0.5,
  },
  tokenNumber: {
    fontSize: 21,
    fontWeight: '800',
    color: colors.onboarding.primary,
    marginTop: 1,
    marginBottom: 3,
    letterSpacing: 0.5,
  },
  divider: {
    width: '78%',
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 3,
  },
  nowServingLabel: {
    fontSize: 7,
    fontWeight: '600',
    color: '#64748B',
  },
  nowServingValue: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.onboarding.textHeading,
    marginTop: 1,
    marginBottom: 3,
  },
  waitPill: {
    backgroundColor: '#E3F5EC',
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderWidth: 0.5,
    borderColor: '#CFE6DB',
  },
  waitPillText: {
    fontSize: 7,
    fontWeight: '700',
    color: colors.onboarding.primary,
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
    top: 48,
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
