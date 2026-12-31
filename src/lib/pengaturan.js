import { admin } from "@/lib/supabase-admin";

// Bila belum diatur atau gagal dibaca, persetujuan tetap wajib
export async function perluPersetujuan() {
  const { data, error } = await admin().from("pengaturan").select("nilai").eq("kunci", "persetujuan").maybeSingle();
  if (error) console.error("[PENGATURAN]", error.message);
  return data?.nilai ?? true;
}
