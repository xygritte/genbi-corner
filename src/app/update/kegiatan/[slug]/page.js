import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import IsiTeks from "@/components/IsiTeks";
import Video from "@/components/Video";
import { ambilSesi } from "@/lib/akses";
import { adalahVideo, cariKegiatan, tanggalId, urlFoto } from "@/lib/kegiatan";

export default async function Detail({ params }) {
  const { slug } = await params;
  const [{ role }, k] = await Promise.all([ambilSesi(), cariKegiatan("slug", slug)]);
  if (!k) notFound();

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <Link href="/update" className="font-bold text-merah">← Update</Link>
      <h1 className="mt-4 text-3xl font-extrabold sm:text-5xl">{k.judul}</h1>
      <p className="mt-2">{tanggalId(k.tanggal)}</p>
      {role === "admin" && <Link href={`/admin/kegiatan?id=${k.id}`} className="tombol mt-4">Edit</Link>}
      {adalahVideo(k.sampul) && <div className="mt-6"><Video url={k.sampul} judul={k.judul} /></div>}
      {k.sampul && !adalahVideo(k.sampul) && (
        <div className="panel relative mt-6 aspect-video">
          <Image src={urlFoto(k.sampul)} alt={k.judul} fill unoptimized className="object-cover" />
        </div>
      )}
      <div className="mt-8 text-lg"><IsiTeks teks={k.isi || k.ringkasan} /></div>
      <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {k.foto.filter((f) => !adalahVideo(f)).map((f) => (
          <li key={f} className="relative aspect-square border-2 border-foreground">
            <a href={urlFoto(f)} target="_blank" rel="noopener noreferrer">
              <Image src={urlFoto(f)} alt="Dokumentasi" fill unoptimized className="object-cover" />
            </a>
          </li>
        ))}
      </ul>
      {k.foto.filter(adalahVideo).map((f) => (
        <div key={f} className="mt-8"><Video url={f} judul={k.judul} /></div>
      ))}
    </main>
  );
}
