import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Switch, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer, BackHeader, Card, Divider, ConfirmationModal, PopupType } from '@/components/common';
import { colors, typography, spacing } from '@/theme';

export default function SettingsScreen() {
  const router = useRouter();
  const [notifications, setNotifications] = useState(true);
  const [whatsappUpdates, setWhatsappUpdates] = useState(false);
  const [biometricLock, setBiometricLock] = useState(true);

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

  const handleClearCache = () => {
    setPopupConfig({
      visible: true,
      title: 'Clear Cache',
      message: 'Are you sure you want to clear app cache? This will not delete your personal data.',
      type: 'danger',
      confirmText: 'Clear',
      onConfirm: () => {
        setPopupConfig({
          visible: true,
          title: 'Success',
          message: 'Cache cleared successfully.',
          type: 'success',
        });
      },
    });
  };

  const SettingsRow = ({ icon, title, subtitle, rightElement, onPress, isDestructive }: any) => (
    <TouchableOpacity 
      style={styles.row} 
      onPress={onPress}
      disabled={!onPress}
    >
      <View style={[styles.iconContainer, isDestructive && { backgroundColor: colors.errorBackground }]}>
        <Ionicons name={icon} size={20} color={isDestructive ? colors.error : colors.primary} />
      </View>
      <View style={styles.rowInfo}>
        <Text style={[styles.rowTitle, isDestructive && { color: colors.error }]}>{title}</Text>
        {subtitle && <Text style={styles.rowSubtitle}>{subtitle}</Text>}
      </View>
      {rightElement || (onPress && <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />)}
    </TouchableOpacity>
  );

  return (
    <ScreenContainer padding="none">
      <BackHeader title="Settings" onBackPress={() => router.back()} />
      
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        <Text style={styles.sectionTitle}>Preferences</Text>
        <Card style={styles.card}>
          <SettingsRow 
            icon="language-outline" 
            title="App Language" 
            subtitle="English" 
            onPress={() => setPopupConfig({ visible: true, title: 'Language', message: 'Language selection coming soon.', type: 'info' })} 
          />
          <Divider style={styles.divider} />
          <SettingsRow 
            icon="moon-outline" 
            title="Theme" 
            subtitle="Light Mode" 
            onPress={() => setPopupConfig({ visible: true, title: 'Theme', message: 'Dark mode support coming soon.', type: 'info' })} 
          />
        </Card>

        <Text style={styles.sectionTitle}>Notifications</Text>
        <Card style={styles.card}>
          <SettingsRow 
            icon="notifications-outline" 
            title="Push Notifications" 
            subtitle="Appointments, Meds, Reports"
            rightElement={
              <Switch 
                value={notifications} 
                onValueChange={setNotifications} 
                trackColor={{ false: colors.border, true: colors.primary }}
              />
            } 
          />
          <Divider style={styles.divider} />
          <SettingsRow 
            icon="logo-whatsapp" 
            title="WhatsApp Updates" 
            subtitle="Receive alerts on WhatsApp"
            rightElement={
              <Switch 
                value={whatsappUpdates} 
                onValueChange={setWhatsappUpdates} 
                trackColor={{ false: colors.border, true: colors.primary }}
              />
            } 
          />
        </Card>

        <Text style={styles.sectionTitle}>Security & Privacy</Text>
        <Card style={styles.card}>
          <SettingsRow 
            icon="finger-print-outline" 
            title="Biometric Lock" 
            subtitle="Require Face ID / Touch ID"
            rightElement={
              <Switch 
                value={biometricLock} 
                onValueChange={setBiometricLock} 
                trackColor={{ false: colors.border, true: colors.primary }}
              />
            } 
          />
        </Card>

        <Text style={styles.sectionTitle}>Storage & Data</Text>
        <Card style={styles.card}>
          <SettingsRow 
            icon="trash-bin-outline" 
            title="Clear App Cache" 
            subtitle="124 MB used"
            onPress={handleClearCache}
            isDestructive
          />
        </Card>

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
  sectionTitle: {
    ...typography.caption,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.sm,
    marginLeft: spacing.xs,
    marginTop: spacing.md,
  },
  card: {
    padding: 0,
    overflow: 'hidden',
    marginBottom: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  rowInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  rowTitle: {
    ...typography.bodyMedium,
    color: colors.text,
    fontWeight: '500',
  },
  rowSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  divider: {
    marginHorizontal: spacing.md,
  },
});
