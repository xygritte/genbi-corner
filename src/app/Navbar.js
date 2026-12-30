import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase";
import { ambilSesi } from "@/lib/akses";

async function keluar() {
  "use server";
  const db = await createClient();
  await db.auth.signOut();
  redirect("/login");
}

export default async function Navbar() {
  const { email, role } = await ambilSesi();

  return (
    <nav className="flex flex-wrap items-center gap-4 border-b p-4">
      <Link href="/">
        <Image src="/logo.png" alt="BI Corner UNIDA Gontor" width={197} height={40} priority />
      </Link>
      <Link href="/struktur">Struktur</Link>
      {role && <Link href="/keuangan">Keuangan</Link>}
      {email ? (
        <form action={keluar} className="ml-auto">
          <button>Keluar</button>
        </form>
      ) : (
        <Link href="/login" className="ml-auto">Login</Link>
      )}
    </nav>
  );
}
