import sharp from "sharp";
import { admin } from "@/lib/supabase-admin";

// Versi kecil foto profil; disimpan di cache CDN dan browser (URL memakai ?v=)
export async function GET(req) {
  const f = new URL(req.url).searchParams.get("f") ?? "";
  if (!/^[\w-]+\.jpg$/.test(f)) return new Response(null, { status: 404 });
  const { data, error } = await admin().storage.from("foto").download(`foto/${f}`);
  if (error) return new Response(null, { status: 404 });
  const kecil = await sharp(Buffer.from(await data.arrayBuffer()))
    .rotate()
    .resize(480, 600, { fit: "cover", withoutEnlargement: true })
    .webp({ quality: 72 })
    .toBuffer();
  return new Response(kecil, { headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=31536000, immutable" } });
}
