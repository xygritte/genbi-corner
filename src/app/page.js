import Link from "next/link";

export default function Home() {
  return (
    <main>
      <section className="relative overflow-hidden bg-foreground text-white">
        <span className="pita absolute right-[12%] top-0 h-64 w-14 sm:h-96 sm:w-24" />
        <div className="wadah py-24 sm:py-36">
          <h1 className="text-7xl font-extrabold leading-[0.85] sm:text-[10rem]">BI<br />Corner</h1>
          <p className="mt-6 text-lg font-medium sm:text-2xl">Universitas Darussalam Gontor</p>
        </div>
      </section>
      <div className="wadah grid gap-8 py-16 sm:grid-cols-2">
        {[["/struktur", "Struktur", "bg-white"], ["/keuangan", "Keuangan", "bg-merah text-white"]].map(([href, nama, warna]) => (
          <Link key={href} href={href} className={`panel flex min-h-48 items-end justify-between p-6 transition-transform hover:-translate-y-1 ${warna}`}>
            <h2 className="text-4xl font-extrabold">{nama}</h2>
            <span aria-hidden="true" className="text-5xl">→</span>
          </Link>
        ))}
      </div>
    </main>
  );
}
