import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer, AppHeader, Card, SecondaryButton, ConfirmationModal } from '@/components/common';
import { colors, typography, spacing } from '@/theme';
import { useAuthStore } from '@/store/auth.store';

export default function SettingsScreen() {
  const router = useRouter();
  const logout = useAuthStore((state) => state.logout);
  const [signoutModalVisible, setSignoutModalVisible] = useState(false);

  const confirmSignOut = () => {
    setSignoutModalVisible(false);
    logout();
    router.replace('/(auth)/welcome' as any);
  };

  return (
    <ScreenContainer padding="none">
      <AppHeader title="Settings & Profile" />
      <View style={styles.content}>
        <Card style={styles.card}>
          <Text style={styles.sectionTitle}>Account</Text>
          <Text style={styles.itemText}>Personal Details</Text>
          <Text style={styles.itemText}>Medical History & Allergies</Text>
        </Card>
        <Card style={styles.card}>
          <Text style={styles.sectionTitle}>Preferences</Text>
          <Text style={styles.itemText}>Notifications & Reminders</Text>
          <Text style={styles.itemText}>Language Settings</Text>
        </Card>
        <SecondaryButton title="Sign Out" onPress={() => setSignoutModalVisible(true)} style={styles.marginTop} />
      </View>

      {/* Reusable Sign Out Confirmation Popup */}
      <ConfirmationModal
        visible={signoutModalVisible}
        title="Sign Out"
        message="Are you sure you want to sign out of your account? You will need to log in again with your phone number."
        confirmText="Sign Out"
        cancelText="Cancel"
        isDanger={true}
        iconName="log-out-outline"
        onConfirm={confirmSignOut}
        onCancel={() => setSignoutModalVisible(false)}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    padding: spacing.lg,
  },
  card: {
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  sectionTitle: {
    ...typography.h4,
    color: colors.primary,
    marginBottom: spacing.sm,
  },
  itemText: {
    ...typography.bodyMedium,
    color: colors.text,
    paddingVertical: spacing.xs,
  },
  marginTop: {
    marginTop: spacing.lg,
  },
});
