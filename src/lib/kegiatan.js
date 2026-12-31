import { admin } from "@/lib/supabase-admin";
import { bacaVideo } from "@/lib/video";

export const urlFoto = (path) => admin().storage.from("kegiatan").getPublicUrl(path).data.publicUrl;

// sampul dan foto berisi path gambar di Storage atau tautan video (https)
export const adalahVideo = (s) => Boolean(s?.startsWith("https://"));

// Gambar untuk kartu: sampul, thumbnail YouTube, atau foto pertama
export function gambarSampul(k) {
  if (k.sampul && !adalahVideo(k.sampul)) return urlFoto(k.sampul);
  const foto = k.foto.find((f) => !adalahVideo(f));
  return (k.sampul && bacaVideo(k.sampul)?.sampul) || (foto ? urlFoto(foto) : null);
}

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
