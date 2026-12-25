import { createClient } from "@supabase/supabase-js";

// The connection to our Supabase project.
// The two values come from .env.local (see .env.example). They start
// with NEXT_PUBLIC_ because the browser needs them. That is safe: the
// publishable key only allows what our Row Level Security rules allow
// (see supabase/schema.sql).
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

// If a teammate hasn't added the keys yet, we export null instead of
// crashing, and the app shows a clear "not set up" message.
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseKey)
  : null;
