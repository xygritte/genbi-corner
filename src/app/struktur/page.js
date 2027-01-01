import { ambilSesi } from "@/lib/akses";
import { ambilStruktur } from "@/lib/sheets";
import { kode } from "@/lib/kode";
import { ambilFoto } from "@/lib/foto";
import { KELOMPOK, URUTAN } from "@/lib/organisasi";
import KartuAnggota from "./KartuAnggota";

const posisi = (j) => (URUTAN.indexOf(j) < 0 ? URUTAN.length : URUTAN.indexOf(j));

// Foto dari Storage disajikan dalam ukuran kecil
const kecil = (url, nim) => url && `/foto-kecil?f=${encodeURIComponent(nim)}.jpg&v=${new URL(url).searchParams.get("v")}`;

export default async function Struktur() {
  const [data, foto, { role }] = await Promise.all([ambilStruktur(), ambilFoto(), ambilSesi()]);

  return (
    <main className="w-full px-3 py-8 sm:px-8 sm:py-12">
      <h1 className="text-4xl font-extrabold sm:text-7xl">Struktur</h1>
      {KELOMPOK.map((kelompok) => {
        const orang = data.filter((a) => a.divisi === kelompok).sort((a, b) => posisi(a.jabatan) - posisi(b.jabatan));
        if (!orang.length) return null;
        return (
          <section key={kelompok} className="mt-10 sm:mt-14">
            <h2 className="judul-blok">{kelompok === "BPH" ? "Badan Pengurus Harian" : kelompok}</h2>
            {/* HP: 3 kolom. Layar lebih besar: kolom bertambah mengikuti lebar */}
            <ul className="mt-4 grid grid-cols-3 gap-2.5 sm:mt-6 sm:grid-cols-[repeat(auto-fill,minmax(270px,1fr))] sm:gap-7">
              {orang.map((a, i) => <KartuAnggota key={i} a={role ? { ...a, href: a.nim ? `/anggota/${kode(a.nim)}` : "" } : { ...a, nim: "", prodi: "", semester: "" }} foto={kecil(foto.get(a.nim), a.nim) || a.foto_url} />)}
            </ul>
          </section>
        );
      })}
    </main>
  );
}
