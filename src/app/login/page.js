import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase";

async function login(formData) {
  "use server";
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  redirect(error ? "/login?gagal=1" : "/keuangan");
}

export default async function Login({ searchParams }) {
  const { gagal } = await searchParams;
  return (
    <form action={login} className="mx-auto flex max-w-sm flex-col gap-3 p-8">
      <h1 className="text-2xl font-bold">Login Anggota</h1>
      {gagal && <p className="text-red-600">Email atau password salah.</p>}
      <input name="email" type="email" placeholder="Email" required className="rounded border p-2" />
      <input name="password" type="password" placeholder="Password" required className="rounded border p-2" />
      <button className="rounded border p-2 font-semibold">Masuk</button>
    </form>
  );
}