/// <reference types="vite/client" />
/* Supabase client configuration loaded from Vite environment variables */

export const projectId: string = import.meta.env.VITE_SUPABASE_PROJECT_ID || '';
export const publicAnonKey: string = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured: boolean = Boolean(projectId && publicAnonKey);
