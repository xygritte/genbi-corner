// Alamat embed selalu disusun sendiri dari ID, bukan dari tautan mentah
export function bacaVideo(teks) {
  let u;
  try {
    u = new URL(String(teks).trim());
  } catch {
    return null;
  }
  if (u.protocol !== "https:") return null;
  const host = u.hostname.replace(/^(www|m)\./, "");
  const path = u.pathname;

  if (host === "youtube.com" || host === "youtu.be") {
    const id = host === "youtu.be" ? path.split("/")[1]
      : u.searchParams.get("v") ?? path.match(/^\/(?:shorts|embed|live)\/([\w-]+)/)?.[1];
    if (!/^[\w-]{11}$/.test(id ?? "")) return null;
    return { src: `https://www.youtube-nocookie.com/embed/${id}`, sampul: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`, tegak: path.startsWith("/shorts/") };
  }
  if (host === "instagram.com") {
    const m = path.match(/\/(p|reel|reels|tv)\/([\w-]+)/);
    return m ? { src: `https://www.instagram.com/${m[1] === "reels" ? "reel" : m[1]}/${m[2]}/embed`, tegak: true } : null;
  }
  if (host === "tiktok.com") {
    const id = path.match(/\/video\/(\d+)/)?.[1];
    return id ? { src: `https://www.tiktok.com/player/v1/${id}`, tegak: true } : null;
  }
  return null;
}

// Hanya di server: tautan pendek TikTok (vt./vm.) diubah menjadi tautan lengkap
export async function lengkapiTautan(teks) {
  let url = teks;
  try {
    for (let i = 0; i < 3; i++) {
      const u = new URL(url);
      if (u.protocol !== "https:" || !["vt.tiktok.com", "vm.tiktok.com"].includes(u.hostname)) break;
      const res = await fetch(u, { redirect: "manual", cache: "no-store", signal: AbortSignal.timeout(6000) });
      url = new URL(res.headers.get("location"), u).href;
    }
  } catch {}
  return url;
}
