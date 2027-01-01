import { TungguForm } from "@/components/Memuat";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase";

// Token baru dipakai saat form dikirim, jadi pemindai tautan email tidak menghanguskannya
async function simpan(form) {
  "use server";
  const token = String(form.get("token"));
  const sandi = String(form.get("sandi"));
  const kembali = `/buat-sandi?token_hash=${encodeURIComponent(token)}&gagal=1`;
  if (sandi.length < 8 || sandi !== form.get("ulang")) redirect(kembali);

  const db = await createClient();
  const { error: tokenSalah } = await db.auth.verifyOtp({ token_hash: token, type: "recovery" });
  if (tokenSalah) redirect("/buat-sandi?hangus=1");
  const { error } = await db.auth.updateUser({ password: sandi });
  await db.auth.signOut();
  redirect(error ? "/buat-sandi?hangus=1" : "/login?pesan=siap");
}

const kolom = "mt-1 min-h-11 w-full border border-foreground/30 px-3";

export default async function BuatSandi({ searchParams }) {
  const { token_hash, gagal, hangus } = await searchParams;

  return (
    <main className="wadah py-16">
      <div className="panel mx-auto max-w-md p-8">
        <span className="pita" />
        <h1 className="text-3xl font-bold">Buat kata sandi</h1>
        {!token_hash || hangus ? (
          <>
            <p className="mt-4">Tautan tidak berlaku atau sudah dipakai.</p>
            <a href="/daftar" className="tombol mt-4">Minta tautan baru</a>
          </>
        ) : (
          <form action={simpan}>
            <TungguForm teks="Menyimpan…" />
            <input type="hidden" name="token" value={token_hash} />
            {gagal && <p role="alert" className="mt-4 bg-merah/10 p-3">Minimal 8 karakter dan kedua isian harus sama.</p>}
            <label className="mt-5 block">Kata sandi baru
              <input name="sandi" type="password" autoComplete="new-password" minLength={8} required className={kolom} />
            </label>
            <label className="mt-4 block">Ulangi
              <input name="ulang" type="password" autoComplete="new-password" required className={kolom} />
            </label>
            <button className="tombol mt-6 w-full">Simpan</button>
          </form>
        )}
      </div>
    </main>
  );
}
