"use server";
import { revalidatePath } from "next/cache";
import { ambilSesi } from "@/lib/akses";
import { ambilPostingan } from "@/lib/postingan";
import { ambilPreview, linkKompasiana } from "@/lib/preview";
import { admin } from "@/lib/supabase-admin";
import { bacaVideo, lengkapiTautan } from "@/lib/video";
import { tanggalVideo } from "@/lib/tanggal";
import { perluPersetujuan } from "@/lib/pengaturan";

const segarkan = () => revalidatePath("/", "layout");
const bucket = () => admin().storage.from("postingan");

export async function simpanPostingan(form) {
  const saya = await ambilSesi();
  if (!saya.role) return { gagal: "Silakan masuk dulu." };
  const teks = (n) => String(form.get(n) ?? "").trim();

  const lama = teks("id") ? (await ambilPostingan({ id: teks("id") }))[0] : null;
  // Postingan GenBI UNIDA dikelola semua admin; lainnya hanya oleh penulisnya
  const boleh = lama && (lama.nama === "GenBI UNIDA" ? saya.role === "admin" : lama.penulis === saya.id);
  if (teks("id") && !boleh) return { gagal: "Ini bukan postingan Anda." };
  const jenis = lama?.jenis ?? (["prestasi", "dokumentasi"].includes(teks("jenis")) ? teks("jenis") : "artikel");

  let judul = teks("judul"), isi = teks("isi"), url = null, gambar = null;
  const input = /^\d{4}-\d\d-\d\d$/.test(teks("tanggal")) ? teks("tanggal") : null;
  let tanggal = jenis === "prestasi" ? null : input;
  // Ambil dari sumber bila kosong, atau tautan diganti tetapi tanggalnya tidak
  const otomatis = () => !input || Boolean(lama && url !== lama.url && input === lama.tanggal);
  if (jenis === "artikel") {
    url = linkKompasiana(teks("url"));
    if (!url) return { gagal: "Gunakan link https dari kompasiana.com." };
    const p = url === lama?.url && lama.gambar && judul && isi && input ? { gambar: lama.gambar } : await ambilPreview(url);
    if (otomatis()) tanggal = p?.tanggal ?? null;
    judul ||= p?.judul ?? "";
    isi ||= p?.ringkasan ?? "";
    gambar = p?.gambar ?? (url === lama?.url ? lama.gambar : null);
  }
  const video = jenis === "dokumentasi" && teks("bentuk") === "video";
  if (video) {
    url = await lengkapiTautan(teks("url"));
    const v = bacaVideo(url);
    if (!v) return { gagal: "Gunakan tautan video YouTube, Instagram, atau TikTok." };
    gambar = v.sampul ?? null;
    if (otomatis()) tanggal = await tanggalVideo(url);
  }
  if (jenis === "dokumentasi") {
    if (!isi) return { gagal: "Caption wajib diisi." };
    if (!video && !(lama && !lama.url && lama.foto.length) && !form.getAll("foto").some((f) => f.size)) return { gagal: "Tambahkan minimal satu gambar." };
    judul = isi.replace(/\s+/g, " ").slice(0, 80);
  }
  if (!judul) return { gagal: "Judul belum terisi. Isi secara manual." };

  const files = form.getAll("foto").filter((f) => f.size).slice(0, video ? 1 : 6);
  // Saat berganti antara gambar dan video, foto lama tidak dipakai lagi
  let foto = lama && jenis === "dokumentasi" && Boolean(lama.url) !== video ? [] : lama?.foto ?? [];
  const baru = [];
  try {
    if (files.length) {
      foto = [];
      for (const f of files) {
        if (f.size > 300_000) throw new Error("Gambar terlalu besar");
        const data = Buffer.from(await f.arrayBuffer());
        if (data[0] !== 0xff || data[1] !== 0xd8) throw new Error("Bukan JPEG");
        const path = `${saya.id}/${crypto.randomUUID()}.jpg`;
        const { error } = await bucket().upload(path, data, { contentType: "image/jpeg", cacheControl: "31536000" });
        if (error) throw error;
        foto.push(path);
        baru.push(path);
      }
    }
    // Postingan yang ditolak atau diturunkan tetap harus disetujui lagi
    const status = lama?.status === "ditolak" || (await perluPersetujuan()) ? "menunggu" : "disetujui";
    const milikLain = lama && lama.penulis !== saya.id;
    const nama = saya.role === "admin" && (milikLain || teks("sebagai") === "genbi") ? "GenBI UNIDA" : saya.nama;
    const data = { penulis: lama?.penulis ?? saya.id, nama, jenis, judul, isi, tanggal, url, gambar, foto, status, alasan: null, diubah: new Date().toISOString() };
    const tabel = admin().from("postingan");
    const { error } = await (lama ? tabel.update(data).eq("id", lama.id) : tabel.insert(data));
    if (error) throw error;
    baru.length = 0;
    const buang = lama?.foto.filter((f) => !foto.includes(f)) ?? [];
    if (buang.length) await bucket().remove(buang);
  } catch (e) {
    console.error("[POSTINGAN]", e.message);
    if (baru.length) await bucket().remove(baru);
    return { gagal: "Belum tersimpan. Coba lagi." };
  }
  segarkan();
  return { ok: true };
}

export async function hapusPostingan(form) {
  const saya = await ambilSesi();
  const [p] = await ambilPostingan({ id: form.get("id") });
  if (!p || (saya.role !== "admin" && (p.penulis !== saya.id || p.nama === "GenBI UNIDA"))) return;
  const { error } = await admin().from("postingan").delete().eq("id", p.id);
  if (error) throw new Error(`[POSTINGAN] ${error.message}`);
  if (p.foto.length) await bucket().remove(p.foto);
  segarkan();
}

export async function putuskan(form) {
  if ((await ambilSesi()).role !== "admin") return;
  const status = form.get("status") === "disetujui" ? "disetujui" : "ditolak";
  // Cocokkan "diubah": versi yang baru diedit penulis tidak ikut tersetujui
  const { error } = await admin().from("postingan")
    .update({ status, alasan: status === "ditolak" ? String(form.get("alasan") ?? "") : null })
    .eq("id", form.get("id")).eq("diubah", form.get("diubah"));
  if (error) throw new Error(`[POSTINGAN] ${error.message}`);
  segarkan();
}

export async function aturPersetujuan(form) {
  if ((await ambilSesi()).role !== "admin") return;
  const { error } = await admin().from("pengaturan").upsert({ kunci: "persetujuan", nilai: form.get("nilai") === "on" });
  if (error) throw new Error(`[PENGATURAN] ${error.message}`);
  segarkan();
}
