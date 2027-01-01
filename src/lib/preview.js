import { keTanggal } from "@/lib/tanggal";

const HOST = ["kompasiana.com", "www.kompasiana.com"];

export function linkKompasiana(teks) {
  try {
    const u = new URL(teks);
    return u.protocol === "https:" && HOST.includes(u.hostname) && !u.port ? u.href : null;
  } catch {
    return null;
  }
}

const bersih = (t = "") =>
  t.replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").trim();

function meta(html, nama) {
  const tag = html.match(new RegExp(`<meta[^>]+(?:property|name)=["']${nama}["'][^>]*>`, "i"))?.[0];
  return bersih(tag?.match(/content=(["'])([\s\S]*?)\1/i)?.[2]);
}

// Redirect diperiksa satu per satu agar server tidak bisa diarahkan ke alamat lain
export async function ambilPreview(alamat) {
  let url = linkKompasiana(alamat);
  try {
    for (let i = 0; url && i < 4; i++) {
      const res = await fetch(url, { redirect: "manual", cache: "no-store", signal: AbortSignal.timeout(6000) });
      if (res.status >= 300 && res.status < 400) {
        url = linkKompasiana(new URL(res.headers.get("location"), url).href);
        continue;
      }
      if (!res.ok) break;
      const html = (await res.text()).slice(0, 500_000);
      const gambar = meta(html, "og:image");
      const terbit = meta(html, "article:published_time") || meta(html, "content_PublishedDate")
        || html.match(/"datePublished"\s*:\s*"([^"]+)"/)?.[1];
      return { tanggal: terbit ? keTanggal(terbit) : null, judul: meta(html, "og:title"), ringkasan: meta(html, "og:description").slice(0, 200), gambar: gambar.startsWith("https://") ? gambar : null };
    }
  } catch (e) {
    console.error("[PREVIEW]", e.message);
  }
  return null;
}
