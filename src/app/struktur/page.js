import Image from "next/image";
import { ambilStruktur } from "@/lib/sheets";
import { KELOMPOK, URUTAN } from "@/lib/organisasi";

const posisi = (j) => (URUTAN.indexOf(j) < 0 ? URUTAN.length : URUTAN.indexOf(j));

function Kartu({ a }) {
  const judul = a.divisi === "BPH" ? a.jabatan : a.divisi;
  const studi = [a.prodi, a.semester && `Semester ${a.semester}`].filter(Boolean).join(" / ");

  return (
    <li className="panel relative flex flex-col text-center">
      <span className="pita absolute -top-2 left-5 h-12 w-5" />
      <p className="flex min-h-16 items-center justify-center rounded-t-2xl bg-foreground py-3 pl-12 pr-3 font-semibold leading-tight text-white">
        Divisi - {judul}
      </p>
      <div className="flex flex-col items-center p-5">
        {a.foto_url ? (
          <Image src={a.foto_url} alt={`Foto ${a.nama}`} width={112} height={112} unoptimized
            className="size-28 rounded-full object-cover" />
        ) : (
          <svg aria-hidden="true" viewBox="0 0 100 100" className="size-28 rounded-full bg-neutral-300 text-neutral-50">
            <circle cx="50" cy="38" r="19" fill="currentColor" />
            <path d="M14 100c0-24 16-36 36-36s36 12 36 36z" fill="currentColor" />
          </svg>
        )}
        {a.instagram ? (
          <a href={a.instagram} target="_blank" rel="noopener noreferrer"
            className="mt-4 text-lg font-bold underline decoration-merah underline-offset-4 hover:text-merah">
            {a.nama}
            <span className="sr-only"> (buka Instagram)</span>
          </a>
        ) : (
          <p className="mt-4 text-lg font-bold">{a.nama}</p>
        )}
        {a.jabatan === "Koordinator" && <p className="font-semibold text-merah">Koordinator</p>}
        {studi && <p className="mt-1 text-foreground/80">{studi}</p>}
        {a.nim && <p className="tabular-nums text-foreground/60">{a.nim}</p>}
      </div>
    </li>
  );
}

export default async function Struktur() {
  const data = await ambilStruktur().catch((e) => {
    console.error("[STRUKTUR]", e);
    return null;
  });

  return (
    <main className="wadah py-10">
      <span className="pita" />
      <h1 className="text-3xl font-bold sm:text-4xl">Struktur pengurus</h1>

      {!data && (
        <div className="panel mt-6 p-6" role="alert">
          <p>Data struktur belum dapat dimuat.</p>
          <a href="/struktur" className="tombol mt-4">Muat ulang</a>
        </div>
      )}
      {data?.length === 0 && <p className="panel mt-6 p-6">Belum ada data pengurus.</p>}

      {KELOMPOK.map((kelompok) => {
        const orang = (data ?? [])
          .filter((a) => a.divisi === kelompok)
          .sort((a, b) => posisi(a.jabatan) - posisi(b.jabatan));
        if (!orang.length) return null;

        return (
          <section key={kelompok} className="mt-10">
            <h2 className="text-xl font-bold">{kelompok === "BPH" ? "Badan Pengurus Harian" : kelompok}</h2>
            <ul className="mt-5 grid gap-x-4 gap-y-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {orang.map((a, i) => <Kartu key={i} a={a} />)}
            </ul>
          </section>
        );
      })}
    </main>
  );
}
