import Link from "next/link";
import KartuPostingan from "@/components/KartuPostingan";
import { ambilKegiatan, tanggalId } from "@/lib/kegiatan";
import { ambilPostingan } from "@/lib/postingan";

export const dynamic = "force-dynamic";

export default async function Home() {
  // Beranda tetap tampil walau data gagal dimuat
  const [kegiatan, postingan] = await Promise.all([ambilKegiatan(), ambilPostingan({ status: "disetujui" })].map((p) =>
    p.catch((e) => {
      console.error("[BERANDA]", e.message);
      return [];
    })
  ));

  return (
    <>
    <main className="relative flex min-h-[calc(100dvh-10rem)] items-end overflow-hidden bg-foreground text-white md:min-h-[36rem]">
      <span className="pita absolute right-6 top-0 h-[38%] w-12 md:right-[12%] md:h-96 md:w-24" />
      <div className="wadah pb-12 md:pb-24">
        <h1 className="text-[clamp(3.25rem,17vw,10rem)] font-extrabold leading-[0.9]">BI<br />Corner</h1>
        <p className="mt-4 max-w-[16rem] text-lg leading-snug sm:max-w-none sm:text-2xl">Universitas Darussalam Gontor</p>
      </div>
    </main>
      {kegiatan.length > 0 && (
        <section className="wadah mt-10">
          <h2 className="judul-blok">Kegiatan terbaru</h2>
          <ul className="mt-4 grid gap-4 md:grid-cols-3">
            {kegiatan.slice(0, 3).map((k) => (
              <li key={k.id} className="panel p-4">
                <Link href={`/update/kegiatan/${k.slug}`} className="block">
                  <p className="text-sm">{tanggalId(k.tanggal)}</p>
                  <h3 className="mt-1 text-lg font-extrabold">{k.judul}</h3>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      {postingan.length > 0 && (
        <section className="wadah my-10">
          <h2 className="judul-blok">Prestasi dan artikel</h2>
          <ul className="mt-4 grid gap-4 md:grid-cols-2">
            {postingan.slice(0, 4).map((p) => <KartuPostingan key={p.id} p={p} />)}
          </ul>
        </section>
      )}
    </>
  );
}
