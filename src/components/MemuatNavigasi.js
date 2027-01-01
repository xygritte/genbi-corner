"use client";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import Memuat from "./Memuat";

export default function MemuatNavigasi() {
  const alamat = `${usePathname()}?${useSearchParams()}`;
  const [dari, setDari] = useState(null);

  useEffect(() => {
    function klik(e) {
      const a = e.target.closest?.("a[href]");
      if (!a || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || a.target === "_blank" || a.hasAttribute("download")) return;
      const u = new URL(a.href);
      if (u.origin !== location.origin || u.pathname + u.search === location.pathname + location.search) return;
      setDari(`${location.pathname}?${new URLSearchParams(location.search)}`);
    }
    document.addEventListener("click", klik, true);
    return () => document.removeEventListener("click", klik, true);
  }, []);

  useEffect(() => {
    // Selesai bila alamat sudah berubah; batas 15 detik agar tidak tersangkut
    if (!dari) return;
    const t = setTimeout(() => setDari(null), dari === alamat ? 15000 : 0);
    return () => clearTimeout(t);
  }, [dari, alamat]);

  return dari === alamat ? <Memuat /> : null;
}
