import { admin } from "@/lib/supabase-admin";

export const urlGambar = (path) => admin().storage.from("postingan").getPublicUrl(path).data.publicUrl;

export async function ambilPostingan(filter = {}) {
  const { data, error } = await admin().from("postingan").select("*").match(filter).order("diubah", { ascending: false });
  if (error) throw new Error(`[POSTINGAN] ${error.message}`);
  return data;
}
