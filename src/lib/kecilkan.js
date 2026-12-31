// Dipakai di browser: perkecil gambar ke JPEG dengan sisi terpanjang 1200px
export async function kecilkan(file, maks = 1200) {
  const img = await createImageBitmap(file);
  const skala = Math.min(1, maks / Math.max(img.width, img.height));
  const kanvas = Object.assign(document.createElement("canvas"), { width: img.width * skala, height: img.height * skala });
  kanvas.getContext("2d").drawImage(img, 0, 0, kanvas.width, kanvas.height);
  img.close();
  return new Promise((ok, gagal) => kanvas.toBlob((b) => (b ? ok(b) : gagal(new Error("Gambar gagal"))), "image/jpeg", 0.8));
}
