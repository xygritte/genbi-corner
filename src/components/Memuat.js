"use client";
import { useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";

// Terlihat sejak HTML tiba; setelah JS aktif dinaikkan ke lapisan teratas (di atas dialog)
export default function Memuat({ teks = "Memuat…" }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el.showPopover) return;
    el.setAttribute("popover", "manual");
    el.showPopover();
  }, []);
  return (
    <div ref={ref} role="status" className="memuat">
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
