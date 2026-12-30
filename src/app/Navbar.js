import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase";
import Image from "next/image";

async function keluar() {
  "use server";
  const db = await createClient();
  await db.auth.signOut();
  redirect("/login");
}

export default async function Navbar() {
  const db = await createClient();
  const { data: auth } = await db.auth.getClaims();
  let admin = false;
  if (auth?.claims) {
    const { data } = await db.from("profiles").select("role").eq("id", auth.claims.sub).single();
    admin = data?.role === "admin";
  }

  return (
    <nav className="flex flex-wrap items-center gap-4 border-b p-4">
        <Link href="/">
        <Image src="/logo.png" alt="BI Corner UNIDA Gontor" width={197} height={40} priority />
        </Link> 
        <Link href="/struktur">Struktur</Link>
        {auth?.claims && <Link href="/keuangan">Keuangan</Link>}
        {admin && <Link href="/admin/anggota">Anggota</Link>}
        {admin && <Link href="/admin/struktur">Jabatan</Link>}
        {auth?.claims ? (
        <form action={keluar} className="ml-auto"><button>Keluar</button></form>
      ) : (
        <Link href="/login" className="ml-auto">Login</Link>
      )}
    </nav>
  );
}