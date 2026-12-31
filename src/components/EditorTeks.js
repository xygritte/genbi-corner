"use client";
import { useRef, useState } from "react";
import IsiTeks from "./IsiTeks";

const tombol = "min-h-11 min-w-11 border-2 border-foreground/40 bg-white px-3";

// [label, keterangan, jenis, tanda awal, tanda akhir, gaya]
const ALAT = [
  ["B", "Tebal", "apit", "**", "**", "font-extrabold"],
  ["I", "Miring", "apit", "*", "*", "italic"],
  ["Judul", "Subjudul", "awali", "## "],
  ["• Poin", "Daftar poin", "awali", "- "],
  ["1. Nomor", "Daftar bernomor", "nomor"],
  ["Kutipan", "Kutipan", "awali", "> "],
  ["Link", "Tautan", "apit", "[", "](https://)"],
];

export default function EditorTeks({ name, label, defaultValue = "" }) {
  const area = useRef(null);
  const [teks, setTeks] = useState(defaultValue);
  const [lihat, setLihat] = useState(false);

  function ganti(mulai, akhir, baru) {
    setTeks(teks.slice(0, mulai) + baru + teks.slice(akhir));
    requestAnimationFrame(() => {
      area.current.focus();
      area.current.setSelectionRange(mulai, mulai + baru.length);
    });
  }

  // Mengapit teks yang diblok, mis. **tebal**
  function apit(awal, akhir = awal) {
    const { selectionStart: a, selectionEnd: b } = area.current;
    ganti(a, b, awal + (teks.slice(a, b) || "teks") + akhir);
  }

  // Memberi awalan pada setiap baris yang diblok
  function awali(tanda) {
    const { selectionStart, selectionEnd } = area.current;
    const a = teks.slice(0, selectionStart).lastIndexOf("\n") + 1;
    const akhirBaris = teks.indexOf("\n", selectionEnd);
    const b = akhirBaris < 0 ? teks.length : akhirBaris;
    ganti(a, b, teks.slice(a, b).split("\n").map((baris, i) => tanda(i) + baris).join("\n"));
  }

  function jalankan(jenis, a, b) {
    if (jenis === "apit") apit(a, b);
    else if (jenis === "nomor") awali((i) => `${i + 1}. `);
    else awali(() => a);
  }

  return (
    <div>
      <p>{label}</p>
      <div className="mt-1 flex flex-wrap gap-1">
        {ALAT.map(([nama, judul, jenis, awal, akhir, gaya]) => (
          <button key={nama} type="button" title={judul} aria-label={judul} disabled={lihat} onClick={() => jalankan(jenis, awal, akhir)} className={`${tombol} disabled:opacity-40 ${gaya ?? ""}`}>{nama}</button>
        ))}
        <button type="button" aria-pressed={lihat} onClick={() => setLihat(!lihat)} className={`${tombol} ml-auto font-bold`}>{lihat ? "Tulis" : "Pratinjau"}</button>
      </div>
      {/* textarea tetap ada saat pratinjau supaya isinya ikut tersimpan */}
      <textarea ref={area} name={name} aria-label={label} rows={12} value={teks} onChange={(e) => setTeks(e.target.value)}
        className={`mt-2 w-full border-2 border-foreground/40 bg-white px-3 py-2 ${lihat ? "hidden" : ""}`} />
      {lihat && <div className="mt-2 min-h-40 border-2 border-foreground/40 bg-white p-3"><IsiTeks teks={teks} /></div>}
    </div>
  );
}
