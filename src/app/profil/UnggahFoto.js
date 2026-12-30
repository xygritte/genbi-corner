"use client";
import { useState } from "react";
import { unggahFoto } from "./actions";

// Potong tengah 4:5 dan perkecil di browser sebelum dikirim
async function kecilkan(file) {
  const img = await createImageBitmap(file);
  const lebar = Math.min(img.width, img.height * 0.8);
  const tinggi = lebar * 1.25;
  const kanvas = Object.assign(document.createElement("canvas"), { width: 600, height: 750 });
  kanvas.getContext("2d").drawImage(img, (img.width - lebar) / 2, (img.height - tinggi) / 2, lebar, tinggi, 0, 0, 600, 750);
  return new Promise((selesai) => kanvas.toBlob(selesai, "image/jpeg", 0.85));
}

export default function UnggahFoto() {
  const [status, setStatus] = useState("");

  async function pilih(e) {
    const input = e.target;
    if (!input.files[0]) return;
    setStatus("Mengunggah…");
    try {
      const form = new FormData();
      form.set("foto", await kecilkan(input.files[0]), "foto.jpg");
      setStatus((await unggahFoto(form)) ? "" : "Gagal mengunggah");
    } catch {
      setStatus("Gambar tidak bisa dibaca");
    }
    input.value = "";
  }

  return (
    <>
      <label className="tombol mt-4 w-full cursor-pointer focus-within:outline-3">
        Ganti foto
        <input type="file" accept="image/*" onChange={pilih} disabled={status === "Mengunggah…"} className="sr-only" />
      </label>
      <p role="status" className="mt-2 font-semibold">{status}</p>
    </>
  );
}
