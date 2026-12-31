import { JWT } from "google-auth-library";
import { PETA } from "@/lib/organisasi";

function klienGoogle(spreadsheetId = process.env.GOOGLE_SHEET_ID) {
  const email = process.env.GOOGLE_CLIENT_EMAIL;
  const privateKey = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n");
  const id = spreadsheetId;

  if (!email || !privateKey || !id) {
    throw new Error("Konfigurasi Google Sheets belum lengkap.");
  }

  const client = new JWT({
    email,
    key: privateKey,
    scopes: ["https://www.googleapis.com/auth/spreadsheets.readonly"],
  });

  return { client, id };
}

function encodeRange(range) {
  return encodeURIComponent(range).replace(/[!'()*]/g, (char) =>
    `%${char.charCodeAt(0).toString(16).toUpperCase()}`
  );
}

async function baca(range, spreadsheetId) {
  const { client, id } = klienGoogle(spreadsheetId);
  const rangePath = encodeRange(range);

  const { data } = await client.request({
    url: `https://sheets.googleapis.com/v4/spreadsheets/${id}/values/${rangePath}?valueRenderOption=UNFORMATTED_VALUE`,
    timeout: 8000,
  });

  return data.values ?? [];
}

// Data anggota di-cache 60 detik per instance agar kuota Sheets tidak cepat habis
let simpanan, waktu = 0, proses;
function bacaAnggota() {
  if (simpanan && Date.now() - waktu < 60_000) return simpanan;
  proses ||= baca("Anggota!A1:Z998")
    .then((data) => {
      simpanan = data;
      waktu = Date.now();
      return data;
    })
    .catch((e) => {
      // Saat Sheets lambat atau gagal, pakai data lama paling lama 10 menit
      if (!simpanan || Date.now() - waktu > 600_000) throw e;
      console.error("[SHEETS]", e.message);
      return simpanan;
    })
    .finally(() => {
      proses = null;
    });
  return proses;
}

function angka(v) {
  if (typeof v === "number") return v;
  const karakterAngka = [...String(v ?? "").replace(/,(\d{1,2}|-+)(?!\d)/, "")].filter(
    (karakter) =>
      (karakter >= "0" && karakter <= "9") || karakter === "-"
  );
  return Number(karakterAngka.join("")) || 0;
}

export async function ambilKeuangan() {
  return (await baca("Keuangan!A2:G"))
    .filter((r) => r[0] && r[1])
    .map(([no, acara, terpakai, budget, , , status]) => ({
      no,
      acara,
      terpakai: angka(terpakai),
      budget: angka(budget),
      status: String(status ?? ""),
    }));
}

// Hanya menghasilkan link ke instagram.com; menerima URL, @nama, atau nama akun
function linkInstagram(isi) {
  const nama = isi
    .replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, "")
    .replace(/^@/, "")
    .split(/[/?#]/)[0];
  return /^[\w.]{1,30}$/.test(nama) ? `https://www.instagram.com/${nama}/` : "";
}

function linkFoto(url) {
  const id = url.match(/drive\.google\.com\/(?:file\/d\/|open\?id=)([\w-]+)/)?.[1];
  if (id) return `https://drive.google.com/thumbnail?id=${id}&sz=w300`;
  return url.startsWith("https://") ? url : "";
}

export async function ambilStruktur() {
  const [judul = [], ...baris] = await bacaAnggota();
  const kolom = judul.map((j) => String(j).trim().toUpperCase());
  const indeks = (nama) => kolom.indexOf(nama);

  if (indeks("NAMA LENGKAP") === -1 || indeks("DIVISI") === -1) {
    throw new Error(
      `Header NAMA LENGKAP atau DIVISI tidak ditemukan pada spreadsheet struktur. Header ditemukan: ${kolom.join(", ")}`
    );
  }

  return baris
    .map((r) => {
      const ambil = (nama) => {
        const posisi = indeks(nama);
        return posisi < 0 ? "" : String(r[posisi] ?? "").trim();
      };

      const asli = ambil("DIVISI");
      const kunci = asli.trim().toUpperCase().split(" ").filter(Boolean).join(" ");
      const [divisi, jabatanDasar] = PETA[kunci] ?? ["Lainnya", asli || "Anggota"];

      return {
        nama: ambil("NAMA LENGKAP"),
        divisi,
        jabatan: jabatanDasar,
        prodi: ambil("PRODI"),
        semester: ambil("SEMESTER"),
        nim: ambil("NIM"),
        instagram: linkInstagram(ambil("LINK INSTAGRAM")),
        foto_url: linkFoto(ambil("FOTO")),
      };
    })
    .filter((anggota) => anggota.nama);
}

// Hanya untuk server: berisi email, jangan diteruskan ke komponen client
export async function ambilAnggota({ semua = false } = {}) {
  const [judul = [], ...baris] = await bacaAnggota();
  const kolom = judul.map((j) => String(j).trim().toUpperCase());
  const ambil = (r, nama) => String(r[kolom.indexOf(nama)] ?? "").trim();

  return baris
    .map((r) => ({
      nim: ambil(r, "NIM"),
      prodi: ambil(r, "PRODI"),
      semester: ambil(r, "SEMESTER"),
      kampus: ambil(r, "KAMPUS"),
      divisi: ambil(r, "DIVISI"),
      whatsapp: ambil(r, "NO WHATSAPP"),
      instagram: linkInstagram(ambil(r, "LINK INSTAGRAM")),
      nama: ambil(r, "NAMA LENGKAP"),
      email: ambil(r, "EMAIL").toLowerCase(),
      peran: ambil(r, "PERAN").toLowerCase() === "admin" ? "admin" : "anggota",
    }))
    .filter((a) => a.nim && a.nama && (semua || a.email));
}
