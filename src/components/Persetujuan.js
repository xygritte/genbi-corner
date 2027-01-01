import { TungguForm } from "@/components/Memuat";
import Link from "next/link";
import KartuPostingan from "@/components/KartuPostingan";
import { ambilPostingan } from "@/lib/postingan";
import { perluPersetujuan } from "@/lib/pengaturan";
import { aturPersetujuan, putuskan } from "@/app/postingan/actions";

// Hanya dipakai di halaman /admin yang sudah memeriksa role
export default async function Persetujuan() {
  const [daftar, tayang] = await Promise.all([ambilPostingan({ status: "menunggu" }), ambilPostingan({ status: "disetujui" })]);

  const wajib = await perluPersetujuan();

  return (
    <section className="mt-10 max-w-2xl">
      <h2 className="judul-blok">Persetujuan ({daftar.length})</h2>
      <form action={aturPersetujuan} className="panel mt-6 flex flex-wrap items-center justify-between gap-4 p-5">
        <TungguForm teks="Menyimpan…" />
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
              <TungguForm teks="Menyimpan…" />
              <input type="hidden" name="id" value={p.id} />
              <input type="hidden" name="diubah" value={p.diubah} />
              <input name="alasan" aria-label="Alasan penolakan" placeholder="Alasan jika ditolak" className="min-h-12 w-full border-2 border-foreground/40 px-3" />
              <button name="status" value="disetujui" className="tombol">Setujui</button>
              <button name="status" value="ditolak" className="tombol bg-merah">Tolak</button>
            </form>
          </KartuPostingan>
        ))}
      </ul>

      <h2 className="mt-10 text-2xl font-extrabold">Tayang dari anggota</h2>
      <ul className="mt-4 grid gap-6">
        {tayang.filter((p) => p.nama !== "GenBI UNIDA").map((p) => (
          <KartuPostingan key={p.id} p={p}>
            <details>
              <summary className="cursor-pointer font-bold text-merah">Turunkan</summary>
              <form action={putuskan} className="mt-2 flex flex-wrap gap-2">
                <TungguForm teks="Menyimpan…" />
                <input type="hidden" name="id" value={p.id} />
                <input type="hidden" name="diubah" value={p.diubah} />
                <input name="alasan" required aria-label="Alasan diturunkan" placeholder="Alasan" className="min-h-12 w-full border-2 border-foreground/40 px-3" />
                <button name="status" value="ditolak" className="tombol bg-merah">Ya, turunkan</button>
              </form>
            </details>
          </KartuPostingan>
        ))}
      </ul>
    </section>
  );
}
