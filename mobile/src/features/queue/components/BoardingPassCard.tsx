import React, { useState } from 'react';
import { View, Text, StyleSheet, Share } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card, Divider, PrimaryButton, SecondaryButton, StatusBadge, ConfirmationModal } from '@/components/common';
import { DigitalBoardingPassData } from '../mocks/boardingPass.mock';
import { colors, typography, spacing, radius } from '@/theme';

export interface BoardingPassCardProps {
  data: DigitalBoardingPassData;
  onDone: () => void;
}

export const BoardingPassCard: React.FC<BoardingPassCardProps> = ({ data, onDone }) => {
  const [showWalletModal, setShowWalletModal] = useState(false);

  const handleAddToWallet = () => {
    setShowWalletModal(true);
  };

  const handleShareWhatsApp = async () => {
    try {
      await Share.share({
        message: `Digital OP Boarding Pass for ${data.doctorName} at ${data.hospitalName}.\nToken Number: #${data.tokenNumber}\nReporting Window: ${data.reportingWindow}\nLocation: ${data.roomNumber}`,
      });
    } catch {
      // SILENT
    }
  };

  return (
    <Card style={styles.card} variant="elevated">
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <StatusBadge label="VERIFIED BOARDING PASS" variant="success" />
          <Text style={styles.hospitalName}>{data.hospitalName}</Text>
        </View>
        <View style={styles.tokenCircle}>
          <Text style={styles.tokenLabel}>TOKEN</Text>
          <Text style={styles.tokenNumber}>#{data.tokenNumber}</Text>
        </View>
      </View>

      <Divider marginVertical="md" />

      {/* Patient & Doctor Grid */}
      <View style={styles.gridRow}>
        <View style={styles.gridCol}>
          <Text style={styles.fieldLabel}>PATIENT NAME</Text>
          <Text style={styles.fieldValue}>{data.patientName}</Text>
          <Text style={styles.subValue}>ID: {data.medicalId}</Text>
        </View>
        <View style={styles.gridCol}>
          <Text style={styles.fieldLabel}>DOCTOR</Text>
          <Text style={styles.fieldValue}>{data.doctorName}</Text>
          <Text style={styles.subValue}>{data.doctorSpecialty}</Text>
        </View>
      </View>

      <View style={[styles.gridRow, { marginTop: spacing.md }]}>
        <View style={styles.gridCol}>
          <Text style={styles.fieldLabel}>DATE & TIME</Text>
          <Text style={styles.fieldValue}>{data.appointmentTime}</Text>
          <Text style={styles.subValue}>{data.appointmentDate}</Text>
        </View>
        <View style={styles.gridCol}>
          <Text style={styles.fieldLabel}>REPORTING WINDOW</Text>
          <Text style={[styles.fieldValue, { color: colors.tertiary }]}>{data.reportingWindow}</Text>
          <Text style={styles.subValue}>OPD Counter 2</Text>
        </View>
      </View>

      <View style={styles.locationBox}>
        <Ionicons name="location-outline" size={18} color={colors.primary} />
        <Text style={styles.locationText}>
          {data.roomNumber} ({data.locationAddress})
        </Text>
      </View>

      <Divider marginVertical="md" />

      {/* QR Code Container */}
      <View style={styles.qrContainer}>
        <View style={styles.qrPlaceholder}>
          <Ionicons name="qr-code" size={120} color={colors.text} />
          <Text style={styles.qrHash}>SEC HASH: {data.securityHash}</Text>
        </View>
        <Text style={styles.qrNotice}>
          Scan this QR code at clinic kiosk or OPD counter for automated check-in.
        </Text>
      </View>

      {/* Action Buttons */}
      <View style={styles.actions}>
        <SecondaryButton
          title="Add to Mobile Wallet"
          onPress={handleAddToWallet}
          icon={<Ionicons name="wallet-outline" size={18} color={colors.primary} />}
          style={styles.actionMargin}
        />
        <SecondaryButton
          title="Share via WhatsApp"
          onPress={handleShareWhatsApp}
          icon={<Ionicons name="logo-whatsapp" size={18} color={colors.primary} />}
          style={styles.actionMargin}
        />
        <PrimaryButton
          title="Return to Dashboard"
          onPress={onDone}
          style={styles.primaryDone}
        />
      </View>

      <ConfirmationModal
        visible={showWalletModal}
        type="info"
        title="Add to Mobile Wallet"
        message="Integration Note: Requires Apple Wallet PKPass certificate configuration & Google Wallet API Key setup."
        iconName="wallet-outline"
        onClose={() => setShowWalletModal(false)}
      />
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    padding: spacing.lg,
    backgroundColor: colors.surface,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerLeft: {
    flex: 1,
  },
  hospitalName: {
    ...typography.h3,
    color: colors.text,
    marginTop: spacing.xs,
  },
  tokenCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: colors.primaryLight,
    borderWidth: 2,
    borderColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tokenLabel: {
    ...typography.caption,
    fontSize: 9,
    fontWeight: '700',
    color: colors.primary,
  },
  tokenNumber: {
    ...typography.h3,
    color: colors.primary,
    fontWeight: '800',
  },
  gridRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  gridCol: {
    flex: 1,
  },
  fieldLabel: {
    ...typography.caption,
    fontSize: 10,
    fontWeight: '700',
    color: colors.textMuted,
  },
  fieldValue: {
    ...typography.bodyMedium,
    fontWeight: '700',
    color: colors.text,
    marginTop: 2,
  },
  subValue: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  locationBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceSecondary,
    padding: spacing.sm,
    borderRadius: radius.md,
    marginTop: spacing.md,
  },
  locationText: {
    ...typography.bodySmall,
    color: colors.text,
    marginLeft: spacing.xs,
    flex: 1,
  },
  qrContainer: {
    alignItems: 'center',
    marginVertical: spacing.sm,
  },
  qrPlaceholder: {
    padding: spacing.lg,
    backgroundColor: colors.surfaceSecondary,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  qrHash: {
    ...typography.caption,
    fontSize: 10,
    color: colors.textMuted,
    marginTop: spacing.xs,
  },
  qrNotice: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  actions: {
    marginTop: spacing.lg,
  },
  actionMargin: {
    marginBottom: spacing.sm,
  },
  primaryDone: {
    marginTop: spacing.sm,
  },
});
