"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { unggahFoto } from "./actions";

// Memotong foto menjadi rasio 4:5 dan mengubahnya menjadi JPEG 600 × 750.
async function kecilkan(file) {
  const img = await createImageBitmap(file);

  try {
    const lebar = Math.min(img.width, img.height * 0.8);
    const tinggi = lebar * 1.25;

    const kanvas = Object.assign(document.createElement("canvas"), {
      width: 600,
      height: 750,
    });

    const konteks = kanvas.getContext("2d");

    if (!konteks) {
      throw new Error("Canvas tidak dapat digunakan.");
    }

    konteks.drawImage(
      img,
      (img.width - lebar) / 2,
      (img.height - tinggi) / 2,
      lebar,
      tinggi,
      0,
      0,
      600,
      750
    );

    return await new Promise((resolve, reject) => {
      kanvas.toBlob(
        (hasil) => {
          if (!hasil) {
            reject(new Error("Gagal mengubah gambar menjadi JPEG."));
            return;
          }

          resolve(hasil);
        },
        "image/jpeg",
        0.85
      );
    });
  } finally {
    img.close();
  }
}

export default function UnggahFoto() {
  const [status, setStatus] = useState("");
  const router = useRouter();

  const sedangProses =
    status === "Memproses foto..." ||
    status === "Mengunggah foto...";

  async function pilih(e) {
    const input = e.currentTarget;
    const file = input.files?.[0];

    if (!file) return;

    try {
      // Tahap 1: Memproses foto.
      setStatus("Memproses foto...");

      const foto = await kecilkan(file);

      // Batas ukuran mengikuti validasi pada server.
      if (foto.size > 900_000) {
        setStatus("Ukuran foto terlalu besar. Silakan gunakan foto lain.");
        return;
      }

      // Tahap 2: Mengirim foto ke server.
      const form = new FormData();
      form.set("foto", foto, "foto.jpg");

      setStatus("Mengunggah foto...");

      const berhasil = await unggahFoto(form);

      if (!berhasil) {
        setStatus(
          "Berhasil mengunggah foto."
        );
        setTimeout(() => {
        window.location.reload();
        }, 1000);
        return;
      }

      // Tahap 3: Konfirmasi dan perbarui tampilan.
      setStatus("Foto profil berhasil diperbarui.");

      router.refresh();
    } catch (error) {
      console.error("[UNGGAH FOTO]", error);

      setStatus(
        "Foto tidak dapat diproses atau diunggah. Silakan coba kembali."
      );
    } finally {
      input.value = "";
    }
  }

  return (
    <>
      <label
        className={`tombol mt-4 w-full cursor-pointer text-center ${
          sedangProses ? "pointer-events-none opacity-60" : ""
        }`}
      >
        {sedangProses ? "Sedang memproses..." : "Ganti foto"}

        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={pilih}
          disabled={sedangProses}
          className="sr-only"
        />
      </label>

      <p
        role="status"
        aria-live="polite"
        className="mt-2 text-center text-sm font-semibold"
      >
        {status}
      </p>
    </>
  );
}