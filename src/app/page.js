import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto max-w-3xl p-8">
      <h1 className="text-3xl font-bold">GenBI Corner UNIDA Gontor</h1>
      <p className="mt-2">Profil organisasi dan transparansi keuangan.</p>
      <nav className="mt-6 flex gap-4 underline">
        <Link href="/struktur">Struktur</Link>
        <Link href="/login">Login Anggota</Link>
      </nav>
    </main>
  );
}