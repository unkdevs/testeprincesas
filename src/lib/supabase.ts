import { createClient } from "@supabase/supabase-js";

// Readable fallback if environment variables are not defined
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || "https://xyzcompany.supabase.co";
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || "public-anon-key";

// Initialize the Supabase Client
export const supabase = createClient(supabaseUrl, supabaseAnonKey);
