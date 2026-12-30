import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase";
import { tambah, ubah, hapus, tambahJabatan, hapusJabatan } from "./actions";

const kotak = "rounded border p-2";

function Kolom({ a = {} }) {
  return (
    <>
      <input name="nama" placeholder="Nama" defaultValue={a.nama} required className={kotak} />
      <input name="prodi" placeholder="Prodi" defaultValue={a.prodi ?? ""} className={kotak} />
      <input name="angkatan" type="number" placeholder="Angkatan" defaultValue={a.angkatan ?? ""} className={kotak} />
      <input name="foto_url" type="url" placeholder="Link foto" defaultValue={a.foto_url ?? ""} className={kotak} />
      <input name="kontak" placeholder="Kontak" defaultValue={a.kontak ?? ""} className={kotak} />
      <select name="status" defaultValue={a.status ?? "aktif"} className={`${kotak} bg-background`}>
        <option value="aktif">Aktif</option>
        <option value="alumni">Alumni</option>
      </select>
    </>
  );
}

export default async function AdminAnggota({ searchParams }) {
  const db = await createClient();
  const { data: auth } = await db.auth.getClaims();
  if (!auth?.claims) redirect("/login");

  const { data: profil } = await db.from("profiles").select("role").eq("id", auth.claims.sub).single();
  if (profil?.role !== "admin") redirect("/keuangan");

  const { data: anggota } = await db.from("anggota").select("*, struktur(*)").order("nama");
  const { gagal } = await searchParams;

  return (
    <main className="mx-auto max-w-xl p-8">
      <h1 className="text-2xl font-bold">Kelola Anggota</h1>
      {gagal && <p className="text-red-600">Perubahan gagal disimpan.</p>}

      <form action={tambah} className="mt-4 flex flex-col gap-2">
        <Kolom />
        <button className={kotak}>Tambah</button>
      </form>

            {anggota?.map((a) => (
              <details key={a.id} className="mt-3 border-t pt-3">
                <summary>
                  {a.nama} ({a.struktur.map((s) => s.jabatan).join(", ") || "belum ada jabatan"})
                </summary>

                <h2 className="mt-3 font-bold">Data anggota</h2>
                <form action={ubah} className="mt-2 flex flex-col gap-2">
                  <input type="hidden" name="id" value={a.id} />
                  <Kolom a={a} />
                  <button className={kotak}>Simpan</button>
                </form>

                <h2 className="mt-4 font-bold">Jabatan</h2>
                {a.struktur.map((s) => (
                  <form key={s.id} action={hapusJabatan} className="mt-2 flex justify-between gap-3">
                    <input type="hidden" name="id" value={s.id} />
                    <span>{s.jabatan} {s.divisi} ({s.periode})</span>
                    <button className="text-red-600">Hapus jabatan</button>
                  </form>
                ))}

                <form action={tambahJabatan} className="mt-2 flex flex-col gap-2">
                  <input type="hidden" name="anggota_id" value={a.id} />
                  <input name="jabatan" placeholder="Jabatan, mis. Ketua" required className={kotak} />
                  <input name="divisi" placeholder="Divisi" className={kotak} />
                  <input name="periode" placeholder="Periode, mis. 2026/2027" required className={kotak} />
                  <input name="urutan" type="number" placeholder="Urutan tampil (1 = paling atas)" className={kotak} />
                  <button className={kotak}>Tambah jabatan</button>
                </form>

                <form action={hapus} className="mt-4">
                  <input type="hidden" name="id" value={a.id} />
                  <button className="text-red-600">Hapus anggota permanen</button>
                </form>
              </details>
            ))}
    </main>
  );
}