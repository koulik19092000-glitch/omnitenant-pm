import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Read optional environment variables from Vite
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const isCloudDbConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase: SupabaseClient | null = isCloudDbConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

/**
 * Helper to set PostgreSQL RLS session tenant ID before running queries
 */
export const setDbTenantContext = async (tenantId: string): Promise<void> => {
  if (!supabase) return;
  try {
    await supabase.rpc('set_app_tenant_context', { p_tenant_id: tenantId });
  } catch {
    // Falls back gracefully if RPC is not defined
  }
};
