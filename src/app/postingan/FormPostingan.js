"use client";
import { useRef, useState } from "react";
import EditorTeks from "@/components/EditorTeks";
import { kecilkan } from "@/lib/kecilkan";
import { simpanPostingan } from "./actions";

const kolom = "mt-1 w-full border-2 border-foreground/40 bg-white px-3 py-2";

export default function FormPostingan({ p, admin, nama, teks, kelas = "tombol" }) {
  const dialog = useRef(null);
  const [jenis, setJenis] = useState(p?.jenis ?? "artikel");
  const [bentuk, setBentuk] = useState(p?.jenis === "dokumentasi" && p.url ? "video" : "gambar");
  const video = jenis === "dokumentasi" && bentuk === "video";
  const [proses, setProses] = useState(false);
  const [pesan, setPesan] = useState("");
  const [versi, setVersi] = useState(0);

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
        if (!p) setVersi((v) => v + 1); // kosongkan form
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
              <select name="sebagai" defaultValue={p?.nama === "GenBI UNIDA" ? "genbi" : "pribadi"} className={kolom}>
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
            <input key={video ? "v" : "g"} name="foto" type="file" accept="image/*" multiple={jenis !== "artikel" && !video} required={jenis === "dokumentasi" && !video && !(p && !p.url && p.foto.length)} className={kolom} />
          </label>
          {pesan && <p role="alert" className="bg-merah/10 p-3">{pesan}</p>}
          <button disabled={proses} className="tombol disabled:opacity-60">{proses ? "Menyimpan…" : "Kirim"}</button>
          <button type="button" onClick={() => dialog.current.close()} className="min-h-11 font-bold">Batal</button>
        </form>
      </dialog>
    </>
  );
}
