import { Stack, usePathname } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { Platform } from 'react-native';

/**
 * Root Stack Navigator
 *
 * All screens registered here are accessible globally — from any tab.
 * The (main) group provides the tab bar. Screens outside (main) are
 * pushed on top of the active tab, preserving tab bar context unless
 * the screen uses presentation: 'fullScreenModal' or 'modal'.
 *
 * Navigation architecture (5 primary tabs):
 *   HOME   → /doctors, /appointments/queue/[id], /emergency, /notifications
 *   VISITS → /doctors/*, /appointments/*, /consultation/*
 *   VAULT  → /prescriptions
 *   FAMILY → (main)/family/[memberId]
 *   MORE   → /emergency, /notifications, /pharmacy/*, /prescriptions, /more/*
 */
export default function RootLayout() {
  const pathname = usePathname();

  useEffect(() => {
    if (Platform.OS === 'web') {
      // 1. Reset standard window scroll
      window.scrollTo(0, 0);
      if (document.body) document.body.scrollTop = 0;
      
      // 2. Reset any React Native Web ScrollView elements (which use overflow properties)
      const scrollables = document.querySelectorAll(
        '[style*="overflow-y: scroll"], [style*="overflow-y: auto"], [style*="overflow: auto"], [style*="overflow: scroll"]'
      );
      scrollables.forEach((el) => {
        el.scrollTop = 0;
      });
    }
  }, [pathname]);

  return (
    <>
      {/*
       * style="dark" → dark icons/text (time, battery, signal) — readable on the
       * app's light/white background on both iOS and Android.
       * translucent={true} (Android default in Expo) keeps the safe-area-context
       * insets intact so content is never pushed under the status bar.
       */}
      <StatusBar style="dark" translucent />
      <Stack screenOptions={{ headerShown: false }}>
      {/* ── Core ─────────────────────────────────────────────────────────── */}
      <Stack.Screen name="index" />
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(main)" />

      {/* ── Doctor Discovery & Booking (Visits tab context) ──────────────── */}
      <Stack.Screen name="doctors/index" />
      <Stack.Screen name="doctors/[doctorId]/index" />
      <Stack.Screen name="doctors/[doctorId]/schedule" />
      <Stack.Screen name="doctors/booking/[doctorId]" />

      {/* ── Appointment Flows (Visits tab context) ───────────────────────── */}
      <Stack.Screen name="appointments/index" />
      <Stack.Screen name="appointments/queue/[id]" />
      <Stack.Screen
        name="appointments/boarding-pass/[id]"
        options={{ presentation: 'modal' }}
      />
      <Stack.Screen name="appointments/payment/[id]" />

      {/* ── Teleconsultation (Visits tab context) ────────────────────────── */}
      <Stack.Screen name="consultation/waiting-room/[id]" />
      <Stack.Screen name="consultation/room/[id]" />

      {/* ── Emergency (Home quick action + More tab context) ─────────────── */}
      <Stack.Screen name="emergency/index" />
      <Stack.Screen name="emergency/status/[ticketId]" />

      {/* ── Notifications (Home header + More tab context) ───────────────── */}
      <Stack.Screen name="notifications/index" />

      {/* ── Health Records (Vault tab context) ───────────────────────────── */}
      <Stack.Screen name="prescriptions/index" />

      {/* ── Pharmacy (More tab context) ──────────────────────────────────── */}
      <Stack.Screen name="pharmacy/delivery" />

      {/* ── More Sub-screens (More tab context) ──────────────────────────── */}
      <Stack.Screen name="more/profile" />
      <Stack.Screen name="more/abha" />
      <Stack.Screen name="more/privacy" />
      <Stack.Screen name="more/hospital-directory" />
      <Stack.Screen name="more/services-directory" />
      <Stack.Screen name="more/blood-bank" />
      <Stack.Screen name="more/doctor-on-call" />
      <Stack.Screen name="more/diagnostic-centers" />
      <Stack.Screen name="more/payments" />
      <Stack.Screen name="more/settings" />
      <Stack.Screen name="more/help" />
      <Stack.Screen name="more/about" />

      {/* ── Dev / Demo ───────────────────────────────────────────────────── */}
      <Stack.Screen name="demo" />
    </Stack>
    </>
  );
}
