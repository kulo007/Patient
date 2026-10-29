import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { colors } from '@/theme/colors';

interface Props {
  width?: number;
  height?: number;
  accessibilityLabel?: string;
}

export const Prescription: React.FC<Props> = ({
  accessibilityLabel = 'Prescriptions and lab reports illustration showing smartphone with medical records and orange report badge',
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
          {/* Rx Header */}
          <Text style={styles.rxHeader}>Rx</Text>

          {/* Placeholder prescription lines */}
          <View style={styles.docLine1} />
          <View style={styles.docLine2} />
          <View style={styles.docLine3} />

          {/* Lab report rounded pill button */}
          <View style={styles.labReportPill}>
            <Text style={styles.labReportText}>Lab report</Text>
          </View>
        </View>

        {/* Home indicator bar */}
        <View style={styles.homeBar} />
      </View>

      {/* Floating Orange Document / File Badge */}
      <View style={styles.floatingBadge}>
        <Feather name="file-text" size={19} color="#FFFFFF" />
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
    alignItems: 'flex-start',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  rxHeader: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.onboarding.primary,
    marginBottom: 6,
  },
  docLine1: {
    width: '90%',
    height: 3.5,
    borderRadius: 2,
    backgroundColor: '#A8D5C2',
    marginBottom: 4,
  },
  docLine2: {
    width: '65%',
    height: 3.5,
    borderRadius: 2,
    backgroundColor: '#A8D5C2',
    marginBottom: 4,
  },
  docLine3: {
    width: '80%',
    height: 3.5,
    borderRadius: 2,
    backgroundColor: '#A8D5C2',
    marginBottom: 8,
  },
  labReportPill: {
    alignSelf: 'center',
    backgroundColor: '#E8F6F0',
    borderRadius: 6,
    borderWidth: 0.8,
    borderColor: '#C2E7D7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginTop: 2,
  },
  labReportText: {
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
    top: 54,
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
