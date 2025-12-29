import { createClient } from '@supabase/supabase-js';

// These will be replaced by Vite at build time with env vars
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://wgfkifdefbcpgyiexzbg.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndnZmtpZmRlZmJjcGd5aWV4emJnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg1ODM3MzIsImV4cCI6MjA3NDE1OTczMn0.mIFPIqgcMvWOOgVGEUocJxN7QMXaEjw7q9iCY_Gf_1s';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);