import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase";

const kotak = "rounded border p-2 bg-background";

async function tambah(form) {
  "use server";
  const db = await createClient();
  const { error } = await db.from("struktur").insert({
    anggota_id: form.get("anggota_id"),
    jabatan: form.get("jabatan"),
    divisi: form.get("divisi") || null,
    periode: form.get("periode"),
    urutan: Number(form.get("urutan")) || 0,
  });
  if (error) redirect("/admin/struktur?gagal=1");
  revalidatePath("/admin/struktur");
}

async function hapus(form) {
  "use server";
  const db = await createClient();
  const { error } = await db.from("struktur").delete().eq("id", form.get("id"));
  if (error) redirect("/admin/struktur?gagal=1");
  revalidatePath("/admin/struktur");
}

export default async function AdminStruktur({ searchParams }) {
  const db = await createClient();
  const { data: auth } = await db.auth.getClaims();
  if (!auth?.claims) redirect("/login");
  const { data: profil } = await db.from("profiles").select("role").eq("id", auth.claims.sub).single();
  if (profil?.role !== "admin") redirect("/keuangan");

  const { data: anggota } = await db.from("anggota").select("id, nama").order("nama");
  const { data: struktur } = await db.from("struktur").select("*, anggota(nama)").order("urutan");
  const { gagal } = await searchParams;

  return (
    <main className="mx-auto max-w-xl p-8">
      <h1 className="text-2xl font-bold">Kelola Struktur</h1>
      {gagal && <p className="text-red-600">Perubahan gagal disimpan.</p>}

      <form action={tambah} className="mt-4 flex flex-col gap-2">
        <select name="anggota_id" required className={kotak}>
          <option value="">Pilih anggota</option>
          {anggota?.map((a) => <option key={a.id} value={a.id}>{a.nama}</option>)}
        </select>
        <input name="jabatan" placeholder="Jabatan, mis. Ketua" required className={kotak} />
        <input name="divisi" placeholder="Divisi" className={kotak} />
        <input name="periode" placeholder="Periode, mis. 2026/2027" required className={kotak} />
        <input name="urutan" type="number" placeholder="Urutan tampil (1 = paling atas)" className={kotak} />
        <button className={kotak}>Tambah</button>
      </form>

      {struktur?.map((s) => (
        <form key={s.id} action={hapus} className="mt-3 flex justify-between border-t pt-3">
          <input type="hidden" name="id" value={s.id} />
          <span>{s.jabatan}: {s.anggota.nama} ({s.periode})</span>
          <button className="text-red-600">Hapus</button>
        </form>
      ))}
    </main>
  );
}