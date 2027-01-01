import Link from "next/link";
import { redirect } from "next/navigation";
import KartuPostingan from "@/components/KartuPostingan";
import Persetujuan from "@/components/Persetujuan";
import { TungguForm } from "@/components/Memuat";
import FormPostingan from "@/app/postingan/FormPostingan";
import { hapusPostingan } from "@/app/postingan/actions";
import { ambilSesi } from "@/lib/akses";
import { ambilKegiatan, tanggalId } from "@/lib/kegiatan";
import { ambilPostingan } from "@/lib/postingan";

export default async function Admin() {
  const { role, nama } = await ambilSesi();
  if (role !== "admin") redirect("/");
  const [kegiatan, postingan] = await Promise.all([ambilKegiatan(), ambilPostingan({ nama: "GenBI UNIDA" })]);

  return (
    <main className="wadah py-8">
      <h1 className="text-4xl font-extrabold sm:text-6xl">Admin</h1>
      <div className="mt-6 flex flex-wrap gap-3">
        <FormPostingan admin nama={nama} sebagai="genbi" />
        <Link href="/admin/kegiatan" className="tombol">Buat kegiatan</Link>
      </div>

      <Persetujuan />

      <h2 className="judul-blok mt-12">Postingan GenBI UNIDA</h2>
      {!postingan.length && <p className="panel mt-4 p-5">Belum ada postingan.</p>}
      <ul className="mt-6 grid gap-6 md:grid-cols-2">
        {postingan.map((p) => (
          <KartuPostingan key={p.id} p={p}>
            <p className="font-bold capitalize">{p.status}{p.alasan && `: ${p.alasan}`}</p>
            <div className="flex flex-wrap items-center gap-4">
              <FormPostingan key={p.diubah} p={p} admin nama={nama} />
              <details>
                <summary className="cursor-pointer font-bold text-merah">Hapus</summary>
                <form action={hapusPostingan}>
                  <TungguForm teks="Menghapus…" />
                  <input type="hidden" name="id" value={p.id} />
                  <button className="min-h-11 font-bold underline">Ya, hapus</button>
                </form>
              </details>
            </div>
          </KartuPostingan>
        ))}
      </ul>

      <h2 className="judul-blok mt-12">Kegiatan</h2>
      {!kegiatan.length && <p className="panel mt-4 p-5">Belum ada kegiatan.</p>}
      <ul className="mt-6 grid gap-6 md:grid-cols-2">
        {kegiatan.map((k) => (
          <li key={k.id} className="panel p-4">
            <p className="text-sm">{tanggalId(k.tanggal)}</p>
            <h3 className="mt-1 break-words text-lg font-extrabold">{k.judul}</h3>
            <div className="mt-3 flex gap-5 font-bold underline">
              <Link href={`/update/kegiatan/${k.slug}`}>Lihat</Link>
              <Link href={`/admin/kegiatan?id=${k.id}`}>Edit atau hapus</Link>
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
