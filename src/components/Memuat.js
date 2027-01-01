"use client";
import { useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";

// popover tampil di lapisan teratas, termasuk di atas dialog yang sedang terbuka
export default function Memuat({ teks = "Memuat…" }) {
  const ref = useRef(null);
  useEffect(() => ref.current.showPopover?.(), []);
  return (
    <div ref={ref} popover="manual" role="status" className="memuat">
      <div className="panel flex min-w-52 flex-col items-center gap-4 p-6 font-judul font-bold text-foreground">
        <span className="size-12 animate-spin rounded-full border-4 border-biru border-t-merah" />
        {teks}
      </div>
    </div>
  );
}

// Letakkan di dalam <form action={...}>
export function TungguForm({ teks = "Memproses…" }) {
  return useFormStatus().pending ? <Memuat teks={teks} /> : null;
}
