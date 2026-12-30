import { JWT } from "google-auth-library";

const angka = (v) =>
  typeof v === "number" ? v : Number(String(v ?? "").replace(/[^\d-]/g, "")) || 0;

export async function ambilKeuangan() {
  const client = new JWT({
    email: process.env.GOOGLE_CLIENT_EMAIL,
    key: process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, "\n"),
    scopes: ["https://www.googleapis.com/auth/spreadsheets.readonly"],
  });
  const id = process.env.GOOGLE_SHEET_ID;
  const { data } = await client.request({
    url: `https://sheets.googleapis.com/v4/spreadsheets/${id}/values/Keuangan!A2:G?valueRenderOption=UNFORMATTED_VALUE`,
  });

  return (data.values ?? [])
    .filter((r) => r[0] && r[1])
    .map(([no, acara, terpakai, budget, , , status]) => ({
      no,
      acara,
      terpakai: angka(terpakai),
      budget: angka(budget),
      status,
    }));
}