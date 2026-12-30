import { admin } from "@/lib/supabase-admin";

export async function ambilFoto() {
  const bucket = admin().storage.from("foto");

  const { data, error } = await bucket.list("foto", {
    limit: 1000
  });

  if (error) {
    console.error("[FOTO]", error.message);
    return new Map();
  }

  return new Map(
    (data ?? [])
      .filter((f) => f.id && f.updated_at)
      .map((f) => [
        f.name.replace(/\.jpg$/i, ""),
        `${bucket.getPublicUrl(`foto/${f.name}`).data.publicUrl}?v=${Date.parse(f.updated_at)}`
      ])
  );
}