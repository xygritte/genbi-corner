"use server";
import { revalidatePath } from "next/cache";
import { ambilSesi } from "@/lib/akses";
import { ambilAnggota } from "@/lib/sheets";
import { admin } from "@/lib/supabase-admin";

export async function unggahFoto(form) {
  const { email } = await ambilSesi();
  // NIM diambil dari sheet, jadi orang hanya bisa mengganti fotonya sendiri
  const saya = email && (await ambilAnggota()).find((a) => a.email === email);
  const file = form.get("foto");
  if (!saya || !file?.size || file.size > 150_000) return false;

  const isi = Buffer.from(await file.arrayBuffer());
  if (isi[0] !== 0xff || isi[1] !== 0xd8) return false; // hanya JPEG

  const { error } = await admin()
  .storage
  .from("foto")
  .upload(`foto/${saya.nim}.jpg`, isi, {
    contentType: "image/jpeg",
    upsert: true,
    cacheControl: "31536000"
  });
  if (error) {
    console.error("[FOTO]", error.message);
    return false;
  }
  revalidatePath("/profil");
  revalidatePath("/struktur");
  return true;
}
