import { createClient } from '@supabase/supabase-js';
import { projectId, publicAnonKey } from '../../../utils/supabase/info';

const supabaseUrl = `https://${projectId}.supabase.co`;

// Singleton Supabase client for frontend use
export const supabase = createClient(supabaseUrl, publicAnonKey);

// Safely retrieve the current Supabase session without throwing on storage/network errors
export const getSafeSession = async () => {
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
  const session = await getSafeSession();
  const token = session?.access_token || publicAnonKey;

  const url = `${supabaseUrl}/functions/v1/make-server-5bf721dd${path}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    const err = new Error(`Server error: ${errorText}`) as Error & { status?: number };
    err.status = response.status;
    throw err;
  }

  return response.json();
};

