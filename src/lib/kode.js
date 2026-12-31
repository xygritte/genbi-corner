import { createHash } from "node:crypto";

// Pengganti NIM di alamat dan form, hanya dibuat di server
export const kode = (nim) => createHash("sha256").update(`${process.env.SUPABASE_SECRET_KEY}:${nim}`).digest("hex").slice(0, 24);
