import React from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableWithoutFeedback,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, radius, spacing, shadows } from '../../theme';
import { PrimaryButton } from './PrimaryButton';
import { SecondaryButton } from './SecondaryButton';

export type PopupType =
  | 'confirm'
  | 'danger'
  | 'delete'
  | 'success'
  | 'error'
  | 'info'
  | 'warning'
  | 'permission'
  | 'approval';

export interface ConfirmationModalProps {
  visible: boolean;
  title: string;
  message: string;
  type?: PopupType;
  confirmText?: string;
  cancelText?: string;
  buttonText?: string; // Single button alias
  onConfirm?: () => void;
  onCancel?: () => void;
  onClose?: () => void; // Modal close or single-button dismissal
  loading?: boolean;
  isDanger?: boolean;
  singleButton?: boolean;
  iconName?: any;
  iconColor?: string;
  style?: ViewStyle;
}

export const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  visible,
  title,
  message,
  type = 'confirm',
  confirmText,
  cancelText = 'Cancel',
  buttonText,
  onConfirm,
  onCancel,
  onClose,
  loading = false,
  isDanger = false,
  singleButton,
  iconName,
  iconColor,
  style,
}) => {
  const handleCancel = () => {
    if (onCancel) onCancel();
    else if (onClose) onClose();
  };

  const handleConfirm = () => {
    if (onConfirm) onConfirm();
    else if (onClose) onClose();
    else if (onCancel) onCancel();
  };

  const effectiveDanger = isDanger || type === 'danger' || type === 'delete';

  const isSingle =
    singleButton ??
    (!onCancel && (type === 'success' || type === 'error' || type === 'info' || !!buttonText));

  // Determine icon and color based on popup type
  let defaultIcon: any = 'help-circle-outline';
  let defaultColor: string = colors.primary;
  let defaultConfirm = 'Confirm';
  let defaultCancel = 'Cancel';

  switch (type) {
    case 'success':
      defaultIcon = 'checkmark-circle';
      defaultColor = colors.success || '#4CAF50';
      defaultConfirm = 'OK';
      break;
    case 'error':
      defaultIcon = 'alert-circle';
      defaultColor = colors.error || '#FF3B30';
      defaultConfirm = 'OK';
      break;
    case 'info':
      defaultIcon = 'information-circle';
      defaultColor = colors.primary;
      defaultConfirm = 'OK';
      break;
    case 'warning':
      defaultIcon = 'warning';
      defaultColor = '#F59E0B';
      defaultConfirm = 'Proceed';
      break;
    case 'danger':
    case 'delete':
      defaultIcon = 'trash-outline';
      defaultColor = colors.error || '#FF3B30';
      defaultConfirm = 'Delete';
      break;
    case 'permission':
      defaultIcon = 'shield-checkmark-outline';
      defaultColor = colors.primary;
      defaultConfirm = 'Allow';
      defaultCancel = 'Deny';
      break;
    case 'approval':
      defaultIcon = 'checkmark-done-circle-outline';
      defaultColor = colors.success || '#4CAF50';
      defaultConfirm = 'Approve';
      defaultCancel = 'Reject';
      break;
    case 'confirm':
    default:
      defaultIcon = effectiveDanger ? 'alert-circle' : 'help-circle-outline';
      defaultColor = effectiveDanger ? (colors.error || '#FF3B30') : colors.primary;
      defaultConfirm = effectiveDanger ? 'Delete' : 'Confirm';
      defaultCancel = 'Cancel';
      break;
  }

  const finalIcon = iconName || defaultIcon;
  const finalColor = iconColor || defaultColor;
  const finalConfirmText = confirmText || buttonText || defaultConfirm;
  const finalCancelText = cancelText || defaultCancel;

  const isCentered = isSingle || type === 'success' || type === 'error' || type === 'info';

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleCancel}
    >
      <TouchableWithoutFeedback onPress={handleCancel}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={[styles.content, isCentered && styles.centeredContent, style]}>
              {finalIcon ? (
                <View style={styles.iconContainer}>
                  <Ionicons name={finalIcon} size={isSingle ? 60 : 48} color={finalColor} />
                </View>
              ) : null}
              <Text style={[styles.title, isCentered && styles.centeredText]}>{title}</Text>
              <Text style={[styles.message, isCentered && styles.centeredText]}>{message}</Text>
              {isSingle ? (
                <PrimaryButton
                  title={finalConfirmText}
                  onPress={handleConfirm}
                  loading={loading}
                  style={[
                    styles.singleButton,
                    type === 'error' && { backgroundColor: colors.error || '#FF3B30' },
                    effectiveDanger && styles.dangerButton,
                  ]}
                  fullWidth={true}
                />
              ) : (
                <View style={styles.actions}>
                  <SecondaryButton
                    title={finalCancelText}
                    onPress={handleCancel}
                    style={styles.cancelButton}
                    fullWidth={false}
                    disabled={loading}
                  />
                  <PrimaryButton
                    title={finalConfirmText}
                    onPress={handleConfirm}
                    loading={loading}
                    style={[
                      styles.confirmButton,
                      effectiveDanger && styles.dangerButton,
                    ]}
                    fullWidth={false}
                  />
                </View>
              )}
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  content: {
    width: '100%',
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.xl,
    ...shadows.lg,
  },
  centeredContent: {
    alignItems: 'center',
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  title: {
    ...typography.h3,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  message: {
    ...typography.bodyMedium,
    color: colors.textSecondary,
    marginBottom: spacing.xl,
  },
  centeredText: {
    textAlign: 'center',
  },
  singleButton: {
    marginTop: spacing.sm,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  cancelButton: {
    marginRight: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  confirmButton: {
    paddingHorizontal: spacing.lg,
  },
  dangerButton: {
    backgroundColor: colors.error,
  },
});
