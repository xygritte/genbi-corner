import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import KartuPostingan from "@/components/KartuPostingan";
import { ambilSesi } from "@/lib/akses";
import { ambilFoto } from "@/lib/foto";
import { kode as buatKode } from "@/lib/kode";
import { ambilPostingan } from "@/lib/postingan";
import { ambilAnggota } from "@/lib/sheets";
import { admin } from "@/lib/supabase-admin";

export default async function ProfilAnggota({ params }) {
  const { role } = await ambilSesi();
  if (!role) redirect("/login");
  const { kode } = await params;
  const orang = (await ambilAnggota({ semua: true })).find((a) => buatKode(a.nim) === kode);
  if (!orang) notFound();

  // Postingan dicocokkan lewat id akun; anggota yang belum mendaftar belum punya
  const { data, error } = await admin().auth.admin.listUsers({ perPage: 1000 });
  if (error) console.error("[ANGGOTA]", error.message);
  const id = orang.email && data?.users.find((u) => u.email?.toLowerCase() === orang.email)?.id;
  // Postingan atas nama organisasi tidak ditampilkan sebagai milik pribadi
  const postingan = id ? (await ambilPostingan({ penulis: id, status: "disetujui" })).filter((p) => p.nama !== "GenBI UNIDA") : [];
  const foto = (await ambilFoto()).get(orang.nim);
  const info = [["NIM", orang.nim], ["Divisi", orang.divisi], ["Prodi", orang.prodi], ["Semester", orang.semester], ["Kampus", orang.kampus]];

  return (
    <main className="wadah grid items-start gap-6 py-8 md:grid-cols-[300px_1fr] md:gap-10">
      <div className="panel relative mx-auto aspect-[4/5] w-full max-w-[13rem] md:max-w-none">
        {foto ? <Image src={foto} alt={`Foto ${orang.nama}`} fill unoptimized className="object-cover" />
          : <p aria-hidden="true" className="grid h-full place-items-center text-8xl font-extrabold">{orang.nama[0]}</p>}
      </div>
      <div className="min-w-0">
        <Link href="/struktur" className="font-bold text-merah">← Struktur</Link>
        <h1 className="mt-2 text-2xl font-extrabold leading-tight md:text-5xl">{orang.nama}</h1>
        <dl className="panel mt-5 divide-y-2 divide-foreground/15">
          {info.map(([label, isi]) => (
            <div key={label} className="grid grid-cols-[6.5rem_1fr] gap-3 px-4 py-3">
              <dt className="font-bold">{label}</dt>
              <dd className="min-w-0 [overflow-wrap:anywhere]">{isi || "-"}</dd>
            </div>
          ))}
        </dl>
        {orang.instagram && <a href={orang.instagram} target="_blank" rel="noopener noreferrer" className="tombol mt-6">Instagram</a>}
      </div>
      {postingan.length > 0 && (
        <section className="min-w-0 md:col-span-2">
          <h2 className="judul-blok">Postingan</h2>
          <ul className="mt-6 grid gap-6 md:grid-cols-2">
            {postingan.map((p) => <KartuPostingan key={p.id} p={p} />)}
          </ul>
        </section>
      )}
    </main>
  );
}
