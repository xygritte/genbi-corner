import Image from "next/image";
import { notFound } from "next/navigation";
import IsiTeks from "@/components/IsiTeks";
import { ambilSesi } from "@/lib/akses";
import { ambilPostingan, urlGambar } from "@/lib/postingan";

export default async function Detail({ params }) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();
  const [saya, [p]] = await Promise.all([ambilSesi(), ambilPostingan({ id })]);
  if (!p || (p.status !== "disetujui" && p.penulis !== saya.id && saya.role !== "admin")) notFound();

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-3xl font-extrabold sm:text-5xl">{p.judul}</h1>
      <p className="mb-6 mt-2">{p.nama}</p>
      {p.url && <a href={p.url} target="_blank" rel="noopener noreferrer" className="tombol mb-6">Baca di Kompasiana</a>}
      <IsiTeks teks={p.isi} />
      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {p.foto.map((f) => (
          <li key={f} className="relative aspect-[4/3] border-2 border-foreground">
            <Image src={urlGambar(f)} alt="Dokumentasi" fill unoptimized className="object-cover" />
          </li>
        ))}
      </ul>
    </main>
  );
}
