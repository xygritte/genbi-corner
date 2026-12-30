import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase";

async function masuk() {
  "use server";
  const db = await createClient();
  const origin = (await headers()).get("origin");

  if (!origin) redirect("/login?gagal=1");

  const { data, error } = await db.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${origin}/auth/callback` },
  });

  redirect(error || !data?.url ? "/login?gagal=1" : data.url);
}

export default async function Login({ searchParams }) {
  const { gagal, ditolak } = await searchParams;

  return (
    <form action={masuk} className="mx-auto flex max-w-sm flex-col gap-3 px-4 py-8">
      <h1 className="text-2xl font-bold">Login</h1>
      {gagal && <p className="text-red-600">Login gagal. Coba lagi.</p>}
      {ditolak && (
        <p className="text-red-600">
          Email ini belum terdaftar. Hubungi admin, atau klik Keluar untuk memakai akun lain.
        </p>
      )}
      <button className="rounded border p-3 font-semibold">Masuk dengan Google</button>
    </form>
  );
}
