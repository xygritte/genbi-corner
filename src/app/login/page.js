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
    <main className="mx-auto flex max-w-sm flex-col gap-3 px-4 py-8">
      <h1 className="text-2xl font-bold">Masuk atau Daftar</h1>
      <p className="text-sm text-muted-foreground">
        Pengguna baru dapat membuat akun secara otomatis menggunakan Google.
        Setiap akun baru mendapatkan akses sebagai anggota BI Corner.
      </p>

      {gagal && (
        <p role="alert" className="text-sm text-red-600">
          Proses Google Login gagal. Periksa konfigurasi OAuth atau coba lagi.
        </p>
      )}
      {ditolak && (
        <p role="alert" className="text-sm text-red-600">
          Akun berhasil masuk, tetapi belum memiliki akses BI Corner. Hubungi admin.
        </p>
      )}

      <form action={masuk}>
        <button className="w-full rounded border p-3 font-semibold">
          Daftar / Masuk dengan Google
        </button>
      </form>
      <p className="text-xs text-muted-foreground">
        Dengan melanjutkan, Anda menggunakan akun Google untuk autentikasi BI Corner.
      </p>
    </main>
  );
}
