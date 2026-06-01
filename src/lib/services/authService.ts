/**
 * authService.ts
 * Abstraction layer for authentication.
 * Switches between Mock (Zustand in-memory) and real Supabase Auth.
 */

import type { Profile } from '../types';

const IS_MOCK = process.env.NEXT_PUBLIC_USE_MOCK_DATA === 'true';

// ============================================================
// MOCK AUTH IMPLEMENTATION
// ============================================================

async function mockGetCurrentUser(): Promise<Profile | null> {
  if (typeof window === 'undefined') return null;
  const { useMockStore } = await import('../../store/mockStore');
  const state = useMockStore.getState();
  return state.currentUser;
}

async function mockLogin(email: string, password: string): Promise<Profile> {
  const { useMockStore } = await import('../../store/mockStore');
  return useMockStore.getState().login(email, password);
}

async function mockLoginAsAgent(): Promise<Profile> {
  const { useMockStore } = await import('../../store/mockStore');
  return useMockStore.getState().loginAsAgent();
}

async function mockSignUp(
  email: string,
  _password: string,
  fullName: string
): Promise<Profile> {
  await new Promise((r) => setTimeout(r, 800));
  const { useMockStore } = await import('../../store/mockStore');
  const { generateId, generateTimestamp } = await import('../mockData');

  const newProfile: Profile = {
    id: generateId('user'),
    email,
    full_name: fullName,
    avatar_url: null,
    role: 'user',
    stripe_customer_id: null,
    is_premium: false,
    created_at: generateTimestamp(),
    updated_at: generateTimestamp(),
  };

  useMockStore.setState((state) => ({
    profiles: [...state.profiles, newProfile],
    currentUserId: newProfile.id,
    currentUser: newProfile,
  }));

  return newProfile;
}

async function mockLogout(): Promise<void> {
  await new Promise((r) => setTimeout(r, 300));
  const { useMockStore } = await import('../../store/mockStore');
  useMockStore.getState().logout();
}

// ============================================================
// REAL AUTH IMPLEMENTATION (Supabase)
// ============================================================

async function realGetCurrentUser(): Promise<Profile | null> {
  try {
    const { getSupabaseBrowserClient } = await import('../supabase');
    const supabase = getSupabaseBrowserClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;

    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    return profile as Profile | null;
  } catch {
    return null;
  }
}

async function realLogin(email: string, password: string): Promise<Profile> {
  const { getSupabaseBrowserClient } = await import('../supabase');
  const supabase = getSupabaseBrowserClient();

  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  if (!data.user) throw new Error('Login failed');

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', data.user.id)
    .single();

  if (profileError) throw profileError;
  return profile as Profile;
}

async function realSignUp(
  email: string,
  password: string,
  fullName: string
): Promise<Profile> {
  const { getSupabaseBrowserClient } = await import('../supabase');
  const supabase = getSupabaseBrowserClient();

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName } },
  });

  if (error) throw error;
  if (!data.user) throw new Error('Sign up failed');

  // Profile is auto-created by the trigger
  await new Promise((r) => setTimeout(r, 500));
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', data.user.id)
    .single();

  if (profileError) throw profileError;
  return profile as Profile;
}

async function realLogout(): Promise<void> {
  const { getSupabaseBrowserClient } = await import('../supabase');
  const supabase = getSupabaseBrowserClient();
  await supabase.auth.signOut();
}

// ============================================================
// EXPORTED SERVICE (conditional routing)
// ============================================================

export const authService = {
  getCurrentUser: IS_MOCK ? mockGetCurrentUser : realGetCurrentUser,
  login: IS_MOCK ? mockLogin : realLogin,
  loginAsAgent: IS_MOCK ? mockLoginAsAgent : realLogin,
  signUp: IS_MOCK ? mockSignUp : realSignUp,
  logout: IS_MOCK ? mockLogout : realLogout,
};
