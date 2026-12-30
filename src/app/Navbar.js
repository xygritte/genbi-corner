import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase";
import { ambilSesi } from "@/lib/akses";
import NavLink from "./NavLink";

async function keluar() {
  "use server";
  const db = await createClient();
  await db.auth.signOut();
  redirect("/login");
}

export default async function Navbar() {
  const { email, role } = await ambilSesi();

  return (
    <header className="sticky top-0 z-10 border-b-4 border-foreground bg-white">
      <nav className="wadah flex flex-wrap items-center gap-x-6 gap-y-1 py-3">
        <Link href="/" className="mr-auto">
          <Image src="/logo.png" alt="BI Corner UNIDA Gontor" width={177} height={36} priority />
        </Link>
        <NavLink href="/">Beranda</NavLink>
        <NavLink href="/struktur">Struktur</NavLink>
        {role && <NavLink href="/keuangan">Keuangan</NavLink>}
        {role && <NavLink href="/profil">Profil</NavLink>}
        {email ? (
          <form action={keluar}><button className="py-2 font-bold uppercase text-merah">Keluar</button></form>
        ) : (
          <Link href="/login" className="tombol">Masuk</Link>
        )}
      </nav>
    </header>
  );
}
