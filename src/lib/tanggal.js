// Tanggal disimpan sebagai YYYY-MM-DD menurut waktu Indonesia (WIB)
export function keTanggal(nilai) {
  if (typeof nilai === "string" && !/(Z|[+-]\d\d:?\d\d)$/.test(nilai)) return nilai.match(/^\d{4}-\d\d-\d\d/)?.[0] ?? null;
  const d = new Date(nilai);
  return Number.isNaN(d.getTime()) ? null : new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(d);
}

// Di browser, SEBELUM dikompres (kompresi menghapus data EXIF)
export async function tanggalFoto(file) {
  try {
    const v = new DataView(await file.slice(0, 262_144).arrayBuffer());
    for (let i = 2; v.getUint16(0) === 0xffd8 && i + 10 < v.byteLength; i += 2 + v.getUint16(i + 2)) {
      if (v.getUint16(i) !== 0xffe1 || v.getUint32(i + 4) !== 0x45786966) continue;
      const awal = i + 10;
      const le = v.getUint16(awal) === 0x4949;
      const u16 = (o) => v.getUint16(awal + o, le);
      const u32 = (o) => v.getUint32(awal + o, le);
      const cari = (ifd, tag) => {
        for (let n = 0; n < u16(ifd); n++) if (u16(ifd + 2 + n * 12) === tag) return ifd + 10 + n * 12;
      };
      const exif = cari(u32(4), 0x8769);
      const isi = exif && cari(u32(exif), 0x9003); // DateTimeOriginal
      if (!isi) break;
      const teks = Array.from({ length: 10 }, (_, n) => String.fromCharCode(v.getUint8(awal + u32(isi) + n))).join("");
      if (/^(19|20)\d\d:\d\d:\d\d$/.test(teks)) return { tanggal: teks.replaceAll(":", "-"), pasti: true };
    }
  } catch {}
  // Tanpa EXIF: pakai waktu berkas, yang bisa saja waktu unduh
  return { tanggal: keTanggal(file.lastModified), pasti: false };
}

// Di server: tanggal tayang video
export async function tanggalVideo(url) {
  try {
    const u = new URL(url);
    const tiktok = u.hostname.endsWith("tiktok.com") && u.pathname.match(/\/video\/(\d+)/)?.[1];
    if (tiktok) return keTanggal(Number(BigInt(tiktok) >> 32n) * 1000);
    const ig = u.hostname.endsWith("instagram.com") && u.pathname.match(/\/(?:p|reel|reels|tv)\/([\w-]{10,11})/)?.[1];
    if (ig) {
      const huruf = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
      const id = [...ig].reduce((n, c) => n * 64n + BigInt(huruf.indexOf(c)), 0n);
      return keTanggal(Number(id >> 23n) + 1314220021721);
    }
    if (/(^|\.)(youtube\.com|youtu\.be)$/.test(u.hostname)) {
      const res = await fetch(u, { cache: "no-store", signal: AbortSignal.timeout(6000) });
      const html = await res.text();
      return keTanggal(html.match(/(?:itemprop="(?:datePublished|uploadDate)" content=|"(?:publishDate|uploadDate)":)"([^"]+)"/)?.[1]);
    }
  } catch (e) {
    console.error("[TANGGAL]", e.message);
  }
  return null;
}
