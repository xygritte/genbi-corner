"use client";
import Image from "next/image";
import { useRef, useState } from "react";

// Kartu yang membuka gambar berbingkai dengan caption, tanpa pindah halaman
export default function PopGambar({ foto, caption, info, className = "", children }) {
  const dialog = useRef(null);
  const [i, setI] = useState(0);
  const geser = (n) => setI((i + n + foto.length) % foto.length);
  const tombol = "absolute top-1/2 size-11 -translate-y-1/2 bg-foreground/80 text-2xl text-white";

  return (
    <div className={`relative ${className}`}>
      {children}
      <button type="button" aria-label="Lihat gambar" className="absolute inset-0 cursor-pointer"
        onClick={() => { setI(0); dialog.current.showModal(); }} />
      <dialog ref={dialog} onClick={(e) => e.target === dialog.current && dialog.current.close()}
        className="m-auto max-h-[94dvh] w-[min(40rem,94vw)] overflow-y-auto bg-white p-0 text-left text-foreground shadow-2xl backdrop:bg-foreground/85">
        <figure className="p-3 pb-5 sm:p-5">
          <div className="relative h-[min(60dvh,32rem)] bg-foreground">
            {foto[i] && <Image src={foto[i]} alt={caption} fill unoptimized className="object-contain" />}
            {foto.length > 1 && (
              <>
                <button type="button" aria-label="Gambar sebelumnya" onClick={() => geser(-1)} className={`${tombol} left-2`}>‹</button>
                <button type="button" aria-label="Gambar berikutnya" onClick={() => geser(1)} className={`${tombol} right-2`}>›</button>
                <span className="absolute bottom-2 right-2 bg-foreground/80 px-2 text-sm text-white">{i + 1}/{foto.length}</span>
              </>
            )}
          </div>
          <figcaption className="mt-4">
            <p className="whitespace-pre-line break-words">{caption}</p>
            <p className="mt-2 text-sm text-foreground/60">{info}</p>
          </figcaption>
          <button type="button" onClick={() => dialog.current.close()} className="tombol mt-4 w-full">Tutup</button>
        </figure>
      </dialog>
    </div>
  );
}
