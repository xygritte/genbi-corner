// Dipakai di browser: ubah gambar menjadi JPEG yang ukurannya tidak melebihi "batas" byte
export async function kecilkan(file, maks = 1200, { rasio, batas = 280_000 } = {}) {
  const img = await createImageBitmap(file);
  const kanvas = document.createElement("canvas");
  try {
    // Potong dari tengah bila rasio (lebar/tinggi) ditentukan
    const lebar = rasio ? Math.min(img.width, img.height * rasio) : img.width;
    const tinggi = rasio ? lebar / rasio : img.height;
    for (let sisi = maks; ; sisi *= 0.8) {
      const skala = Math.min(1, sisi / Math.max(lebar, tinggi));
      kanvas.width = Math.round(lebar * skala);
      kanvas.height = Math.round(tinggi * skala);
      const k = kanvas.getContext("2d");
      k.fillStyle = "#fff"; // latar PNG transparan tidak menjadi hitam
      k.fillRect(0, 0, kanvas.width, kanvas.height);
      k.drawImage(img, (img.width - lebar) / 2, (img.height - tinggi) / 2, lebar, tinggi, 0, 0, kanvas.width, kanvas.height);
      for (const mutu of [0.8, 0.7, 0.6]) {
        const hasil = await new Promise((ok) => kanvas.toBlob(ok, "image/jpeg", mutu));
        if (!hasil) throw new Error("Gambar gagal diproses");
        if (hasil.size <= batas) return hasil;
      }
    }
  } finally {
    img.close();
    kanvas.width = kanvas.height = 0; // lepaskan memori di HP
  }
}
