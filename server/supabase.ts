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
    // If it's just the project ID, construct the full URL
    supabaseUrl = `https://${supabaseUrl}.supabase.co`;
    console.log('[Supabase] Auto-corrected URL format to:', supabaseUrl);
  }
  
  // Check if variables exist
  if (!supabaseUrl) {
    console.error('[Supabase Init Error] SUPABASE_URL environment variable is missing');
    console.error('[Supabase Init Error] Please set SUPABASE_URL in your production secrets with your Supabase project URL');
    console.error('[Supabase Init Error] Format: https://your-project-id.supabase.co');
    return null;
  }
  
  if (!supabaseAnonKey) {
    console.error('[Supabase Init Error] SUPABASE_ANON_KEY environment variable is missing');
    console.error('[Supabase Init Error] Please set SUPABASE_ANON_KEY in your production secrets with your Supabase anonymous key');
    return null;
  }
  
  // Validate URL format
  if (!isValidUrl(supabaseUrl)) {
    console.error('[Supabase Init Error] SUPABASE_URL has invalid format:', supabaseUrl);
    console.error('[Supabase Init Error] Expected format: https://your-project-id.supabase.co');
    return null;
  }
  
  // Validate key format (basic check for JWT-like structure)
  if (!supabaseAnonKey.includes('.') || supabaseAnonKey.length < 100) {
    console.error('[Supabase Init Error] SUPABASE_ANON_KEY appears to be invalid');
    console.error('[Supabase Init Error] Expected a valid JWT token from your Supabase project settings');
    return null;
  }
  
  return { supabaseUrl, supabaseAnonKey };
}

// Initialize Supabase client with validation
const credentials = validateEnvironmentVariables();
let supabase: ReturnType<typeof createClient> | null = null;

if (credentials) {
  try {
    supabase = createClient(credentials.supabaseUrl, credentials.supabaseAnonKey);
    console.log('[Supabase] Successfully initialized client');
  } catch (error) {
    console.error('[Supabase Init Error] Failed to create client:', error);
    supabase = null;
  }
} else {
  console.warn('[Supabase] Client not initialized due to missing or invalid environment variables');
  console.warn('[Supabase] Application will continue without Supabase integration');
}

export { supabase };

// Function to create a client with user's access token for authenticated operations
export function createUserClient(accessToken: string) {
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
  return supabase !== null;
}