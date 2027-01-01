import { TungguForm } from "@/components/Memuat";
import { redirect } from "next/navigation";
import { ambilSesi } from "@/lib/akses";
import { cariKegiatan } from "@/lib/kegiatan";
import { hapus } from "./actions";
import FormKegiatan from "./FormKegiatan";

export default async function KelolaKegiatan({ searchParams }) {
  if ((await ambilSesi()).role !== "admin") redirect("/login");
  const { id } = await searchParams;
  const k = id ? await cariKegiatan("id", id) : null;

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-3xl font-extrabold">{k ? "Edit kegiatan" : "Buat kegiatan"}</h1>
      <FormKegiatan key={k?.id ?? "baru"} k={k} />
      {k && (
        <details className="mt-8">
          <summary className="cursor-pointer font-bold text-merah">Hapus kegiatan</summary>
          <form action={hapus} className="mt-3">
            <TungguForm teks="Menghapus…" />
            <input type="hidden" name="id" value={k.id} />
            <button className="tombol bg-merah">Ya, hapus permanen</button>
          </form>
        </details>
      )}
    </main>
  );
}
