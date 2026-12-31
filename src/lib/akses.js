import { cache } from "react";
import { createClient } from "@/lib/supabase";
import { ambilAnggota } from "@/lib/sheets";

const KOSONG = { email: null, role: null, nama: null };

// Peran dibaca dari sheet pada tiap request; tidak ada di sheet berarti tanpa akses
export const ambilSesi = cache(async () => {
  const db = await createClient();
  const { data, error } = await db.auth.getClaims();
  const email = data?.claims?.email?.toLowerCase();
  if (error || !email) return KOSONG;
  try {
    const orang = (await ambilAnggota()).find((a) => a.email === email);
    return { id: data.claims.sub, email, role: orang?.peran ?? null, nama: orang?.nama ?? null };
  } catch (e) {
    console.error("[AKSES]", e);
    return { ...KOSONG, email };
  }
});
