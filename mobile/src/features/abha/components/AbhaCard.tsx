import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card, BottomSheet, ConfirmationModal } from '@/components/common';
import { colors, typography, spacing, radius } from '@/theme';
import { AbhaAccountModel } from '../types';

export interface AbhaCardProps {
  account: AbhaAccountModel;
  onUnlink?: () => void;
}

export const AbhaCard: React.FC<AbhaCardProps> = ({ account, onUnlink }) => {
  const [showQR, setShowQR] = useState(false);
  const [showUnlinkConfirm, setShowUnlinkConfirm] = useState(false);
  const [showDownloadSuccess, setShowDownloadSuccess] = useState(false);

  const initial = account.nameMasked ? account.nameMasked.charAt(0).toUpperCase() : 'P';

  const handleDownload = () => {
    setShowDownloadSuccess(true);
  };

  return (
    <>
      <Card style={styles.card}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.govtHeader}>National Health Authority</Text>
            <Text style={styles.subHeader}>Government of India</Text>
          </View>
          <View style={styles.verifiedBadge}>
            <Ionicons name="shield-checkmark" size={16} color={colors.primary} />
            <Text style={styles.verifiedText}>ABDM Verified</Text>
          </View>
        </View>

        {/* Body */}
        <View style={styles.body}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initial}</Text>
          </View>

          <View style={styles.details}>
            <Text style={styles.name}>{account.nameMasked || 'Patient Name'}</Text>

            <Text style={styles.label}>ABHA Number</Text>
            <Text style={styles.number}>{account.abhaNumber}</Text>

            <Text style={styles.label}>ABHA Address</Text>
            <Text style={styles.address}>{account.abhaAddress}</Text>

            {account.mobileMasked ? (
              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>Linked Mobile: </Text>
                <Text style={styles.metaValue}>{account.mobileMasked}</Text>
              </View>
            ) : null}
          </View>
        </View>

        {/* Action bar */}
        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => setShowQR(true)}
            activeOpacity={0.7}
          >
            <Ionicons name="qr-code-outline" size={18} color={colors.primary} />
            <Text style={styles.actionText}>View QR</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionBtn}
            onPress={handleDownload}
            activeOpacity={0.7}
          >
            <Ionicons name="download-outline" size={18} color={colors.primary} />
            <Text style={styles.actionText}>Download</Text>
          </TouchableOpacity>

          {onUnlink ? (
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => setShowUnlinkConfirm(true)}
              activeOpacity={0.7}
            >
              <Ionicons name="trash-outline" size={18} color={colors.error} />
              <Text style={[styles.actionText, { color: colors.error }]}>Unlink</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </Card>

      {/* QR Code Modal */}
      <BottomSheet
        visible={showQR}
        onClose={() => setShowQR(false)}
        title="ABHA QR Code"
      >
        <View style={styles.qrContainer}>
          <View style={styles.qrBox}>
            <Ionicons name="qr-code" size={140} color={colors.text} />
          </View>
          <Text style={styles.qrAddress}>{account.abhaAddress}</Text>
          <Text style={styles.qrHint}>
            Scan this QR code at any ABDM-compliant clinic or hospital for instant digital registration.
          </Text>
        </View>
      </BottomSheet>

      {/* Unlink Confirmation */}
      <ConfirmationModal
        visible={showUnlinkConfirm}
        type="danger"
        title="Unlink ABHA Account"
        message="Are you sure you want to unlink your ABHA ID? You will lose real-time access to ABDM-synced medical records in this app."
        confirmText="Unlink ABHA"
        cancelText="Cancel"
        onConfirm={() => {
          setShowUnlinkConfirm(false);
          onUnlink?.();
        }}
        onCancel={() => setShowUnlinkConfirm(false)}
      />

      {/* Download Success Modal */}
      <ConfirmationModal
        visible={showDownloadSuccess}
        type="success"
        title="Download ABHA Card"
        message="Digital ABHA Card downloaded to device storage."
        buttonText="Done"
        onConfirm={() => setShowDownloadSuccess(false)}
        onClose={() => setShowDownloadSuccess(false)}
      />
    </>
  );
};

const styles = StyleSheet.create({
  card: {
    padding: 0,
    backgroundColor: '#F7FBF9',
    borderColor: colors.primaryHover,
    borderWidth: 1.5,
    overflow: 'hidden',
    borderRadius: radius.xl,
    marginVertical: spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.primaryLight,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  govtHeader: {
    ...typography.bodyMedium,
    fontWeight: '700',
    color: colors.text,
  },
  subHeader: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#fff',
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
  },
  verifiedText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.primary,
  },
  body: {
    flexDirection: 'row',
    padding: spacing.lg,
    gap: spacing.md,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    ...typography.h2,
    color: colors.textInverse,
  },
  details: {
    flex: 1,
  },
  name: {
    ...typography.h4,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  label: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: spacing.xs,
  },
  number: {
    ...typography.bodyLarge,
    fontWeight: '700',
    color: colors.text,
    letterSpacing: 1,
  },
  address: {
    ...typography.bodyMedium,
    color: colors.primary,
    fontWeight: '600',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  metaLabel: {
    ...typography.caption,
    color: colors.textMuted,
  },
  metaValue: {
    ...typography.caption,
    color: colors.text,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingVertical: spacing.sm,
    backgroundColor: '#fff',
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
  },
  actionText: {
    ...typography.bodySmall,
    color: colors.primary,
    fontWeight: '600',
  },
  qrContainer: {
    alignItems: 'center',
    padding: spacing.lg,
  },
  qrBox: {
    width: 180,
    height: 180,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  qrAddress: {
    ...typography.bodyMedium,
    color: colors.primary,
    fontWeight: '700',
    marginBottom: spacing.xs,
  },
  qrHint: {
    ...typography.caption,
    color: colors.textMuted,
    textAlign: 'center',
    paddingHorizontal: spacing.md,
    lineHeight: 18,
  },
});
