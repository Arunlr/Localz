import { createClient } from '@supabase/supabase-js';
import { projectId, publicAnonKey, isSupabaseConfigured } from '../../../utils/supabase/info';

export const supabaseUrl = projectId ? `https://${projectId}.supabase.co` : '';

// Singleton Supabase client for frontend use
export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  publicAnonKey || 'placeholder-anon-key'
);

export { isSupabaseConfigured };

// Safely retrieve the current Supabase session without throwing on storage/network errors
export const getSafeSession = async () => {
  if (!isSupabaseConfigured) return null;
  try {
    const { data } = await supabase.auth.getSession();
    return data.session ?? null;
  } catch {
    return null;
  }
};

export const hasActiveSupabaseSession = async (): Promise<boolean> => {
  const session = await getSafeSession();
  return Boolean(session?.access_token);
};

// Helper to call the backend edge function server
export const callServer = async (path: string, options?: RequestInit) => {
  if (!isSupabaseConfigured) {
    throw new Error('Supabase environment variables (VITE_SUPABASE_PROJECT_ID / VITE_SUPABASE_ANON_KEY) are not configured.');
  }

  const session = await getSafeSession();
  const token = session?.access_token || publicAnonKey;

  const url = `${supabaseUrl}/functions/v1/make-server-5bf721dd${path}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    let parsedMessage = errorText;
    try {
      const parsed = JSON.parse(errorText);
      parsedMessage = parsed.error || parsed.message || errorText;
    } catch {
      // keep raw error text
    }
    const err = new Error(parsedMessage || `Request failed (${response.status})`) as Error & { status?: number };
    err.status = response.status;
    throw err;
  }

  return response.json();
};
