import Link from "next/link";

const PINTU = [
  ["/struktur", "Struktur pengurus", "Badan Pengurus Harian dan anggota tiap divisi."],
  ["/keuangan", "Transparansi keuangan", "Anggaran dan pemakaian dana per acara. Perlu masuk dengan Google."],
];

export default function Home() {
  return (
    <main>
      <section className="bg-foreground text-white">
        <div className="wadah py-20 sm:py-28">
          <span className="pita h-12 w-4" />
          <h1 className="max-w-2xl text-4xl font-bold leading-tight sm:text-6xl">BI Corner Universitas Darussalam Gontor</h1>
          <p className="mt-5 max-w-xl text-lg text-white/80">Kenali pengurusnya dan lihat ke mana dana kegiatan digunakan.</p>
        </div>
      </section>
      <div className="wadah grid gap-4 py-10 sm:grid-cols-2">
        {PINTU.map(([href, judul, isi]) => (
          <Link key={href} href={href} className="panel group p-6 hover:border-foreground">
            <h2 className="text-2xl font-bold group-hover:underline">{judul}</h2>
            <p className="mt-2 text-foreground/70">{isi}</p>
          </Link>
        ))}
      </div>
    </main>
  );
}
