import { createClient } from '@supabase/supabase-js';

// Utility function to validate URL format
function isValidUrl(urlString: string): boolean {
  try {
    const url = new URL(urlString);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

// Validate environment variables with detailed error messages
function validateEnvironmentVariables(): { supabaseUrl: string; supabaseAnonKey: string } | null {
  let supabaseUrl = process.env.SUPABASE_URL;
  const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

  // Auto-fix common URL format issues
  if (supabaseUrl && !supabaseUrl.includes('://')) {
    supabaseUrl = `https://${supabaseUrl}.supabase.co`;
    console.log('[Supabase] Auto-corrected URL format to:', supabaseUrl);
  }

  if (!supabaseUrl) {
    console.error('[Supabase Init Error] SUPABASE_URL environment variable is missing');
    return null;
  }

  if (!supabaseAnonKey) {
    console.error('[Supabase Init Error] SUPABASE_ANON_KEY environment variable is missing');
    return null;
  }

  if (!isValidUrl(supabaseUrl)) {
    console.error('[Supabase Init Error] SUPABASE_URL has invalid format:', supabaseUrl);
    return null;
  }

  if (!supabaseAnonKey.includes('.') || supabaseAnonKey.length < 100) {
    console.error('[Supabase Init Error] SUPABASE_ANON_KEY appears to be invalid');
    return null;
  }

  return { supabaseUrl, supabaseAnonKey };
}

// Get or create Supabase client
let supabaseInstance: ReturnType<typeof createClient> | null = null;

export function getSupabase(): ReturnType<typeof createClient> | null {
  if (supabaseInstance) return supabaseInstance;

  const credentials = validateEnvironmentVariables();
  if (!credentials) return null;

  try {
    supabaseInstance = createClient(credentials.supabaseUrl, credentials.supabaseAnonKey);
    console.log('[Supabase] Successfully initialized client');
    return supabaseInstance;
  } catch (error) {
    console.error('[Supabase Init Error] Failed to create client:', error);
    return null;
  }
}

// For backwards compatibility
export const supabase = getSupabase();

// Function to create a client with user's access token for authenticated operations
export function createUserClient(accessToken: string) {
  const credentials = validateEnvironmentVariables();
  if (!credentials) {
    throw new Error('Cannot create user client: Supabase credentials are not available');
  }

  return createClient(credentials.supabaseUrl, credentials.supabaseAnonKey, {
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`
      }
    }
  });
}

// Utility function to check if Supabase is available
export function isSupabaseAvailable(): boolean {
  return getSupabase() !== null;
}
