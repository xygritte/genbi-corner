import Image from "next/image";
import { ambilStruktur } from "@/lib/sheets";
import { ambilFoto } from "@/lib/foto";
import { KELOMPOK, URUTAN } from "@/lib/organisasi";

const posisi = (j) => (URUTAN.indexOf(j) < 0 ? URUTAN.length : URUTAN.indexOf(j));

function Kartu({ a, foto }) {
  return (
    <li className="panel flex flex-col">
      <div className="relative aspect-[4/5] bg-background">
        {foto ? (
          <Image src={foto} alt={`Foto ${a.nama}`} fill unoptimized className="object-cover" />
        ) : (
          <p aria-hidden="true" className="grid h-full place-items-center text-8xl font-extrabold text-foreground/20">{a.nama[0]}</p>
        )}
        <span className="pita absolute -top-2 left-4 h-14 w-5" />
        <p className="absolute bottom-0 left-0 max-w-full bg-merah px-3 py-1 font-bold uppercase text-white">{a.jabatan === "Anggota" ? a.divisi : a.jabatan}</p>
      </div>
      <div className="flex-1 border-t-2 border-foreground p-4">
        <h3 className="text-xl font-extrabold leading-tight">
          {a.instagram ? (
            <a href={a.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-merah hover:underline">{a.nama} ↗</a>
          ) : a.nama}
        </h3>
        <p className="mt-2 font-medium">{[a.prodi, a.semester && `SMT ${a.semester}`].filter(Boolean).join(" / ")}</p>
        <p className="tabular-nums">{a.nim}</p>
      </div>
    </li>
  );
}

export default async function Struktur() {
  const [data, foto] = await Promise.all([ambilStruktur(), ambilFoto()]);

  return (
    <main className="wadah py-12">
      <h1 className="text-5xl font-extrabold sm:text-7xl">Struktur</h1>
      {KELOMPOK.map((kelompok) => {
        const orang = data.filter((a) => a.divisi === kelompok).sort((a, b) => posisi(a.jabatan) - posisi(b.jabatan));
        if (!orang.length) return null;
        return (
          <section key={kelompok} className="mt-14">
            <h2 className="judul-blok">{kelompok === "BPH" ? "Badan Pengurus Harian" : kelompok}</h2>
            <ul className="mt-6 grid gap-8 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {orang.map((a, i) => <Kartu key={i} a={a} foto={foto.get(a.nim) || a.foto_url} />)}
            </ul>
          </section>
        );
      })}
    </main>
  );
}
