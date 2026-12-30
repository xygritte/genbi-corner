// node --env-file=.env.local scripts/sinkron-akun.mjs [--reset NIM]
import { createClient } from "@supabase/supabase-js";
import { JWT } from "google-auth-library";

const env = process.env;
const DOMAIN = "@anggota.bicorner.id";
const BPH = ["CHAIRPERSON", "VICE CHAIRPERSON", "GENERAL SECRETARY", "TREASURER", "MANAGEMENT ORGANIZER"];
const reset = process.argv[2] === "--reset" ? process.argv[3] : null;

function tanggal(v) {
  if (typeof v === "number") {
    const d = new Date(Date.UTC(1899, 11, 30) + Math.floor(v) * 86400000);
    return [d.getUTCDate(), d.getUTCMonth() + 1].map((n) => String(n).padStart(2, "0")).join("") + d.getUTCFullYear();
  }
  const m = String(v ?? "").trim().match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  return m ? m[1].padStart(2, "0") + m[2].padStart(2, "0") + m[3] : null;
}

const google = new JWT({
  email: env.GOOGLE_CLIENT_EMAIL,
  key: env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, "\n"),
  scopes: ["https://www.googleapis.com/auth/spreadsheets.readonly"],
});
const { data } = await google.request({
  url: `https://sheets.googleapis.com/v4/spreadsheets/${env.GOOGLE_SHEET_ID}/values/Anggota!A1:Z998?valueRenderOption=UNFORMATTED_VALUE`,
});
const [judul = [], ...baris] = data.values ?? [];
const kolom = judul.map((j) => String(j).trim().toUpperCase());
for (const k of ["NIM", "NAMA LENGKAP", "DIVISI", "TANGGAL LAHIR"]) {
  if (!kolom.includes(k)) throw new Error(`Kolom ${k} tidak ada`);
}
const anggota = baris
  .map((r) => Object.fromEntries(kolom.map((k, i) => [k, r[i]])))
  .filter((a) => a.NIM);
if (!anggota.length) throw new Error("Sheet kosong, dibatalkan");

const db = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } });
const { data: daftar, error } = await db.auth.admin.listUsers({ perPage: 1000 });
if (error) throw error;
const lama = new Map(daftar.users.map((u) => [u.email, u]));
const aktif = new Set();

for (const a of anggota) {
  const nim = String(a.NIM).trim();
  const email = nim + DOMAIN;
  aktif.add(email);
  const divisi = String(a.DIVISI ?? "").trim().toUpperCase();
  const jabatan = String(a.JABATAN ?? "").trim().toUpperCase();
  const info = {
    nim, divisi, nama: a["NAMA LENGKAP"],
    peran: BPH.includes(divisi) ? "bph" : jabatan === "KOORDINATOR" ? "koordinator" : "anggota",
  };
  const user = lama.get(email);
  const sandi = tanggal(a["TANGGAL LAHIR"]);
  if ((!user || reset === nim) && !sandi) {
    console.log(`Dilewati ${nim}: tanggal lahir kosong atau salah format`);
    continue;
  }
  const baru = { password: sandi, app_metadata: { ...info, wajib_ganti: true } };
  const hasil = !user
    ? await db.auth.admin.createUser({ email, email_confirm: true, ...baru })
    : await db.auth.admin.updateUserById(user.id, {
        ban_duration: "none",
        ...(reset === nim ? baru : { app_metadata: info }),
      });
  if (hasil.error) console.log(`Gagal ${nim}: ${hasil.error.message}`);
  if (reset === nim) await db.from("percobaan_login").delete().eq("nim", nim);
}

// Akun yang sudah tidak ada di sheet dinonaktifkan
for (const [email, u] of lama) {
  if (email.endsWith(DOMAIN) && !aktif.has(email)) {
    await db.auth.admin.updateUserById(u.id, { ban_duration: "876000h" });
  }
}
console.log(`Selesai: ${anggota.length} baris diproses`);
