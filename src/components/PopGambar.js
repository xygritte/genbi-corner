"use client";
import Image from "next/image";
import { useRef, useState } from "react";
import { bacaVideo } from "@/lib/video";

// Kartu yang membuka gambar berbingkai dengan caption, tanpa pindah halaman
export default function PopGambar({ foto, video, caption, info, className = "", children }) {
  const dialog = useRef(null);
  const [i, setI] = useState(0);
  const [buka, setBuka] = useState(false);
  const v = video ? bacaVideo(video) : null;
  const geser = (n) => setI((i + n + foto.length) % foto.length);
  const tombol = "absolute top-1/2 size-11 -translate-y-1/2 bg-foreground/80 text-2xl text-white";

  return (
    <div className={`relative ${className}`}>
      {children}
      <button type="button" aria-label={v ? "Putar video" : "Lihat gambar"} className="absolute inset-0 cursor-pointer"
        onClick={() => { setI(0); setBuka(true); dialog.current.showModal(); }} />
      <dialog ref={dialog} onClose={() => setBuka(false)} onClick={(e) => e.target === dialog.current && dialog.current.close()}
        className="m-auto max-h-[94dvh] w-[min(40rem,94vw)] overflow-y-auto bg-white p-0 text-left text-foreground shadow-2xl backdrop:bg-foreground/85">
        <figure className="p-3 pb-5 sm:p-5">
          {v ? (
            <>
              {/* iframe dilepas saat ditutup supaya video berhenti */}
              <div className={`bg-foreground ${v.tegak ? "h-[min(70dvh,38rem)]" : "aspect-video"}`}>
                {buka && <iframe src={v.src} title={caption} allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowFullScreen className="size-full border-0" />}
              </div>
              <a href={video} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-sm font-bold underline">Buka di sumber asli</a>
            </>
          ) : (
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
          )}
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
