import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ConsultationMode } from '@/types/appointment.types';
import { colors, typography, spacing, radius } from '@/theme';

export interface ConsultationTypeSelectorProps {
  selectedMode: ConsultationMode;
  onSelectMode: (mode: ConsultationMode) => void;
  feeInClinic: number;
}

export const ConsultationTypeSelector: React.FC<ConsultationTypeSelectorProps> = ({
  selectedMode,
  onSelectMode,
  feeInClinic,
}) => {
  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Consultation Type</Text>
      <View style={styles.row}>
        <TouchableOpacity
          onPress={() => onSelectMode('IN_PERSON')}
          style={[styles.card, selectedMode === 'IN_PERSON' && styles.selectedCard]}
          activeOpacity={0.8}
        >
          <View style={styles.iconCircle}>
            <Ionicons name="location-outline" size={20} color={selectedMode === 'IN_PERSON' ? colors.primary : colors.textSecondary} />
          </View>
          <Text style={[styles.title, selectedMode === 'IN_PERSON' && styles.selectedText]}>In-Clinic Visit</Text>
          <Text style={styles.subtitle}>Apollo Clinic</Text>
          <Text style={styles.fee}>₹{feeInClinic}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => onSelectMode('VIDEO')}
          style={[styles.card, selectedMode === 'VIDEO' && styles.selectedCard]}
          activeOpacity={0.8}
        >
          <View style={styles.iconCircle}>
            <Ionicons name="videocam-outline" size={20} color={selectedMode === 'VIDEO' ? colors.primary : colors.textSecondary} />
          </View>
          <Text style={[styles.title, selectedMode === 'VIDEO' && styles.selectedText]}>Teleconsult</Text>
          <Text style={styles.subtitle}>Video Call</Text>
          <Text style={styles.fee}>₹{feeInClinic}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    ...typography.h4,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  card: {
    flex: 1,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  selectedCard: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  iconCircle: {
    marginBottom: spacing.xs,
  },
  title: {
    ...typography.bodyMedium,
    fontWeight: '600',
    color: colors.text,
  },
  selectedText: {
    color: colors.primary,
    fontWeight: '700',
  },
  subtitle: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  fee: {
    ...typography.h4,
    color: colors.primary,
    marginTop: spacing.xs,
  },
});
