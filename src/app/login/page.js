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
    <main className="wadah py-16">
      <div className="panel mx-auto max-w-md p-8">
        <span className="pita" />
        <h1 className="text-3xl font-bold">Masuk atau daftar</h1>
        <p className="mt-2 text-foreground/70">Akun Google baru otomatis terdaftar sebagai anggota.</p>
        {(gagal || ditolak) && (
          <p role="alert" className="mt-4 rounded-lg bg-merah/10 p-3 text-merah">
            {gagal ? "Login Google gagal. Silakan coba lagi." : "Akun ini belum memiliki akses. Hubungi admin."}
          </p>
        )}
        <form action={masuk} className="mt-6"><button className="tombol w-full">Masuk dengan Google</button></form>
      </div>
    </main>
  );
}
