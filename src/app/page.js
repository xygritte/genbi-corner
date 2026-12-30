import Link from "next/link";

export default function Home() {
  return (
    <main className="bg-foreground px-6 py-24 text-white">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-4xl font-bold sm:text-5xl">BI Corner Universitas Darussalam Gontor</h1>
        <p className="mt-4 text-lg">Kenali pengurus kami dan pantau keuangan organisasi.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/struktur" className="rounded bg-white px-5 py-3 font-semibold text-foreground">Lihat struktur</Link>
          <Link href="/keuangan" className="rounded border border-white px-5 py-3">Lihat keuangan</Link>
        </div>
      </div>
    </main>
  );
}