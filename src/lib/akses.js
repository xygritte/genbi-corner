import { createClient } from "@/lib/supabase";

export async function ambilSesi() {
  const db = await createClient();
  const { data, error } = await db.auth.getClaims();

  if (error || !data?.claims) return { email: null, role: null };

  const email = String(data.claims.email ?? "").trim().toLowerCase();
  if (!email) return { email: null, role: null };

  const { data: role, error: roleError } = await db.rpc("peran_saya");
  if (roleError) return { email, role: null };

  return { email, role: role === "admin" || role === "anggota" ? role : null };
}
