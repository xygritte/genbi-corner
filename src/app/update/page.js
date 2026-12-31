import Image from "next/image";
import Link from "next/link";
import { ambilSesi } from "@/lib/akses";
import { ambilKegiatan, tanggalId, urlFoto } from "@/lib/kegiatan";

function Sampul({ k }) {
  return (
    <div className="relative aspect-video bg-biru">
      {k.sampul && <Image src={urlFoto(k.sampul)} alt="" fill unoptimized className="object-cover" />}
    </div>
  );
}

export default async function Update() {
  const [{ role }, daftar] = await Promise.all([ambilSesi(), ambilKegiatan()]);
  const [utama, ...lain] = daftar;

  return (
    <main className="wadah py-8 sm:py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl font-extrabold sm:text-6xl">Update</h1>
        {role === "admin" && <Link href="/admin/kegiatan" className="tombol">Buat kegiatan</Link>}
      </div>
      <h2 className="judul-blok mt-8">Kegiatan Komisariat</h2>
      {!utama && <p className="panel mt-6 p-6">Belum ada kegiatan.</p>}

      {/* Kegiatan terbaru tampil sebagai highlight */}
      {utama && (
        <Link href={`/update/kegiatan/${utama.slug}`} className="panel mt-6 grid bg-foreground text-white md:grid-cols-[3fr_2fr]">
          <Sampul k={utama} />
          <div className="relative flex flex-col justify-end border-t-8 border-merah p-5 md:border-l-8 md:border-t-0 md:p-8">
            <span className="pita absolute right-5 top-0 h-14 w-6" />
            <p>{tanggalId(utama.tanggal)}</p>
            <h3 className="mt-2 text-2xl font-extrabold md:text-4xl">{utama.judul}</h3>
            <p className="mt-3 line-clamp-3">{utama.ringkasan}</p>
          </div>
        </Link>
      )}

      <ul className="mt-8 grid gap-6 sm:grid-cols-[repeat(auto-fill,minmax(280px,1fr))]">
        {lain.map((k) => (
          <li key={k.id} className="panel">
            <Link href={`/update/kegiatan/${k.slug}`} className="block h-full">
              <Sampul k={k} />
              <div className="border-t-4 border-merah p-4">
                <p className="text-sm">{tanggalId(k.tanggal)}</p>
                <h3 className="mt-1 text-lg font-extrabold leading-tight">{k.judul}</h3>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
