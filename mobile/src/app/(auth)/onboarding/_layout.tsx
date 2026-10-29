import { Stack } from 'expo-router';

/**
 * Onboarding sub-stack navigator.
 * Contains: step-1, step-2, profile (personalize profile).
 */
export default function OnboardingLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="profile" />
      <Stack.Screen name="done" />
    </Stack>
  );
}
