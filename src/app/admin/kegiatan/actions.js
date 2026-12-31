"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ambilSesi } from "@/lib/akses";
import { cariKegiatan } from "@/lib/kegiatan";
import { admin } from "@/lib/supabase-admin";

async function wajibAdmin() {
  if ((await ambilSesi()).role !== "admin") redirect("/login");
}

async function unggah(slug, file) {
  if (file.size > 300_000) throw new Error("Gambar terlalu besar");
  const isi = Buffer.from(await file.arrayBuffer());
  if (isi[0] !== 0xff || isi[1] !== 0xd8) throw new Error("Bukan JPEG");
  const path = `${slug}/${crypto.randomUUID()}.jpg`;
  const { error } = await admin().storage.from("kegiatan").upload(path, isi, { contentType: "image/jpeg", cacheControl: "31536000" });
  if (error) throw error;
  return path;
}

export async function simpan(form) {
  await wajibAdmin();
  const teks = (n) => String(form.get(n) ?? "").trim();
  const id = teks("id");
  const lama = id ? await cariKegiatan("id", id) : null;
  if (!teks("judul") || !teks("tanggal") || (id && !lama)) return { gagal: "Judul dan tanggal wajib diisi." };

  const slug = lama?.slug ?? `${teks("judul").toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 60)}-${Date.now().toString(36)}`;
  const baru = [];
  const tambah = async (file) => {
    const path = await unggah(slug, file);
    baru.push(path);
    return path;
  };
  try {
    const sampulBaru = form.get("sampul");
    const sampul = sampulBaru?.size ? await tambah(sampulBaru) : lama?.sampul ?? null;
    const dibuang = form.getAll("buang");
    const foto = (lama?.foto ?? []).filter((f) => !dibuang.includes(f));
    for (const f of form.getAll("foto")) if (f.size) foto.push(await tambah(f));

    const data = { slug, judul: teks("judul"), tanggal: teks("tanggal"), ringkasan: teks("ringkasan"), isi: teks("isi"), sampul, foto };
    const tabel = admin().from("kegiatan");
    const { error } = await (lama ? tabel.update(data).eq("id", lama.id) : tabel.insert(data));
    if (error) throw error;
    baru.length = 0;

    const sisa = (lama?.foto ?? []).filter((f) => dibuang.includes(f));
    if (lama?.sampul && lama.sampul !== sampul) sisa.push(lama.sampul);
    if (sisa.length) await admin().storage.from("kegiatan").remove(sisa);
  } catch (e) {
    console.error("[KEGIATAN]", e.message);
    if (baru.length) await admin().storage.from("kegiatan").remove(baru);
    return { gagal: "Belum tersimpan. Coba lagi." };
  }
  revalidatePath("/update");
  return { slug };
}

export async function hapus(form) {
  await wajibAdmin();
  const k = await cariKegiatan("id", form.get("id"));
  if (k) {
    const { error } = await admin().from("kegiatan").delete().eq("id", k.id);
    if (error) throw new Error(`[KEGIATAN] ${error.message}`);
    const berkas = [k.sampul, ...k.foto].filter(Boolean);
    if (berkas.length) await admin().storage.from("kegiatan").remove(berkas);
  }
  redirect("/update");
}
