import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase";
import { ambilSesi } from "@/lib/akses";
import NavLink from "./NavLink";
import { TungguForm } from "@/components/Memuat";

async function keluar() {
  "use server";
  const db = await createClient();
  await db.auth.signOut();
  redirect("/login");
}

export default async function Navbar() {
  const { email, role } = await ambilSesi();

  return (
    <>
      <header className="sticky top-0 z-20 border-b-4 border-foreground bg-background">
        <div className="wadah flex items-center justify-between gap-6 py-3">
          <Link href="/" className="mr-auto">
            <Image src="/logo.png" alt="BI Corner UNIDA Gontor" width={177} height={36} priority className="h-auto w-36 md:w-44" />
          </Link>
          {/* Satu menu: bar bawah di HP, sebaris dengan logo di layar lebar */}
          <nav aria-label="Menu utama" className="fixed inset-x-0 bottom-0 z-20 flex border-t-2 border-foreground bg-white pb-[env(safe-area-inset-bottom)] md:static md:gap-6 md:border-0 md:bg-transparent md:pb-0">
            <NavLink href="/">Beranda</NavLink>
            <NavLink href="/update">Update</NavLink>
            <NavLink href="/struktur">Struktur</NavLink>
            {role === "admin" && <NavLink href="/keuangan">Keuangan</NavLink>}
            {role === "admin" && <NavLink href="/admin">Admin</NavLink>}
            {role && <NavLink href="/profil">Profil</NavLink>}
            {!email && <NavLink href="/login">Masuk</NavLink>}
          </nav>
          {email && (
            <form action={keluar}><TungguForm teks="Keluar…" /><button className="min-h-11 font-bold uppercase text-merah">Keluar</button></form>
          )}
        </div>
      </header>
    </>
  );
}
