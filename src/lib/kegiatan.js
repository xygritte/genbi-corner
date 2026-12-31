import { admin } from "@/lib/supabase-admin";

export const urlFoto = (path) => admin().storage.from("kegiatan").getPublicUrl(path).data.publicUrl;

export const tanggalId = (t) =>
  new Date(t).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export async function ambilKegiatan() {
  const { data, error } = await admin().from("kegiatan").select("*").order("tanggal", { ascending: false });
  if (error) throw new Error(`[KEGIATAN] ${error.message}`);
  return data;
}

export async function cariKegiatan(kolom, nilai) {
  const { data, error } = await admin().from("kegiatan").select("*").eq(kolom, nilai).maybeSingle();
  if (error) throw new Error(`[KEGIATAN] ${error.message}`);
  return data;
}
