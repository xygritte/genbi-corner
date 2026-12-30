"use client";
import { useEffect, useRef, useState } from "react";
import { DIVISI } from "@/lib/organisasi";

const kotak = "rounded border p-2 bg-background";

export default function PilihJabatan() {
  const [divisi, setDivisi] = useState("");
  const ref = useRef(null);

  // Kosongkan pilihan setelah form disimpan
  useEffect(() => {
    const form = ref.current.form;
    const reset = () => setDivisi("");
    form.addEventListener("reset", reset);
    return () => form.removeEventListener("reset", reset);
  }, []);

  return (
    <>
      <select ref={ref} name="divisi" required onChange={(e) => setDivisi(e.target.value)} className={kotak}>
        <option value="">Pilih divisi</option>
        {Object.keys(DIVISI).map((d) => <option key={d}>{d}</option>)}
      </select>
      <select name="jabatan" required disabled={!divisi} className={kotak}>
        <option value="">Pilih jabatan</option>
        {DIVISI[divisi]?.map((j) => <option key={j}>{j}</option>)}
      </select>
    </>
  );
}