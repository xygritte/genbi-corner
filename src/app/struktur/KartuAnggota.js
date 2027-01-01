"use client";
import Link from "next/link";
import { useRef, useState } from "react";

function Foto({ a, foto }) {
  return foto ? (
    // Dimuat sejak awal agar tidak ada kotak kosong saat digulir
    <img src={foto} alt={`Foto ${a.nama}`} loading="eager" fetchPriority="low" decoding="async" className="absolute inset-0 size-full object-cover" />
  ) : (
    <span aria-hidden="true" className="grid h-full place-items-center text-4xl font-extrabold text-biru sm:text-8xl">{a.nama[0]}</span>
  );
}

export default function KartuAnggota({ a, foto }) {
  const dialog = useRef(null);
  const [buka, setBuka] = useState(false);
  const jabatan = a.jabatan === "Anggota" ? a.divisi : a.jabatan;
  const studi = [a.prodi, a.semester && `SMT ${a.semester}`].filter(Boolean).join(" / ");
  const nama = a.href ? (
    <Link href={a.href} className="relative underline-offset-4 hover:text-merah hover:underline">{a.nama}</Link>
  ) : a.instagram ? (
    <a href={a.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-merah hover:underline">{a.nama} ↗</a>
  ) : a.nama;

  return (
    <li className="panel relative flex min-w-0 flex-col">
      <div className="relative aspect-[4/5] bg-background">
        <Foto a={a} foto={foto} />
        <span className="pita absolute -top-1 left-2 h-7 w-3 sm:h-14 sm:w-5" />
      </div>
      <p className="self-start max-w-full break-words bg-merah px-1.5 py-0.5 text-[11px] font-bold uppercase leading-tight text-white sm:px-3 sm:py-1 sm:text-sm">{jabatan}</p>
      <div className="flex-1 p-1.5 sm:p-4">
        <h3 className="line-clamp-3 break-words text-xs font-extrabold leading-tight sm:line-clamp-none sm:text-xl">{nama}</h3>
        <div className="mt-2 hidden sm:block">
          <p>{studi}</p>
          <p className="tabular-nums">{a.nim}</p>
        </div>
      </div>

      {/* Di HP seluruh kartu membuka detail */}
      <button type="button" aria-label={`Detail ${a.nama}`} onClick={() => { setBuka(true); dialog.current.showModal(); }} className="absolute inset-0 sm:hidden" />
      <dialog ref={dialog} onClose={() => setBuka(false)} onClick={(e) => e.target === dialog.current && dialog.current.close()}
        className="m-auto w-[min(20rem,90vw)] border-2 border-foreground bg-white p-0 text-foreground backdrop:bg-foreground/70">
        <div className="relative aspect-[4/5] max-h-[50dvh] w-full bg-background">{buka && <Foto a={a} foto={foto} />}</div>
        <div className="p-4">
          <p className="font-bold uppercase text-merah">{jabatan}</p>
          <h3 className="text-lg font-extrabold leading-tight">{nama}</h3>
          <p className="mt-2">{studi}</p>
          <p className="tabular-nums">{a.nim}</p>
          {a.href && <Link href={a.href} className="tombol mt-4 w-full">Lihat profil</Link>}
          <button type="button" onClick={() => dialog.current.close()} className="tombol mt-4 w-full">Tutup</button>
        </div>
      </dialog>
    </li>
  );
}
