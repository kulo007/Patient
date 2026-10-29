import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { colors, spacing, typography } from '@/theme';

interface TabIconProps {
  iconName: keyof typeof Ionicons.glyphMap;
  iconNameActive: keyof typeof Ionicons.glyphMap;
  focused: boolean;
  color: string;
  size: number;
  label: string;
}

/**
 * Premium tab icon renderer.
 * Shows a colored pill indicator above the icon when the tab is active.
 * Swaps to a filled icon variant when focused.
 */
const TabBarIcon: React.FC<TabIconProps> = ({
  iconName,
  iconNameActive,
  focused,
  color,
  size,
  label,
}) => (
  <View style={styles.iconWrapper}>
    {focused && <View style={styles.activePill} />}
    <Ionicons
      name={focused ? iconNameActive : iconName}
      size={size}
      color={color}
    />
    <Text
      style={[
        styles.tabLabel,
        { color },
        focused && styles.tabLabelActive,
      ]}
      numberOfLines={1}
    >
      {label}
    </Text>
  </View>
);

// ─── Layout ───────────────────────────────────────────────────────────────────

/**
 * Primary Bottom Tab Navigator — 5 tabs
 *
 * Tab hierarchy:
 *   1. Home   — Dashboard, live queue summary, quick actions, specialties, recent Rx
 *   2. Visits — Doctor discovery & booking, live queue/token, boarding pass,
 *               teleconsult waiting room & video room, past visits
 *   3. Vault  — Health records, prescriptions, lab reports, imaging, vitals
 *   4. Family — Family members, add dependent, member-level health access
 *   5. More   — Profile, notifications, emergency, pharmacy, directories,
 *               payments, settings, help, about, logout
 *
 * Navigation rules:
 *   - Bottom tabs are ONLY top-level destinations.
 *   - All detail/task/flow screens (doctors, booking, queue, consultation,
 *     emergency, notifications, pharmacy, prescriptions) live in the root
 *     Stack navigator and are pushed via router.push() on top of any tab.
 *   - Boarding pass uses presentation: 'modal' in the root Stack.
 *   - Video consultation room is a full-screen Stack screen (no tabs shown).
 *   - Emergency: Home quick action + More → Emergency row.
 *   - Notifications: Home header bell + More → Notifications row.
 */
export default function MainLayout() {
  return (
    <>
      {/* Re-declare dark style: tab navigators on iOS can reset the status
          bar to the system default. Explicit declaration in every navigator
          context keeps icons dark over the light-background main screens. */}
      <StatusBar style="dark" translucent />
      <Tabs
        screenOptions={{
          headerShown: false,
          // Hide the default tab bar label — our TabBarIcon renders its own label
          tabBarShowLabel: false,
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.textMuted,
          tabBarStyle: styles.tabBar,
          unmountOnBlur: true,
        }}
      >
      {/* ── TAB 1: Home ──────────────────────────────────────────────────── */}
      <Tabs.Screen
        name="home/index"
        options={{
          title: 'Home',
          tabBarIcon: ({ focused, color, size }) => (
            <TabBarIcon
              iconName="home-outline"
              iconNameActive="home"
              focused={focused}
              color={color}
              size={size}
              label="Home"
            />
          ),
        }}
      />

      {/* ── TAB 2: Visits ────────────────────────────────────────────────── */}
      {/*
        Child screens pushed from this tab's context:
          /doctors                         — Doctor discovery list
          /doctors/[doctorId]              — Doctor profile
          /doctors/[doctorId]/schedule     — Doctor schedule
          /doctors/booking/[doctorId]      — Appointment booking form
          /appointments/queue/[id]         — Live OPD queue / token tracker
          /appointments/boarding-pass/[id] — Digital boarding pass (modal)
          /appointments/payment/[id]       — Payment checkout
          /consultation/waiting-room/[id]  — Virtual teleconsult waiting room
          /consultation/room/[id]          — Live video consultation (full-screen)
          (main)/visits/[id]               — Appointment detail (Phase 7)
      */}
      <Tabs.Screen
        name="visits/index"
        options={{
          title: 'Visits',
          tabBarIcon: ({ focused, color, size }) => (
            <TabBarIcon
              iconName="calendar-outline"
              iconNameActive="calendar"
              focused={focused}
              color={color}
              size={size}
              label="Visits"
            />
          ),
        }}
      />

      {/* ── TAB 3: Vault ─────────────────────────────────────────────────── */}
      {/*
        Child screens pushed from this tab's context:
          (main)/vault/[recordId] — Record detail / PDF viewer (Phase 10)
          /prescriptions          — Prescriptions list (Phase 7)
      */}
      <Tabs.Screen
        name="vault/index"
        options={{
          title: 'Vault',
          tabBarIcon: ({ focused, color, size }) => (
            <TabBarIcon
              iconName="folder-open-outline"
              iconNameActive="folder-open"
              focused={focused}
              color={color}
              size={size}
              label="Vault"
            />
          ),
        }}
      />

      {/* ── TAB 4: Family ────────────────────────────────────────────────── */}
      {/*
        Child screens pushed from this tab's context:
          (main)/family/[memberId] — Family member dashboard (Phase 11)
      */}
      <Tabs.Screen
        name="family/index"
        options={{
          title: 'Family',
          tabBarIcon: ({ focused, color, size }) => (
            <TabBarIcon
              iconName="people-outline"
              iconNameActive="people"
              focused={focused}
              color={color}
              size={size}
              label="Family"
            />
          ),
        }}
      />

      {/* ── TAB 5: More ──────────────────────────────────────────────────── */}
      {/*
        Child screens navigable from More hub:
          /more/profile, /more/abha, /more/privacy,
          /emergency, /pharmacy/delivery,
          /more/hospital-directory, /more/blood-bank,
          /more/doctor-on-call, /more/diagnostic-centers,
          /notifications, /more/payments, /prescriptions,
          /more/settings, /more/help, /more/about
      */}
      <Tabs.Screen
        name="more/index"
        options={{
          title: 'More',
          tabBarIcon: ({ focused, color, size }) => (
            <TabBarIcon
              iconName="grid-outline"
              iconNameActive="grid"
              focused={focused}
              color={color}
              size={size}
              label="More"
            />
          ),
        }}
      />

      {/* ── Hidden: legacy settings (preserved, not deleted) ─────────────── */}
      <Tabs.Screen
        name="settings/index"
        options={{ href: null }}
      />

      {/* ── Detail screens — hide tab bar ───────────────────────────────────
           These child/detail screens live inside the (main) tab group, so
           React Navigation would normally show the tab bar on them.
           tabBarStyle: { display: 'none' } suppresses it entirely.
           href: null prevents a spurious tab-bar button from appearing.
      */}
      <Tabs.Screen
        name="visits/[id]"
        options={{
          href: null,
          tabBarStyle: { display: 'none' },
        }}
      />
      <Tabs.Screen
        name="vault/[recordId]"
        options={{
          href: null,
          tabBarStyle: { display: 'none' },
        }}
      />
      <Tabs.Screen
        name="family/[memberId]"
        options={{
          href: null,
          tabBarStyle: { display: 'none' },
        }}
      />
    </Tabs>
    </>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: colors.surface,
    borderTopColor: colors.border,
    borderTopWidth: 1,
    height: Platform.OS === 'ios' ? 80 : 64,
    paddingBottom: Platform.OS === 'ios' ? 20 : 4,
    paddingTop: 0,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },
  iconWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: spacing.xs,
    width: 56,
    minHeight: 48,
    position: 'relative',
  },
  activePill: {
    position: 'absolute',
    top: 0,
    width: 28,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.primary,
  },
  tabLabel: {
    ...typography.caption,
    fontWeight: '600',
    marginTop: spacing.xxs,
    fontSize: 10,
  },
  tabLabelActive: {
    fontWeight: '700',
  },
});
