import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase";

export default async function Keuangan() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/login");

  return <main className="p-8">Halo, {data.claims.email}. Data keuangan menyusul.</main>;
}