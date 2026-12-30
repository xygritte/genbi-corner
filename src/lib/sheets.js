import { JWT } from "google-auth-library";
import { PETA } from "@/lib/organisasi";

function klienGoogle() {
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

  return { client, id };
}

function encodeRange(range) {
  return encodeURIComponent(range).replace(/[!'()*]/g, (char) =>
    `%${char.charCodeAt(0).toString(16).toUpperCase()}`
  );
}

async function baca(range) {
  const { client, id } = klienGoogle();
  const rangePath = encodeRange(range);

  const { data } = await client.request({
    url: `https://sheets.googleapis.com/v4/spreadsheets/${id}/values/${rangePath}?valueRenderOption=UNFORMATTED_VALUE`,
  });

  return data.values ?? [];
}

async function namaTabStruktur() {
  const { client, id } = klienGoogle();
  const { data } = await client.request({
    url: `https://sheets.googleapis.com/v4/spreadsheets/${id}?fields=sheets(properties(title,sheetId))`,
  });

  const tabs = (data.sheets ?? [])
    .map((sheet) => sheet.properties?.title)
    .filter(Boolean);

  const normalisasi = (nama) => nama.trim().toLocaleLowerCase("id-ID");
  const tepat = tabs.find((nama) => normalisasi(nama) === "struktur");
  if (tepat) return tepat;

  const kandidat = tabs.filter((nama) => normalisasi(nama).includes("struktur"));
  if (kandidat.length === 1) return kandidat[0];

  if (kandidat.length === 0) {
    throw new Error(
      `Tab Struktur tidak ditemukan. Tab pada spreadsheet: ${tabs.join(", ") || "(tidak ada)"}`
    );
  }

  throw new Error(
    `Ditemukan beberapa tab yang mengandung kata Struktur: ${kandidat.join(", ")}. Gunakan satu nama tab yang jelas.`
  );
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
  const namaTab = await namaTabStruktur();
  const namaAman = namaTab.replace(/'/g, "''");
  const rentang = `'${namaAman}'!A1:Z10000`;
  const [judul = [], ...baris] = await baca(rentang);
  const kolom = judul.map((j) => String(j).trim().toUpperCase());
  const indeks = (nama) => kolom.indexOf(nama);

  if (indeks("NAMA LENGKAP") === -1 || indeks("DIVISI") === -1) {
    throw new Error(
      `Header NAMA LENGKAP atau DIVISI tidak ditemukan pada tab "${namaTab}". Header ditemukan: ${kolom.join(", ")}`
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
        jabatan: ambil("JABATAN") || jabatanDasar,
        foto_url: linkFoto(ambil("FOTO")),
      };
    })
    .filter((anggota) => anggota.nama);
}
