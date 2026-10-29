import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Switch } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer, BackHeader, Divider, Card, ConfirmationModal, PopupType } from '@/components/common';
import { colors, typography, spacing, radius } from '@/theme';

interface ToggleSettingProps {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
  value: boolean;
  onValueChange: (v: boolean) => void;
}

const ToggleSetting = ({ icon, title, description, value, onValueChange }: ToggleSettingProps) => (
  <View style={styles.settingRow}>
    <View style={styles.settingIcon}>
      <Ionicons name={icon} size={20} color={colors.primary} />
    </View>
    <View style={styles.settingText}>
      <Text style={styles.settingTitle}>{title}</Text>
      <Text style={styles.settingDesc}>{description}</Text>
    </View>
    <Switch 
      value={value} 
      onValueChange={onValueChange} 
      trackColor={{ false: colors.border, true: colors.primaryLight }}
      thumbColor={value ? colors.primary : '#f4f3f4'}
    />
  </View>
);

interface ActionSettingProps {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  danger?: boolean;
  onPress: () => void;
}

const ActionSetting = ({ icon, title, danger, onPress }: ActionSettingProps) => (
  <TouchableOpacity style={styles.actionRow} onPress={onPress}>
    <View style={[styles.settingIcon, danger && styles.settingIconDanger]}>
      <Ionicons name={icon} size={20} color={danger ? colors.error : colors.primary} />
    </View>
    <Text style={[styles.actionTitle, danger && styles.actionTitleDanger]}>{title}</Text>
    <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
  </TouchableOpacity>
);

export default function PrivacySecurityScreen() {
  const router = useRouter();
  
  const [biometricEnabled, setBiometricEnabled] = useState(true);

  const mockDevices = [
    { id: '1', name: 'iPhone 14 Pro', location: 'Mumbai, India', active: true },
    { id: '2', name: 'MacBook Air M2', location: 'Mumbai, India', active: false },
  ];

  const [popupConfig, setPopupConfig] = useState<{
    visible: boolean;
    title: string;
    message: string;
    type?: PopupType;
    confirmText?: string;
    onConfirm?: () => void;
  }>({
    visible: false,
    title: '',
    message: '',
  });

  const closePopup = () => setPopupConfig((prev) => ({ ...prev, visible: false }));

  const handleDeleteAccount = () => {
    setPopupConfig({
      visible: true,
      title: 'Delete Account',
      message: 'Are you sure you want to permanently delete your account and all associated health records? This action cannot be undone.',
      type: 'danger',
      confirmText: 'Delete Account',
      onConfirm: () => {
        setPopupConfig({
          visible: true,
          title: 'Account Deleted',
          message: 'Your account has been scheduled for permanent removal.',
          type: 'info',
        });
      },
    });
  };

  const handleLogoutAll = () => {
    setPopupConfig({
      visible: true,
      title: 'Log Out Other Devices',
      message: 'Are you sure you want to log out of all other active sessions and devices?',
      type: 'confirm',
      confirmText: 'Log Out Devices',
      onConfirm: () => {
        setPopupConfig({
          visible: true,
          title: 'Success',
          message: 'Logged out of all other devices.',
          type: 'success',
        });
      },
    });
  };

  return (
    <ScreenContainer padding="none">
      <BackHeader title="Privacy & Security" onBackPress={() => router.back()} />
      
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Authentication */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Authentication</Text>
          <Card style={styles.card}>
            <ToggleSetting 
              icon="finger-print-outline" 
              title="Biometric Login" 
              description="Use Face ID or Touch ID to log in securely."
              value={biometricEnabled}
              onValueChange={setBiometricEnabled}
            />
          </Card>
        </View>

        {/* Active Sessions */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Active Devices</Text>
            <TouchableOpacity onPress={handleLogoutAll}>
              <Text style={styles.linkText}>Log out all</Text>
            </TouchableOpacity>
          </View>
          <Card style={styles.card}>
            {mockDevices.map((device, index) => (
              <React.Fragment key={device.id}>
                <View style={styles.deviceRow}>
                  <Ionicons name={device.name.includes('iPhone') ? 'phone-portrait-outline' : 'laptop-outline'} size={24} color={colors.textSecondary} />
                  <View style={styles.deviceInfo}>
                    <Text style={styles.deviceName}>{device.name} {device.active && <Text style={styles.activeTag}>(Current)</Text>}</Text>
                    <Text style={styles.deviceLocation}>{device.location}</Text>
                  </View>
                </View>
                {index < mockDevices.length - 1 && <Divider style={styles.divider} />}
              </React.Fragment>
            ))}
          </Card>
        </View>

        {/* Legal */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Legal</Text>
          <Card style={styles.card}>
            <ActionSetting icon="document-text-outline" title="Privacy Policy" onPress={() => router.push('/(auth)/privacy' as any)} />
            <Divider style={styles.divider} />
            <ActionSetting icon="newspaper-outline" title="Terms of Service" onPress={() => router.push('/(auth)/terms' as any)} />
          </Card>
        </View>

        {/* Danger Zone */}
        <View style={styles.section}>
          <Card style={[styles.card, { borderColor: colors.errorBackground, borderWidth: 1 }]}>
            <ActionSetting icon="trash-outline" title="Delete Account" danger onPress={handleDeleteAccount} />
          </Card>
        </View>

      </ScrollView>

      <ConfirmationModal
        visible={popupConfig.visible}
        type={popupConfig.type}
        title={popupConfig.title}
        message={popupConfig.message}
        confirmText={popupConfig.confirmText}
        onConfirm={() => {
          if (popupConfig.onConfirm) {
            popupConfig.onConfirm();
          } else {
            closePopup();
          }
        }}
        onCancel={closePopup}
        onClose={closePopup}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing['4xl'],
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    ...typography.h4,
    color: colors.text,
    marginBottom: spacing.md,
  },
  linkText: {
    ...typography.bodySmall,
    color: colors.primary,
    fontWeight: '600',
  },
  card: {
    padding: 0,
    backgroundColor: colors.surface,
  },
  divider: {
    marginVertical: 0,
    marginLeft: 52, // align with text
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
  },
  settingIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    backgroundColor: colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  settingIconDanger: {
    backgroundColor: colors.errorBackground,
  },
  settingText: {
    flex: 1,
    paddingRight: spacing.md,
  },
  settingTitle: {
    ...typography.bodyMedium,
    color: colors.text,
    fontWeight: '500',
    marginBottom: 2,
  },
  settingDesc: {
    ...typography.caption,
    color: colors.textMuted,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
  },
  actionTitle: {
    ...typography.bodyMedium,
    color: colors.text,
    fontWeight: '500',
    flex: 1,
  },
  actionTitleDanger: {
    color: colors.error,
  },
  deviceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
  },
  deviceInfo: {
    marginLeft: spacing.md,
  },
  deviceName: {
    ...typography.bodyMedium,
    color: colors.text,
    fontWeight: '500',
  },
  activeTag: {
    color: colors.success,
    fontWeight: '600',
  },
  deviceLocation: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: 2,
  },
});
