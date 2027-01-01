import Image from "next/image";
import Link from "next/link";
import KartuPostingan from "@/components/KartuPostingan";
import { ambilKegiatan, gambarSampul, tanggalId } from "@/lib/kegiatan";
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
  const k = kegiatan[0];
  postingan.sort((a, b) => Date.parse(b.tanggal ?? b.diubah) - Date.parse(a.tanggal ?? a.diubah));

  return (
    <>
      <main className="relative flex min-h-[calc(100dvh-10rem)] items-end overflow-hidden bg-foreground text-white md:min-h-[40rem]">
        <span className="pita absolute left-6 top-0 h-[38%] w-12 md:left-[12%] md:h-60 md:w-24" />
        <div className="wadah flex w-full flex-col py-10 md:grid md:grid-cols-12 md:py-16">
          {k && (
            <Link href={`/update/kegiatan/${k.slug}`}
              className="relative ml-14 flex flex-col border-2 border-white/80 bg-white text-foreground shadow-2xl md:col-span-6 md:col-start-7 md:row-start-1 md:ml-0 md:flex-col-reverse md:self-start">
              <div className="relative aspect-video bg-biru">
                {gambarSampul(k) && <Image src={gambarSampul(k)} alt="" fill unoptimized priority className="object-cover" />}
              </div>
              <div className="border-t-8 border-merah p-4 pb-10 md:border-b-8 md:border-t-0 md:p-5">
                <p className="text-sm font-bold uppercase text-merah">Kegiatan terbaru · {tanggalId(k.tanggal)}</p>
                <h2 className="mt-1 line-clamp-2 text-xl font-extrabold leading-tight md:text-2xl">{k.judul}</h2>
              </div>
            </Link>
          )}
          {/* Judul selalu paling depan; klik tembus ke kartu di belakangnya */}
          <div className={`pointer-events-none relative z-10 [text-shadow:0_4px_24px_rgb(0_0_0/0.55)] md:col-span-8 md:col-start-1 md:row-start-1 md:self-end ${k ? "-mt-8 md:mt-0 md:pt-48" : ""}`}>
            <h1 className="text-[clamp(3.25rem,17vw,10rem)] font-extrabold leading-[0.9] md:text-[clamp(4rem,10vw,10rem)]">BI<br />Corner</h1>
            <p className="mt-4 max-w-[16rem] text-lg leading-snug sm:max-w-none sm:text-2xl">Universitas Darussalam Gontor</p>
          </div>
          {k && (
            <Link href="/update?tab=kegiatan" className="tombol mt-6 self-start md:col-span-6 md:col-start-7 md:row-start-2 md:mt-4 md:justify-self-end">
              Lihat kegiatan lainnya
            </Link>
          )}
        </div>
      </main>
      {postingan.length > 0 && (
        <section className="wadah my-10">
          <h2 className="judul-blok">Postingan terbaru</h2>
          <ul className="mt-4 grid gap-4 md:grid-cols-2">
            {postingan.slice(0, 5).map((p) => <KartuPostingan key={p.id} p={p} />)}
          </ul>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/update?tab=prestasi" className="tombol">Lihat prestasi lainnya</Link>
            <Link href="/update?tab=artikel" className="tombol">Lihat artikel lainnya</Link>
          </div>
        </section>
      )}
    </>
  );
}
