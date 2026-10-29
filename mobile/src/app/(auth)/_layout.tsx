import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

/**
 * Auth stack navigator.
 * Covers: Splash → Step 1 → OTP → Onboarding steps
 * All screens in this group are unauthenticated.
 */
export default function AuthLayout() {
  return (
    <>
      {/* Re-declare dark style here: nested Stack navigators on iOS can
          reset the status bar to the system default, overriding the root
          layout's <StatusBar>. Declaring it in every navigator context
          ensures dark icons across the light-background auth screens. */}
      <StatusBar style="dark" translucent />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="welcome" />
        <Stack.Screen name="register" />
        <Stack.Screen name="otp" />
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="terms" />
        <Stack.Screen name="privacy" />
      </Stack>
    </>
  );
}
