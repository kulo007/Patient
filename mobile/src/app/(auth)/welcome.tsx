import React from 'react';
import { useRouter } from 'expo-router';
import { useAuth } from '@/features/auth/useAuth';
import { OnboardingScreen } from '@/screens/OnboardingScreen';

export default function WelcomeRoute() {
  const router = useRouter();
  const { loginWithGoogle, isLoading } = useAuth();

  const handleGoogleAuth = async () => {
    try {
      const res = await loginWithGoogle();
      if (res?.isNewUser) {
        router.replace('/(auth)/onboarding/profile' as any);
      } else {
        router.replace('/(main)/home' as any);
      }
    } catch {
      // handled in hook
    }
  };

  const handleMobileAuth = () => {
    router.push('/(auth)/register' as any);
  };

  return (
    <OnboardingScreen
      onContinueMobile={handleMobileAuth}
      onContinueGoogle={handleGoogleAuth}
      isGoogleLoading={isLoading}
    />
  );
}
