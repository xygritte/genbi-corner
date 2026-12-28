import { JWT } from "google-auth-library";

export async function ambilKeuangan() {
  const client = new JWT({
    email: process.env.GOOGLE_CLIENT_EMAIL,
    key: process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, "\n"),
    scopes: ["https://www.googleapis.com/auth/spreadsheets.readonly"],
  });
  const id = process.env.GOOGLE_SHEET_ID;
  const { data } = await client.request({
    url: `https://sheets.googleapis.com/v4/spreadsheets/${id}/values/Keuangan!A2:E?valueRenderOption=UNFORMATTED_VALUE&dateTimeRenderOption=FORMATTED_STRING`,
  });

  return (data.values ?? []).map(([tanggal, keterangan, kategori, masuk, keluar]) => ({
    tanggal,
    keterangan,
    kategori,
    masuk: Number(masuk) || 0,
    keluar: Number(keluar) || 0,
  }));
}