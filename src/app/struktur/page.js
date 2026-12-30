import { ambilStruktur } from "@/lib/sheets";
import { KELOMPOK, URUTAN } from "@/lib/organisasi";

const inisial = (nama) => nama.split(/\s+/).slice(0, 2).map((k) => k[0]).join("").toUpperCase();
const posisi = (j) => (URUTAN.indexOf(j) < 0 ? URUTAN.length : URUTAN.indexOf(j));

export default async function Struktur() {
  const data = await ambilStruktur().catch((e) => {
    console.error("[STRUKTUR]", e);
    return null;
  });
  const bph = (data ?? []).filter((a) => a.divisi === "BPH").sort((a, b) => posisi(a.jabatan) - posisi(b.jabatan));
  const divisi = KELOMPOK.filter((k) => k !== "BPH")
    .map((nama) => [nama, (data ?? []).filter((a) => a.divisi === nama).sort((a, b) => posisi(a.jabatan) - posisi(b.jabatan))])
    .filter(([, orang]) => orang.length);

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

      {bph.length > 0 && (
        <section className="mt-8">
          <h2 className="text-xl font-bold">Badan Pengurus Harian</h2>
          <ul className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
            {bph.map((a, i) => (
              <li key={i} className="panel overflow-hidden text-center">
                <p className="bg-foreground px-2 py-2 text-sm font-semibold text-white">{a.jabatan}</p>
                <p aria-hidden="true" className="mx-auto mt-4 grid size-16 place-items-center rounded-full bg-background text-xl font-bold">{inisial(a.nama)}</p>
                <p className="p-3 font-semibold">{a.nama}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="mt-8 grid items-start gap-4 md:grid-cols-3">
        {divisi.map(([nama, orang]) => (
          <section key={nama} className="panel overflow-hidden">
            <h2 className="border-b-4 border-merah p-4 text-lg font-bold">
              {nama} <span className="block text-sm font-normal text-foreground/60">{orang.length} orang</span>
            </h2>
            <ul className="divide-y divide-foreground/10">
              {orang.map((a, i) => (
                <li key={i} className="px-4 py-3">
                  {a.nama}
                  {a.jabatan !== "Anggota" && <span className="block text-sm text-merah">{a.jabatan}</span>}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </main>
  );
}
