import { createClient } from "@supabase/supabase-js";

// Hanya untuk kode server. Jangan impor dari file "use client".
export const admin = () =>
  createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
