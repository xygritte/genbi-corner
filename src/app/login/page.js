import { TungguForm } from "@/components/Memuat";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase";

async function masuk(form) {
  "use server";
  const db = await createClient();
  const { error } = await db.auth.signInWithPassword({
    email: String(form.get("email")).trim().toLowerCase(),
    password: String(form.get("sandi")),
  });
  redirect(error ? "/login?pesan=salah" : "/");
}

const PESAN = { salah: "Email atau kata sandi salah.", siap: "Kata sandi tersimpan. Silakan masuk." };
const kolom = "mt-1 min-h-11 w-full border border-foreground/30 px-3";

export default async function Login({ searchParams }) {
  const { pesan, ditolak } = await searchParams;

  return (
    <main className="wadah py-16">
      <form action={masuk} className="panel mx-auto max-w-md p-8">
        <TungguForm teks="Masuk…" />
        <span className="pita" />
        <h1 className="text-3xl font-bold">Masuk anggota</h1>
        {PESAN[pesan] && <p role="alert" className="mt-4 bg-background p-3">{PESAN[pesan]}</p>}
        {ditolak && <p role="alert" className="mt-4 bg-merah/10 p-3">Akun ini tidak ditemukan di data anggota.</p>}
        <label className="mt-5 block">Email
          <input name="email" type="email" autoComplete="username" required className={kolom} />
        </label>
        <label className="mt-4 block">Kata sandi
          <input name="sandi" type="password" autoComplete="current-password" required className={kolom} />
        </label>
        <button className="tombol mt-6 w-full">Masuk</button>
        <p className="mt-4 text-center"><Link href="/daftar" className="underline">Daftar / lupa sandi</Link></p>
      </form>
    </main>
  );
}
