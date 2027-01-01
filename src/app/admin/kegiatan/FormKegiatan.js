"use client";
import Memuat from "@/components/Memuat";
import { useRouter } from "next/navigation";
import { useState } from "react";
import EditorTeks from "@/components/EditorTeks";
import { kecilkan } from "@/lib/kecilkan";
import { simpan } from "./actions";

const kolom = "mt-1 w-full border-2 border-foreground/40 bg-white px-3 py-2";

export default function FormKegiatan({ k }) {
  const router = useRouter();
  const [proses, setProses] = useState(false);
  const [pesan, setPesan] = useState("");

  async function kirim(e) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setProses(true);
    setPesan("");
    try {
      let total = 0;
      for (const nama of ["sampul", "foto"]) {
        const files = form.getAll(nama).filter((f) => f.size);
        form.delete(nama);
        for (const f of files) {
          const kecil = await kecilkan(f);
          total += kecil.size;
          form.append(nama, kecil, "foto.jpg");
        }
      }
      if (total > 3_500_000) setPesan("Foto terlalu banyak. Kurangi, lalu tambahkan sisanya lewat Edit.");
      else {
        const hasil = await simpan(form);
        if (hasil.slug) return router.push(`/update/kegiatan/${hasil.slug}`);
        setPesan(hasil.gagal);
      }
    } catch {
      setPesan("Belum tersimpan. Periksa gambar dan koneksi.");
    }
    setProses(false);
  }

  return (
    <form onSubmit={kirim} className="panel mt-6 flex flex-col gap-4 p-5">
      <input type="hidden" name="id" value={k?.id ?? ""} />
      <label>Judul<input name="judul" required defaultValue={k?.judul} className={kolom} /></label>
      <label>Tanggal<input name="tanggal" type="date" required defaultValue={k?.tanggal} className={kolom} /></label>
      <label>Ringkasan<textarea name="ringkasan" rows={2} maxLength={200} defaultValue={k?.ringkasan} className={kolom} /></label>
      <EditorTeks name="isi" label="Detail" defaultValue={k?.isi} />
      <label>Video sampul (opsional)
        <input name="videoSampul" type="url" defaultValue={k?.sampul?.startsWith("https://") ? k.sampul : ""} className={kolom} />
      </label>
      <label>Gambar sampul (dipakai bila video sampul kosong)<input name="sampul" type="file" accept="image/*" className={kolom} /></label>
      <label>Dokumentasi<input name="foto" type="file" accept="image/*" multiple className={kolom} /></label>
      <label>Video dokumentasi (satu tautan per baris, maksimal 6)
        <textarea name="videos" rows={3} defaultValue={k?.foto.filter((f) => f.startsWith("https://")).join("\n")} className={kolom} />
      </label>
      {k?.foto.filter((f) => !f.startsWith("https://")).map((f, i) => (
        <label key={f} className="flex items-center gap-2"><input type="checkbox" name="buang" value={f} />Hapus foto {i + 1}</label>
      ))}
      {pesan && <p role="alert" className="bg-merah/10 p-3">{pesan}</p>}
      {proses && <Memuat teks="Mengunggah…" />}
      <button disabled={proses} className="tombol disabled:opacity-60">{proses ? "Menyimpan…" : "Simpan"}</button>
    </form>
  );
}
