import { admin } from "@/lib/supabase-admin";

// Peta NIM -> URL foto. Parameter v membuat foto baru tidak tertahan cache.
export async function ambilFoto() {
  const bucket = admin().storage.from("foto");
  const { data, error } = await bucket.list("", { limit: 1000 });
  if (error) {
    console.error("[FOTO]", error.message);
    return new Map();
  }
  return new Map(data.map((f) => [f.name, `${bucket.getPublicUrl(f.name).data.publicUrl}?v=${Date.parse(f.updated_at)}`]));
}
