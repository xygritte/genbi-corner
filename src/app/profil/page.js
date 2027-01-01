import { TungguForm } from "@/components/Memuat";
import Image from "next/image";
import { redirect } from "next/navigation";
import { ambilSesi } from "@/lib/akses";
import { ambilAnggota } from "@/lib/sheets";
import { ambilFoto } from "@/lib/foto";
import KartuPostingan from "@/components/KartuPostingan";
import { ambilPostingan } from "@/lib/postingan";
import FormPostingan from "@/app/postingan/FormPostingan";
import { hapusPostingan } from "@/app/postingan/actions";
import UnggahFoto from "./UnggahFoto";

export default async function Profil() {
  const { id, email, role } = await ambilSesi();
  if (!email) redirect("/login");
  const saya = (await ambilAnggota()).find((a) => a.email === email);
  if (!saya) redirect("/login?ditolak=1");
  const foto = (await ambilFoto()).get(saya.nim);
  // Postingan atas nama GenBI UNIDA dikelola di /admin
  const postingan = (await ambilPostingan({ penulis: id })).filter((p) => p.nama !== "GenBI UNIDA");

  const data = [
    ["NIM", saya.nim], ["Divisi", saya.divisi], ["Prodi", saya.prodi], ["Semester", saya.semester],
    ["Kampus", saya.kampus], ["Email", saya.email], ["WhatsApp", saya.whatsapp],
  ];

  return (
    <main className="wadah grid grid-cols-1 items-start gap-6 py-8 md:grid-cols-[300px_1fr] md:gap-10 md:py-12">
      {/* HP: satu kolom di tengah. Desktop: foto di kolom kiri */}
      <div className="mx-auto w-full max-w-[13rem] md:max-w-none">
        <div className="panel relative aspect-[4/5]">
          {foto ? (
            <Image src={foto} alt={`Foto ${saya.nama}`} fill unoptimized className="object-cover" />
          ) : (
            <p aria-hidden="true" className="grid h-full place-items-center text-8xl font-extrabold">{saya.nama[0]}</p>
          )}
          <span className="pita absolute -top-2 left-4 h-12 w-5 md:h-16 md:w-6" />
        </div>
        <UnggahFoto />
      </div>
      <div className="min-w-0">
        <h1 className="text-center text-2xl font-extrabold leading-tight md:text-left md:text-5xl">{saya.nama}</h1>
        <dl className="panel mt-5 divide-y-2 divide-foreground/15 md:mt-8">
          {data.map(([label, isi]) => (
            <div key={label} className="grid grid-cols-[6.5rem_1fr] gap-3 px-4 py-3 md:grid-cols-[160px_1fr]">
              <dt className="font-bold">{label}</dt>
              <dd className="min-w-0 [overflow-wrap:anywhere]">{isi || "-"}</dd>
            </div>
          ))}
        </dl>
        {saya.instagram && <a href={saya.instagram} target="_blank" rel="noopener noreferrer" className="tombol mt-6 w-full md:w-auto">Instagram</a>}
      </div>
      <section className="min-w-0 md:col-span-2">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="judul-blok">Postingan saya</h2>
          <FormPostingan admin={role === "admin"} nama={saya.nama} />
        </div>
        <ul className="mt-6 grid gap-6 md:grid-cols-2">
          {postingan.map((p) => (
            <KartuPostingan key={p.id} p={p}>
              <p className="font-bold capitalize">{p.status}{p.alasan && `: ${p.alasan}`}</p>
              <div className="flex flex-wrap items-center gap-4">
                <FormPostingan key={p.diubah} p={p} admin={role === "admin"} nama={saya.nama} />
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
      </section>
    </main>
  );
}
