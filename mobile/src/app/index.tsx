import { Redirect } from 'expo-router';
import { useAuthStore } from '@/store/auth.store';

/**
 * Root index — Auth guard.
 *
 * Checks global auth state and redirects accordingly:
 *  - If authenticated + profile complete → /(main)/home
 *  - If authenticated + profile incomplete → /(auth)/onboarding/step-1
 *  - If not authenticated → /(auth)/welcome
 */
export default function Index() {
  const { isAuthenticated, user } = useAuthStore();

  if (isAuthenticated) {
    if (user?.isProfileComplete) {
      return <Redirect href="/(main)/home" />;
    }
    return <Redirect href="/(auth)/onboarding/profile" />;
  }

  return <Redirect href="/(auth)/welcome" />;
}
