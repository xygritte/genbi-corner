import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import IsiTeks from "@/components/IsiTeks";
import { tanggalId } from "@/lib/kegiatan";
import { ambilSesi } from "@/lib/akses";
import { ambilPostingan, urlGambar } from "@/lib/postingan";
import { kode } from "@/lib/kode";
import { ambilAnggota } from "@/lib/sheets";
import { admin } from "@/lib/supabase-admin";

export default async function Detail({ params }) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();
  const [saya, [p]] = await Promise.all([ambilSesi(), ambilPostingan({ id })]);
  if (!p || (p.status !== "disetujui" && p.penulis !== saya.id && saya.role !== "admin")) notFound();

  // Tautan profil penulis hanya untuk anggota, dan tidak untuk postingan organisasi
  let profil = "";
  if (saya.role && p.nama !== "GenBI UNIDA") {
    const { data } = await admin().auth.admin.getUserById(p.penulis);
    const email = data?.user?.email?.toLowerCase();
    const penulis = email && (await ambilAnggota()).find((a) => a.email === email);
    if (penulis) profil = `/anggota/${kode(penulis.nim)}`;
  }
  const dok = p.jenis === "dokumentasi";
  const sampul = dok ? null : p.foto[0] ? urlGambar(p.foto[0]) : p.gambar;

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <Link href={`/update?tab=${p.jenis}`} className="font-bold text-merah">← Update</Link>
      <h1 className={dok ? "sr-only" : "mt-4 text-3xl font-extrabold sm:text-5xl"}>{p.judul}</h1>
      <p className="mb-6 mt-2">
        {profil ? <Link href={profil} className="font-bold underline underline-offset-4 hover:text-merah">{p.nama} · Lihat profil</Link> : p.nama}
        {p.tanggal && ` · ${tanggalId(p.tanggal)}`}
      </p>
      {p.url && <a href={p.url} target="_blank" rel="noopener noreferrer" className="tombol mb-6">Baca di Kompasiana</a>}
      {sampul && (
        <div className="panel relative mb-8 aspect-video">
          <Image src={sampul} alt={p.judul} fill unoptimized className="object-cover" />
        </div>
      )}
      <IsiTeks teks={p.isi} />
      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {p.foto.slice(dok ? 0 : 1).map((f) => (
          <li key={f} className="relative aspect-[4/3] border-2 border-foreground">
            <Image src={urlGambar(f)} alt="Dokumentasi" fill unoptimized className="object-cover" />
          </li>
        ))}
      </ul>
    </main>
  );
}
