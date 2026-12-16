import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { supabase, callServer, isSupabaseConfigured } from '../utils/supabase/client';
import type { User, Session } from '@supabase/supabase-js';

export interface AppUser {
  id: string;
  email?: string;
  name?: string;
  phone?: string;
  city?: string;
  role: 'user' | 'verifier' | 'admin';
  createdAt?: string;
}

interface AuthContextType {
  user: AppUser | null;
  session: Session | null;
  loading: boolean;
  isConfigured: boolean;
  signUp: (
    email: string,
    password: string,
    name?: string,
    phone?: string
  ) => Promise<{ data: any; error: Error | null }>;
  signIn: (email: string, password: string) => Promise<{ data: any; error: Error | null }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error: Error | null }>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

function normalizeRole(role?: unknown): 'user' | 'verifier' | 'admin' {
  if (role === 'admin' || role === 'verifier') return role;
  return 'user';
}

function toAppUser(authUser: User, serverProfile?: any): AppUser {
  return {
    id: authUser.id,
    email: serverProfile?.email || authUser.email,
    name:
      serverProfile?.name ||
      authUser.user_metadata?.name ||
      authUser.email?.split('@')[0] ||
      'User',
    phone: serverProfile?.phone || authUser.user_metadata?.phone || '',
    city: serverProfile?.city || 'Bangalore',
    role: normalizeRole(serverProfile?.role ?? authUser.user_metadata?.role),
    createdAt: serverProfile?.createdAt || authUser.created_at,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  const loadFullProfile = useCallback(async (authUser: User | null) => {
    if (!authUser) {
      setUser(null);
      return;
    }

    try {
      const me = await callServer('/users/me');
      setUser(toAppUser(authUser, me?.user));
    } catch {
      // Fall back to verified JWT metadata if KV profile is unavailable
      setUser(toAppUser(authUser));
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    supabase.auth
      .getSession()
      .then(async ({ data: { session: currentSession } }) => {
        if (!mounted) return;
        setSession(currentSession);
        if (currentSession?.user) {
          await loadFullProfile(currentSession.user);
        } else {
          setUser(null);
        }
        if (mounted) setLoading(false);
      })
      .catch(() => {
        if (!mounted) return;
        setSession(null);
        setUser(null);
        setLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, nextSession) => {
      if (!mounted) return;
      setSession(nextSession);
      if (nextSession?.user) {
        await loadFullProfile(nextSession.user);
      } else {
        setUser(null);
      }
      if (mounted) setLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [loadFullProfile]);

  const signUp = async (email: string, password: string, name?: string, phone?: string) => {
    if (!isSupabaseConfigured) {
      return {
        data: null,
        error: new Error('Supabase is not configured. Check your environment variables.'),
      };
    }

    try {
      // Try backend Edge Function signup first (auto-confirms email and initializes KV profile)
      let createdViaServer = false;
      try {
        const serverRes = await callServer('/auth/signup', {
          method: 'POST',
          body: JSON.stringify({ email, password, name, phone }),
        });
        if (serverRes && serverRes.error) {
          return { data: null, error: new Error(serverRes.error) };
        }
        createdViaServer = true;
      } catch (serverErr: any) {
        const msg = (serverErr?.message || '').toLowerCase();
        // If user already exists or validation failed, bubble that error immediately
        if (msg.includes('already') || msg.includes('registered') || msg.includes('password')) {
          return { data: null, error: new Error(serverErr.message) };
        }
      }

      if (createdViaServer) {
        const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInError) {
          return { data: null, error: signInError };
        }
        if (signInData.user) {
          await loadFullProfile(signInData.user);
        }
        return { data: signInData, error: null };
      }

      // Direct Supabase Auth signup fallback if Edge Function route is unavailable
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name: name || email.split('@')[0],
            phone: phone || '',
            role: 'user',
          },
        },
      });
      if (error) {
        return { data: null, error };
      }
      if (data.user && data.session) {
        await loadFullProfile(data.user);
      }
      return { data, error: null };
    } catch (err: any) {
      return {
        data: null,
        error: new Error(err?.message || 'Unable to create account. Please try again.'),
      };
    }
  };

  const signIn = async (email: string, password: string) => {
    if (!isSupabaseConfigured) {
      return {
        data: null,
        error: new Error('Supabase is not configured. Check your environment variables.'),
      };
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        return { data: null, error };
      }
      setSession(data.session);
      if (data.user) {
        await loadFullProfile(data.user);
      }
      return { data, error: null };
    } catch (err: any) {
      return {
        data: null,
        error: new Error(err?.message || 'Sign in failed. Please check your connection.'),
      };
    }
  };

  const signOut = async () => {
    try {
      await supabase.auth.signOut();
    } finally {
      setUser(null);
      setSession(null);
    }
  };

  const resetPassword = async (email: string) => {
    if (!isSupabaseConfigured) {
      return { error: new Error('Supabase is not configured.') };
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/`,
    });
    return { error: error ? new Error(error.message) : null };
  };

  const refreshProfile = async () => {
    if (session?.user) {
      await loadFullProfile(session.user);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        loading,
        isConfigured: isSupabaseConfigured,
        signUp,
        signIn,
        signOut,
        resetPassword,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
