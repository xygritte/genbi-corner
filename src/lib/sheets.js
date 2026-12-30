import { JWT } from "google-auth-library";
import { PETA } from "@/lib/organisasi";

const STRUKTUR_SPREADSHEET_ID = "1yOt4kTQ5lkvo2I4niZWKxizG8xn3ivYr0Fp5rpvl6xE";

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
  });

  return data.values ?? [];
}

function angka(v) {
  if (typeof v === "number") return v;
  const karakterAngka = [...String(v ?? "")].filter(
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

function linkFoto(url) {
  const nilai = String(url ?? "").trim();
  if (!nilai) return "";

  try {
    const parsed = new URL(nilai);
    const bagianPath = parsed.pathname.split("/").filter(Boolean);
    const indeksD = bagianPath.indexOf("d");
    const idD = indeksD >= 0 ? bagianPath[indeksD + 1] : "";
    const id = parsed.searchParams.get("id") || idD;

    return id ? `https://drive.google.com/thumbnail?id=${id}&sz=w300` : nilai;
  } catch {
    return nilai;
  }
}

export async function ambilStruktur() {
  // Data struktur organisasi disimpan pada spreadsheet terpisah dari data keuangan.
  const [judul = [], ...baris] = await baca(
    "'struktur'!A1:H998",
    STRUKTUR_SPREADSHEET_ID
  );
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
        foto_url: "",
      };
    })
    .filter((anggota) => anggota.nama);
}
