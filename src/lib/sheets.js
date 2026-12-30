import { JWT } from "google-auth-library";
import { PETA } from "@/lib/organisasi";

async function baca(range) {
  const email = process.env.GOOGLE_CLIENT_EMAIL;
  const privateKey = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n");
  const id = process.env.GOOGLE_SHEET_ID;

  if (!email || !privateKey || !id) {
    throw new Error("Konfigurasi Google Sheets belum lengkap.");
  }

  const client = new JWT({
    email,
    key: privateKey,
    scopes: ["https://www.googleapis.com/auth/spreadsheets.readonly"],
  });

  // Range A1 adalah parameter path; encode karakter khusus seperti ! dan :
  // agar Google Sheets API menerima rentang secara utuh.
  const rangePath = encodeURIComponent(range).replace(/!/g, "%21");

  const { data } = await client.request({
    url: `https://sheets.googleapis.com/v4/spreadsheets/${id}/values/${rangePath}?valueRenderOption=UNFORMATTED_VALUE`,
  });

  return data.values ?? [];
}

const angka = (v) =>
  typeof v === "number"
    ? v
    : Number(String(v ?? "").replace(/[^\d-]/g, "")) || 0;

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

function linkFoto(url) {
  const nilai = String(url ?? "").trim();
  if (!nilai) return "";

  const id =
    nilai.match(/drive\.google\.com\/(?:file\/d\/|open\?id=)([\w-]+)/)?.[1] ??
    nilai.match(/[?&]id=([\w-]+)/)?.[1];

  return id ? `https://drive.google.com/thumbnail?id=${id}&sz=w300` : nilai;
}

export async function ambilStruktur() {
  const [judul = [], ...baris] = await baca("Struktur!A:Z");
  const kolom = judul.map((j) => String(j).trim().toUpperCase());
  const indeks = (nama) => kolom.indexOf(nama);

  if (indeks("NAMA LENGKAP") === -1 || indeks("DIVISI") === -1) {
    throw new Error("Header NAMA LENGKAP atau DIVISI tidak ditemukan pada tab Struktur.");
  }

  return baris
    .map((r) => {
      const ambil = (nama) => {
        const posisi = indeks(nama);
        return posisi < 0 ? "" : String(r[posisi] ?? "").trim();
      };

      const asli = ambil("DIVISI");
      const kunci = asli.toUpperCase().replace(/\s+/g, " ");
      const [divisi, jabatanDasar] = PETA[kunci] ?? ["Lainnya", asli || "Anggota"];

      return {
        nama: ambil("NAMA LENGKAP"),
        divisi,
        jabatan: ambil("JABATAN") || jabatanDasar,
        foto_url: linkFoto(ambil("FOTO")),
      };
    })
    .filter((anggota) => anggota.nama);
}
