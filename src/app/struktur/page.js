import { createClient } from "@/lib/supabase";
import { DIVISI } from "@/lib/organisasi";

export default async function Struktur() {
  const db = await createClient();
  const { data } = await db.rpc("struktur_publik");
  const periode = data?.map((s) => s.periode).sort().at(-1);

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-2xl font-bold">Struktur BI Corner {periode}</h1>

      {Object.entries(DIVISI).map(([divisi, jabatan]) => {
        const orang = (data ?? [])
          .filter((s) => s.periode === periode && s.divisi === divisi)
          .sort((a, b) => jabatan.indexOf(a.jabatan) - jabatan.indexOf(b.jabatan));

        return (
          <section key={divisi} className="mt-10">
            <h2 className="text-center text-xl font-bold">{divisi}</h2>
            {orang.length === 0 && <p className="mt-3 text-center opacity-70">Belum ada pengurus.</p>}
            <div className="mt-4 flex flex-wrap justify-center gap-4">
              {orang.map((s, i) => (
                <div key={i} className="w-44 overflow-hidden rounded-xl border text-center">
                  <p className="bg-foreground p-2 font-bold text-white">{s.jabatan}</p>
                  <div className="p-4">
                    {s.foto_url && (
                      <img src={s.foto_url} alt={s.nama} className="mx-auto mb-3 h-24 w-24 rounded-full object-cover" />
                    )}
                    <p className="font-semibold">{s.nama}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </main>
  );
}