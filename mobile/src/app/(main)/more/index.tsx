import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer, AppHeader, Divider, ConfirmationModal } from '@/components/common';
import { Avatar } from '@/components/common/Avatar';
import { useAuthStore } from '@/store/auth.store';
import { useAppointmentStore } from '@/store/appointment.store';
import { useQueueStore } from '@/store/queue.store';
import { usePatientStore } from '@/store/patient.store';
import { colors, typography, spacing, radius } from '@/theme';

// ─── Types ───────────────────────────────────────────────────────────────────

interface MoreRowItem {
  id: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  route?: string;
  onPress?: () => void;
  badge?: string;
  danger?: boolean;
}

interface MoreSection {
  title: string;
  items: MoreRowItem[];
}

// ─── Row Component ────────────────────────────────────────────────────────────

const MoreRow: React.FC<{ item: MoreRowItem }> = ({ item }) => {
  const router = useRouter();

  const handlePress = () => {
    if (item.onPress) {
      item.onPress();
    } else if (item.route) {
      router.push(item.route as any);
    }
  };

  return (
    <TouchableOpacity
      style={styles.row}
      onPress={handlePress}
      activeOpacity={0.7}
    >
      <View style={styles.rowLeft}>
        <View
          style={[
            styles.iconContainer,
            item.danger && styles.iconContainerDanger,
          ]}
        >
          <Ionicons
            name={item.icon}
            size={18}
            color={item.danger ? colors.error : colors.primary}
          />
        </View>
        <Text
          style={[styles.rowLabel, item.danger && styles.rowLabelDanger]}
          numberOfLines={1}
        >
          {item.label}
        </Text>
      </View>
      <View style={styles.rowRight}>
        {item.badge ? (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{item.badge}</Text>
          </View>
        ) : null}
        {!item.danger ? (
          <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
        ) : null}
      </View>
    </TouchableOpacity>
  );
};

// ─── Section Component ────────────────────────────────────────────────────────

const MoreSection: React.FC<{ section: MoreSection }> = ({ section }) => (
  <View style={styles.section}>
    <Text style={styles.sectionTitle}>{section.title}</Text>
    <View style={styles.sectionCard}>
      {section.items.map((item, index) => (
        <React.Fragment key={item.id}>
          <MoreRow item={item} />
          {index < section.items.length - 1 ? (
            <Divider style={styles.rowDivider} />
          ) : null}
        </React.Fragment>
      ))}
    </View>
  </View>
);

// ─── Screen ───────────────────────────────────────────────────────────────────

export default function MoreScreen() {
  const router = useRouter();
  const { logout, user, setMockDataEnabled } = useAuthStore();
  const { clearActiveAppointment, clearPendingBooking } = useAppointmentStore();
  const { clearQueue } = useQueueStore();
  const { clearProfile, profile } = usePatientStore();

  const [signoutModalVisible, setSignoutModalVisible] = useState(false);

  const handleLogout = () => {
    setSignoutModalVisible(true);
  };

  const confirmSignOut = () => {
    setSignoutModalVisible(false);
    logout();
    router.replace('/(auth)/welcome' as any);
  };

  const [clearDataModalVisible, setClearDataModalVisible] = useState(false);
  const [clearSuccessModalVisible, setClearSuccessModalVisible] = useState(false);

  const handleClearAllData = () => {
    setClearDataModalVisible(true);
  };

  const confirmClearAllData = () => {
    setClearDataModalVisible(false);
    clearActiveAppointment();
    clearPendingBooking();
    clearQueue();
    clearProfile();
    setMockDataEnabled(false);
    setClearSuccessModalVisible(true);
  };

  const sections: MoreSection[] = [
    {
      title: 'My Account',
      items: [
        {
          id: 'profile',
          label: 'Profile & Personal Details',
          icon: 'person-outline',
          route: '/more/profile',
        },
        {
          id: 'abha',
          label: 'ABHA Health ID',
          icon: 'id-card-outline',
          route: '/more/abha',
          badge: profile?.abhaLinked ? 'Linked' : 'Not Linked',
        },
        {
          id: 'privacy',
          label: 'Privacy & Security',
          icon: 'shield-checkmark-outline',
          route: '/more/privacy',
        },
      ],
    },
    {
      title: 'Health Services',
      items: [
        {
          id: 'emergency',
          label: 'Emergency Assistance',
          icon: 'alert-circle-outline',
          route: '/emergency',
          badge: '24x7',
        },
        {
          id: 'pharmacy',
          label: 'Pharmacy Delivery',
          icon: 'bag-outline',
          route: '/pharmacy/delivery',
        },
        {
          id: 'hospital',
          label: 'Hospital Directory',
          icon: 'business-outline',
          route: '/more/hospital-directory',
        },
        {
          id: 'services',
          label: 'Departments & Services',
          icon: 'list-outline',
          route: '/more/services-directory',
        },
        {
          id: 'blood',
          label: 'Blood Bank',
          icon: 'water-outline',
          route: '/more/blood-bank',
        },
        {
          id: 'doc-on-call',
          label: 'Doctor on Call',
          icon: 'call-outline',
          route: '/more/doctor-on-call',
        },
        {
          id: 'diagnostics',
          label: 'Diagnostic Centers',
          icon: 'flask-outline',
          route: '/more/diagnostic-centers',
        },
      ],
    },
    {
      title: 'Activity',
      items: [
        {
          id: 'notifications',
          label: 'Notifications',
          icon: 'notifications-outline',
          route: '/notifications',
        },
        {
          id: 'payments',
          label: 'Payment History',
          icon: 'receipt-outline',
          route: '/more/payments',
        },
        {
          id: 'prescriptions',
          label: 'Prescriptions',
          icon: 'document-text-outline',
          route: '/prescriptions',
        },
      ],
    },
    {
      title: 'Preferences',
      items: [
        {
          id: 'settings',
          label: 'Settings',
          icon: 'settings-outline',
          route: '/more/settings',
        },
        {
          id: 'help',
          label: 'Help & Support',
          icon: 'help-circle-outline',
          route: '/more/help',
        },
        {
          id: 'about',
          label: 'About',
          icon: 'information-circle-outline',
          route: '/more/about',
        },
      ],
    },
    {
      title: 'Account Actions',
      items: [
        {
          id: 'clear-data',
          label: 'Clear All App Data',
          icon: 'trash-outline',
          danger: true,
          onPress: handleClearAllData,
        },
        {
          id: 'logout',
          label: 'Sign Out',
          icon: 'log-out-outline',
          danger: true,
          onPress: handleLogout,
        },
      ],
    },
  ];

  return (
    <ScreenContainer padding="none">
      <AppHeader title="More" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* User greeting strip */}
        {user?.fullName ? (
          <TouchableOpacity
            style={styles.userStrip}
            onPress={() => router.push('/more/profile' as any)}
            activeOpacity={0.8}
          >
            <Avatar name={user.fullName} source={user.avatarUrl} size={52} />
            <View style={styles.userStripText}>
              <Text style={styles.userName}>{user.fullName}</Text>
              <Text style={styles.userSub}>View & edit profile →</Text>
            </View>
          </TouchableOpacity>
        ) : null}

        {sections.map((section) => (
          <MoreSection key={section.title} section={section} />
        ))}

        <Text style={styles.versionText}>Patient Portal v1.0</Text>
      </ScrollView>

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

      {/* Clear All App Data Danger Confirmation */}
      <ConfirmationModal
        visible={clearDataModalVisible}
        type="danger"
        title="Clear All App Data"
        message="This will clear all cached data, active session data, and reset the app to an empty state without signing you out. Are you sure?"
        confirmText="Clear All Data"
        cancelText="Cancel"
        onConfirm={confirmClearAllData}
        onCancel={() => setClearDataModalVisible(false)}
      />

      {/* Success Notification Popup */}
      <ConfirmationModal
        visible={clearSuccessModalVisible}
        type="success"
        title="Success"
        message="All app data has been cleared."
        onClose={() => setClearSuccessModalVisible(false)}
      />
    </ScreenContainer>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: spacing['4xl'],
  },
  // User strip
  userStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    backgroundColor: colors.primaryLight,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  userStripText: {
    flex: 1,
  },
  userName: {
    ...typography.h4,
    color: colors.text,
  },
  userSub: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  // Section
  section: {
    paddingHorizontal: spacing.lg,
    marginTop: spacing.lg,
  },
  sectionTitle: {
    ...typography.caption,
    color: colors.textMuted,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: spacing.xs,
    paddingLeft: spacing.xs,
  },
  sectionCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  // Row
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    minHeight: 52,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    flex: 1,
  },
  rowRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  iconContainer: {
    width: 34,
    height: 34,
    borderRadius: radius.md,
    backgroundColor: colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconContainerDanger: {
    backgroundColor: colors.errorBackground,
  },
  rowLabel: {
    ...typography.bodyMedium,
    color: colors.text,
    fontWeight: '500',
    flex: 1,
  },
  rowLabelDanger: {
    color: colors.error,
  },
  rowDivider: {
    marginLeft: spacing.lg + 34 + spacing.md, // align with text, skip icon
  },
  badge: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
    borderRadius: radius.sm,
    marginRight: spacing.xs,
  },
  badgeText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '700',
  },
  // Footer
  versionText: {
    ...typography.caption,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: spacing['2xl'],
    marginBottom: spacing.lg,
  },
});
