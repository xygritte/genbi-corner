import Link from "next/link";
import Sorotan from "@/components/Sorotan";
import { ambilPostingan, urlGambar } from "@/lib/postingan";
import { ambilSesi } from "@/lib/akses";
import { adalahVideo, ambilKegiatan, gambarSampul, tanggalId } from "@/lib/kegiatan";

const TAB = ["semua", "kegiatan", "prestasi", "artikel", "dokumentasi"];

export default async function Update({ searchParams }) {
  const { tab = "semua", n } = await searchParams;
  const batas = Math.max(13, Number(n) || 13); // muat bertahap agar halaman tetap ringan
  const [{ role }, kegiatan, postingan] = await Promise.all([ambilSesi(), ambilKegiatan(), ambilPostingan({ status: "disetujui" })]);
  const antre = role === "admin" ? (await ambilPostingan({ status: "menunggu" })).length : 0;

  const daftar = [
    ...kegiatan.map((k) => ({
      jenis: "kegiatan", waktu: k.tanggal, href: `/update/kegiatan/${k.slug}`, judul: k.judul,
      info: `Kegiatan · ${tanggalId(k.tanggal)}${adalahVideo(k.sampul) ? " · ▶ Video" : ""}`, ringkasan: k.ringkasan, gambar: gambarSampul(k),
    })),
    ...postingan.map((p) => ({
      jenis: p.jenis, waktu: p.diubah, href: `/postingan/${p.id}`, judul: p.judul,
      info: `${p.jenis === "dokumentasi" && p.url ? "▶ Video" : p.jenis[0].toUpperCase() + p.jenis.slice(1)} · ${p.nama} · ${tanggalId(p.diubah)}`,
      pop: p.jenis === "dokumentasi" ? { foto: p.foto.map(urlGambar), video: p.url, caption: p.isi } : null,
      ringkasan: p.jenis === "artikel" ? p.isi : "", gambar: p.foto[0] ? urlGambar(p.foto[0]) : p.gambar,
    })),
  ]
    .filter((x) => tab === "semua" || x.jenis === tab)
    .sort((a, b) => Date.parse(b.waktu) - Date.parse(a.waktu));

  return (
    <main className="wadah py-8 sm:py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl font-extrabold sm:text-6xl">Update</h1>
        {role === "admin" && <Link href="/admin/kegiatan" className="tombol">Buat kegiatan</Link>}
      </div>
      {role === "admin" && <Link href="/admin/postingan" className="mt-3 inline-block font-bold underline">Persetujuan postingan ({antre})</Link>}
      <nav className="mt-6 flex overflow-x-auto border-b-4 border-foreground">
        {TAB.map((t) => (
          <Link key={t} href={`/update?tab=${t}`} aria-current={t === tab ? "page" : undefined}
            className={`shrink-0 px-4 py-3 font-judul text-sm font-bold uppercase sm:px-8 sm:text-base ${t === tab ? "bg-foreground text-white" : ""}`}>{t}</Link>
        ))}
      </nav>
      <Sorotan daftar={daftar.slice(0, batas)} />
      {daftar.length > batas && <Link href={`/update?tab=${tab}&n=${batas + 12}`} scroll={false} className="tombol mt-8">Muat lainnya</Link>}
      {!daftar.length && <p className="panel mt-6 p-6">Belum ada {tab === "semua" ? "update" : tab}.</p>}
    </main>
  );
}
