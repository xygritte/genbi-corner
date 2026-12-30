import { createClient } from "@/lib/supabase";

export default async function Struktur() {
  const db = await createClient();
  const { data } = await db.rpc("struktur_publik");

  return (
    <main className="mx-auto max-w-3xl p-8">
      <h1 className="text-2xl font-bold">Struktur GenBI Corner</h1>
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
        {data?.map((s, i) => (
          <div key={i} className="rounded border p-4 text-center">
            {s.foto_url && (
              <img src={s.foto_url} alt={s.nama} className="mx-auto h-24 w-24 rounded-full object-cover" />
            )}
            <p className="mt-2 font-bold">{s.nama}</p>
            <p>{s.jabatan}</p>
            <p className="text-sm opacity-70">{s.divisi} {s.periode}</p>
          </div>
        ))}
      </div>
    </main>
  );
}