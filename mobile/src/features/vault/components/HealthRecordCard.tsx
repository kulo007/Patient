import React from 'react';
import { View, Text, StyleSheet, Share, Alert, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card, StatusBadge } from '@/components/common';
import { HealthRecordItem } from '../mocks/vault.mock';
import { colors, typography, spacing, radius } from '@/theme';

export interface HealthRecordCardProps {
  record: HealthRecordItem;
  onPressView: () => void;
}

export const HealthRecordCard: React.FC<HealthRecordCardProps> = React.memo(({ record, onPressView }) => {
  const handleShare = async () => {
    try {
      await Share.share({
        title: record.title,
        message: `Medical Document: ${record.title}\nDoctor: ${record.doctorName}\nFacility: ${record.hospitalName}\nDate: ${record.date}\nLink: ${record.fileUrl}`,
      });
    } catch {
      // SILENT
    }
  };

  const getCategoryIcon = () => {
    switch (record.category) {
      case 'PRESCRIPTION':
        return 'document-text-outline';
      case 'LAB_REPORT':
        return 'flask-outline';
      case 'ECG_DIAGNOSTIC':
        return 'pulse-outline';
      case 'CONSULTATION_NOTE':
      default:
        return 'reader-outline';
    }
  };

  return (
    <Card style={styles.card} onPress={onPressView} variant="elevated">
      <View style={styles.topRow}>
        <View style={styles.iconBadge}>
          <Ionicons name={getCategoryIcon()} size={22} color={colors.primary} />
        </View>
        <View style={styles.headerInfo}>
          <Text style={styles.title} numberOfLines={1}>{record.title}</Text>
          <Text style={styles.doctorText}>{record.doctorName} • {record.date}</Text>
        </View>
        {record.isAbhaSynced ? (
          <StatusBadge label="ABHA SYNCED" variant="success" />
        ) : null}
      </View>

      {record.summaryNote ? (
        <Text style={styles.summaryText} numberOfLines={2}>
          {record.summaryNote}
        </Text>
      ) : null}

      <View style={styles.footerRow}>
        <View style={styles.fileMeta}>
          <Ionicons name="document-outline" size={14} color={colors.textMuted} />
          <Text style={styles.metaText}>{record.fileFormat} • {record.fileSize}</Text>
        </View>
        <View style={styles.actions}>
          <TouchableOpacity
            onPress={handleShare}
            style={styles.iconBtn}
            accessibilityRole="button"
            accessibilityLabel={`Share ${record.title}`}
          >
            <Ionicons name="share-social-outline" size={18} color={colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={onPressView}
            style={styles.viewBtn}
            accessibilityRole="button"
            accessibilityLabel={`View file ${record.title}`}
          >
            <Text style={styles.viewBtnText}>View File</Text>
            <Ionicons name="eye-outline" size={16} color={colors.primary} />
          </TouchableOpacity>
        </View>
      </View>
    </Card>
  );
});

const styles = StyleSheet.create({
  card: {
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBadge: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    backgroundColor: colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerInfo: {
    flex: 1,
    marginLeft: spacing.md,
    marginRight: spacing.xs,
  },
  title: {
    ...typography.h4,
    color: colors.text,
  },
  doctorText: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  summaryText: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginTop: spacing.md,
    backgroundColor: colors.surfaceSecondary,
    padding: spacing.sm,
    borderRadius: radius.sm,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.md,
    paddingTop: spacing.xs,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  fileMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    ...typography.caption,
    color: colors.textMuted,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  iconBtn: {
    padding: 6,
    backgroundColor: colors.primaryLight,
    borderRadius: radius.sm,
  },
  viewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primaryLight,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.sm,
    gap: 4,
  },
  viewBtnText: {
    ...typography.caption,
    fontWeight: '700',
    color: colors.primary,
  },
});
