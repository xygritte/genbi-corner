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
    <main className="wadah grid items-start gap-10 py-12 md:grid-cols-[300px_1fr]">
      <div>
        <div className="panel relative aspect-[4/5]">
          {foto ? (
            <Image src={foto} alt={`Foto ${saya.nama}`} fill unoptimized className="object-cover" />
          ) : (
            <p aria-hidden="true" className="grid h-full place-items-center text-8xl font-extrabold">{saya.nama[0]}</p>
          )}
          <span className="pita absolute -top-2 left-5 h-16 w-6" />
        </div>
        <UnggahFoto />
      </div>
      <div>
        <h1 className="text-4xl font-extrabold sm:text-6xl">{saya.nama}</h1>
        <dl className="panel mt-8 divide-y-2 divide-foreground">
          {data.map(([label, isi]) => (
            <div key={label} className="grid sm:grid-cols-[160px_1fr]">
              <dt className="bg-foreground px-4 py-3 font-bold uppercase text-white">{label}</dt>
              <dd className="break-all px-4 py-3 font-medium">{isi || "-"}</dd>
            </div>
          ))}
        </dl>
        {saya.instagram && <a href={saya.instagram} target="_blank" rel="noopener noreferrer" className="tombol mt-8">Instagram</a>}
      </div>
    </main>
  );
}
