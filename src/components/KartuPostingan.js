import Image from "next/image";
import Link from "next/link";
import { tanggalId } from "@/lib/kegiatan";
import PopGambar from "@/components/PopGambar";
import { urlGambar } from "@/lib/postingan";

export default function KartuPostingan({ p, children }) {
  const gambar = p.foto[0] ? urlGambar(p.foto[0]) : p.gambar;
  const judul = <h3 className="text-base font-extrabold leading-tight [overflow-wrap:anywhere]">{p.judul}</h3>;

  const dok = p.jenis === "dokumentasi";
  const info = p.tanggal ? `${p.nama} · ${tanggalId(p.tanggal)}` : p.nama;
  const Atas = dok ? PopGambar : "div";
  const pop = dok ? { foto: p.foto.map(urlGambar), video: p.url, caption: p.isi, info } : {};

  return (
    <li className={`panel flex flex-col gap-3 border-l-8 p-4 ${p.jenis === "artikel" ? "border-l-biru" : "border-l-marun"}`}>
      <Atas {...pop} className="flex gap-3">
        {gambar && (
          <div className="relative size-20 shrink-0 bg-background">
            <Image src={gambar} alt="" fill unoptimized className="object-cover" />
          </div>
        )}
        <div className="min-w-0">
          <p className="text-sm font-bold uppercase text-merah">{p.jenis}{dok && p.url && " · ▶ video"}</p>
          {dok ? judul : p.jenis === "artikel"
            ? <a href={p.url} target="_blank" rel="noopener noreferrer" className="hover:underline">{judul}</a>
            : <Link href={`/postingan/${p.id}`} className="hover:underline">{judul}</Link>}
          <p className="text-sm">{info}</p>
        </div>
      </Atas>
      {p.jenis === "artikel" && <p className="line-clamp-3 break-words">{p.isi}</p>}
      {children}
    </li>
  );
}
