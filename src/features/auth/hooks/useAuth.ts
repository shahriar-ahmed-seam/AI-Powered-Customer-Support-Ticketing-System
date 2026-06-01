'use client';

import { useCallback, useState } from 'react';
import { useRouter } from 'next/navigation';
import { authService } from '@/lib/services/authService';
import { toast } from '@/hooks/use-toast';

export type AuthMode = 'sign_in' | 'sign_up';

interface Credentials {
  email: string;
  password: string;
  fullName?: string;
}

interface UseAuthResult {
  isLoading: boolean;
  submit: (mode: AuthMode, creds: Credentials) => Promise<void>;
  quickLogin: (role: 'user' | 'agent') => Promise<void>;
}

/**
 * Wraps authService with navigation, loading state, and user feedback.
 * Keeps the login page declarative.
 */
export function useAuth(): UseAuthResult {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const submit = useCallback(
    async (mode: AuthMode, { email, password, fullName }: Credentials) => {
      setIsLoading(true);
      try {
        if (mode === 'sign_up') {
          await authService.signUp(email, password, fullName ?? '');
          toast({ title: 'Account created', description: 'Welcome to SupportAI.' });
        } else {
          await authService.login(email, password);
          toast({ title: 'Welcome back', description: 'Logged in successfully.' });
        }
        router.push('/user');
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Authentication failed';
        toast({ title: 'Error', description: msg, variant: 'destructive' });
      } finally {
        setIsLoading(false);
      }
    },
    [router]
  );

  const quickLogin = useCallback(
    async (role: 'user' | 'agent') => {
      setIsLoading(true);
      try {
        if (role === 'agent') {
          await authService.loginAsAgent('', '');
          router.push('/agent/board');
        } else {
          await authService.login('alice@example.com', 'password');
          router.push('/user');
        }
        toast({ title: 'Quick login successful' });
      } catch {
        toast({ title: 'Error', description: 'Quick login failed', variant: 'destructive' });
      } finally {
        setIsLoading(false);
      }
    },
    [router]
  );

  return { isLoading, submit, quickLogin };
}
