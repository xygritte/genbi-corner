import Image from "next/image";
import { redirect } from "next/navigation";
import { ambilSesi } from "@/lib/akses";
import { ambilAnggota } from "@/lib/sheets";
import { ambilFoto } from "@/lib/foto";
import UnggahFoto from "./UnggahFoto";

export default async function Profil() {
  const { email } = await ambilSesi();
  if (!email) redirect("/login");
  const saya = (await ambilAnggota()).find((a) => a.email === email);
  if (!saya) redirect("/login?ditolak=1");
  const foto = (await ambilFoto()).get(saya.nim);

  const data = [
    ["NIM", saya.nim], ["Divisi", saya.divisi], ["Prodi", saya.prodi], ["Semester", saya.semester],
    ["Kampus", saya.kampus], ["Email", saya.email], ["WhatsApp", saya.whatsapp],
  ];

  return (
    <main className="wadah grid items-start gap-8 py-8 md:grid-cols-[300px_1fr] md:gap-10 md:py-12">
      {/* HP: foto kecil di samping nama. Desktop: foto besar di kolom kiri */}
      <div className="grid grid-cols-[7rem_1fr] items-center gap-4 md:block">
        <div className="panel relative aspect-[4/5]">
          {foto ? (
            <Image src={foto} alt={`Foto ${saya.nama}`} fill unoptimized className="object-cover" />
          ) : (
            <p aria-hidden="true" className="grid h-full place-items-center text-5xl font-extrabold md:text-8xl">{saya.nama[0]}</p>
          )}
          <span className="pita absolute -top-2 left-3 h-9 w-4 md:left-5 md:h-16 md:w-6" />
        </div>
        <div className="min-w-0">
          <h1 className="text-xl font-extrabold leading-tight md:hidden">{saya.nama}</h1>
          <UnggahFoto />
        </div>
      </div>
      <div className="min-w-0">
        <h1 className="hidden text-5xl font-extrabold md:block">{saya.nama}</h1>
        <dl className="panel divide-y-2 divide-foreground md:mt-8">
          {data.map(([label, isi]) => (
            <div key={label} className="grid sm:grid-cols-[160px_1fr]">
              <dt className="bg-foreground px-4 py-1.5 text-sm font-bold uppercase text-white sm:py-3 sm:text-base">{label}</dt>
              <dd className="break-words px-4 py-3 [overflow-wrap:anywhere]">{isi || "-"}</dd>
            </div>
          ))}
        </dl>
        {saya.instagram && <a href={saya.instagram} target="_blank" rel="noopener noreferrer" className="tombol mt-6 w-full sm:w-auto">Instagram</a>}
      </div>
    </main>
  );
}
