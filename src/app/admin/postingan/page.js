import Link from "next/link";
import { redirect } from "next/navigation";
import KartuPostingan from "@/components/KartuPostingan";
import { ambilSesi } from "@/lib/akses";
import { ambilPostingan } from "@/lib/postingan";
import { perluPersetujuan } from "@/lib/pengaturan";
import { aturPersetujuan, putuskan } from "@/app/postingan/actions";

export default async function Antrean() {
  if ((await ambilSesi()).role !== "admin") redirect("/login");
  const [daftar, tayang] = await Promise.all([ambilPostingan({ status: "menunggu" }), ambilPostingan({ status: "disetujui" })]);

  const wajib = await perluPersetujuan();

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-3xl font-extrabold">Persetujuan</h1>
      <form action={aturPersetujuan} className="panel mt-6 flex flex-wrap items-center justify-between gap-4 p-5">
        <p className="font-bold">Persetujuan: {wajib ? "AKTIF" : "NONAKTIF"}</p>
        <input type="hidden" name="nilai" value={wajib ? "off" : "on"} />
        <button className="tombol">{wajib ? "Matikan" : "Aktifkan"}</button>
      </form>
      {!daftar.length && <p className="panel mt-6 p-5">Tidak ada postingan yang menunggu.</p>}
      <ul className="mt-6 grid gap-6">
        {daftar.map((p) => (
          <KartuPostingan key={p.id} p={p}>
            {p.jenis !== "dokumentasi" && <Link href={`/postingan/${p.id}`} className="font-bold underline">Lihat lengkap</Link>}
            <form action={putuskan} className="flex flex-wrap gap-2">
              <input type="hidden" name="id" value={p.id} />
              <input type="hidden" name="diubah" value={p.diubah} />
              <input name="alasan" aria-label="Alasan penolakan" placeholder="Alasan jika ditolak" className="min-h-12 w-full border-2 border-foreground/40 px-3" />
              <button name="status" value="disetujui" className="tombol">Setujui</button>
              <button name="status" value="ditolak" className="tombol bg-merah">Tolak</button>
            </form>
          </KartuPostingan>
        ))}
      </ul>

      <h2 className="mt-10 text-2xl font-extrabold">Sudah tayang</h2>
      <ul className="mt-4 grid gap-6">
        {tayang.map((p) => (
          <KartuPostingan key={p.id} p={p}>
            <details>
              <summary className="cursor-pointer font-bold text-merah">Turunkan</summary>
              <form action={putuskan} className="mt-2 flex flex-wrap gap-2">
                <input type="hidden" name="id" value={p.id} />
                <input type="hidden" name="diubah" value={p.diubah} />
                <input name="alasan" required aria-label="Alasan diturunkan" placeholder="Alasan" className="min-h-12 w-full border-2 border-foreground/40 px-3" />
                <button name="status" value="ditolak" className="tombol bg-merah">Ya, turunkan</button>
              </form>
            </details>
          </KartuPostingan>
        ))}
      </ul>
    </main>
  );
}
