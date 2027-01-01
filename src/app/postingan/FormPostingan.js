"use client";
import { useRef, useState } from "react";
import EditorTeks from "@/components/EditorTeks";
import Memuat from "@/components/Memuat";
import { kecilkan } from "@/lib/kecilkan";
import { tanggalFoto } from "@/lib/tanggal";
import { simpanPostingan } from "./actions";

const kolom = "mt-1 w-full border-2 border-foreground/40 bg-white px-3 py-2";

export default function FormPostingan({ p, admin, nama, teks, kelas = "tombol", sebagai = "pribadi" }) {
  const dialog = useRef(null);
  const [jenis, setJenis] = useState(p?.jenis ?? "artikel");
  const [bentuk, setBentuk] = useState(p?.jenis === "dokumentasi" && p.url ? "video" : "gambar");
  const video = jenis === "dokumentasi" && bentuk === "video";
  const [proses, setProses] = useState(false);
  const [pesan, setPesan] = useState("");
  const [versi, setVersi] = useState(0);
  const [tanggal, setTanggal] = useState(p?.tanggal ?? "");
  const [catatan, setCatatan] = useState("");
  const manual = useRef(false);

  async function pilihFoto(e) {
    const files = [...e.target.files].slice(0, 6);
    if (jenis !== "dokumentasi" || video || manual.current || !files.length) return;
    // Ambil tanggal pengambilan paling awal; EXIF lebih dipercaya daripada waktu berkas
    const semua = await Promise.all(files.map(tanggalFoto));
    const pasti = semua.filter((x) => x.pasti);
    setTanggal((pasti.length ? pasti : semua).map((x) => x.tanggal).sort()[0] ?? "");
    setCatatan(pasti.length ? "Diambil dari data foto." : "Foto tidak menyimpan tanggal pengambilan. Periksa perkiraan ini.");
  }

  async function kirim(e) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setProses(true);
    setPesan("");
    try {
      const files = form.getAll("foto").filter((f) => f.size).slice(0, 6);
      form.delete("foto");
      for (const f of files) form.append("foto", await kecilkan(f, 1000), "foto.jpg");
      const hasil = await simpanPostingan(form);
      if (hasil.ok) {
        if (!p) {
          setVersi((v) => v + 1); // kosongkan form
          setTanggal("");
          setCatatan("");
          manual.current = false;
        }
        dialog.current.close();
      } else setPesan(hasil.gagal);
    } catch {
      setPesan("Belum tersimpan. Periksa gambar dan koneksi.");
    }
    setProses(false);
  }

  return (
    <>
      <button type="button" aria-label={p ? "Edit" : "Buat postingan"} className={kelas} onClick={() => dialog.current.showModal()}>{teks ?? (p ? "Edit" : "Buat postingan")}</button>
      <dialog ref={dialog} className="m-auto max-h-[90dvh] w-[min(36rem,94vw)] border-2 border-foreground bg-background p-5 text-foreground backdrop:bg-foreground/70">
        <form key={versi} onSubmit={kirim} className="flex flex-col gap-4">
          <input type="hidden" name="id" value={p?.id ?? ""} />
          {admin && (
            <label>Unggah sebagai
              <select name="sebagai" defaultValue={p ? (p.nama === "GenBI UNIDA" ? "genbi" : "pribadi") : sebagai} className={kolom}>
                <option value="genbi">GenBI UNIDA (admin)</option>
                <option value="pribadi">{nama} (anggota)</option>
              </select>
            </label>
          )}
          <label>Jenis
            <select name="jenis" value={jenis} onChange={(e) => setJenis(e.target.value)} disabled={Boolean(p)} className={kolom}>
              <option value="artikel">Artikel Kompasiana</option>
              <option value="prestasi">Prestasi</option>
              <option value="dokumentasi">Dokumentasi</option>
            </select>
          </label>
          {jenis === "dokumentasi" && (
            <label>Bentuk
              <select name="bentuk" value={bentuk} onChange={(e) => setBentuk(e.target.value)} className={kolom}>
                <option value="gambar">Gambar</option>
                <option value="video">Video (YouTube, Instagram, TikTok)</option>
              </select>
            </label>
          )}
          {video && <label>Link video<input name="url" type="url" required defaultValue={p?.url ?? ""} className={kolom} /></label>}
          {jenis === "artikel" && <label>Link artikel<input name="url" type="url" required defaultValue={p?.url ?? ""} className={kolom} /></label>}
          {jenis !== "dokumentasi" && <label>{jenis === "artikel" ? "Judul (kosongkan agar diambil otomatis)" : "Judul"}
            <input name="judul" required={jenis === "prestasi"} maxLength={150} defaultValue={p?.judul} className={kolom} />
          </label>}
          {jenis === "dokumentasi"
            ? <label>Caption<textarea name="isi" required rows={3} maxLength={500} defaultValue={p?.isi} className={kolom} /></label>
            : jenis === "prestasi"
            ? <EditorTeks name="isi" label="Detail" defaultValue={p?.isi} />
            : <label>Ringkasan<textarea name="isi" rows={3} maxLength={200} defaultValue={p?.isi} className={kolom} /></label>}
          <label>{jenis === "artikel" ? "Thumbnail" : video ? "Sampul (opsional)" : "Gambar (maksimal 6)"}
            <input key={video ? "v" : "g"} onChange={pilihFoto} name="foto" type="file" accept="image/*" multiple={jenis !== "artikel" && !video} required={jenis === "dokumentasi" && !video && !(p && !p.url && p.foto.length)} className={kolom} />
          </label>
          {jenis !== "prestasi" && (
            <label>Tanggal{jenis === "artikel" || video ? " (kosongkan agar diambil otomatis)" : " pengambilan"}
              <input name="tanggal" type="date" value={tanggal} className={kolom}
                onChange={(e) => { manual.current = true; setTanggal(e.target.value); setCatatan(""); }} />
              {catatan && <span className="mt-1 block text-sm">{catatan}</span>}
            </label>
          )}
          {pesan && <p role="alert" className="bg-merah/10 p-3">{pesan}</p>}
          {proses && <Memuat teks="Mengunggah…" />}
          <button disabled={proses} className="tombol disabled:opacity-60">{proses ? "Menyimpan…" : "Kirim"}</button>
          <button type="button" onClick={() => dialog.current.close()} className="min-h-11 font-bold">Batal</button>
        </form>
      </dialog>
    </>
  );
}
