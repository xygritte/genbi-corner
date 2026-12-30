import Image from "next/image";
import { ambilStruktur } from "@/lib/sheets";
import { KELOMPOK, URUTAN } from "@/lib/organisasi";

export default async function Struktur() {
  let data = [];
  try {
    data = await ambilStruktur();
  } catch (error) {
    console.error("[STRUKTUR] Gagal memuat data Google Sheets:", error);
    const tabBelumAda =
      error instanceof Error && error.message.includes("Tab Struktur tidak ditemukan");

    return (
      <main className="mx-auto max-w-5xl px-4 py-8">
        <h1 className="text-2xl font-bold">Struktur BI Corner</h1>
        <section className="mt-6 rounded-xl border p-6" role="status">
          <h2 className="font-semibold">
            {tabBelumAda ? "Tab Struktur belum tersedia" : "Data struktur belum dapat dimuat"}
          </h2>
          {tabBelumAda ? (
            <>
              <p className="mt-2 text-sm text-gray-600">
                Spreadsheet yang terhubung belum memiliki tab bernama Struktur.
                Buat tab baru dengan nama persis <strong>Struktur</strong>, lalu
                masukkan header berikut pada baris pertama:
              </p>
              <p className="mt-3 rounded bg-gray-100 p-3 text-sm text-gray-800">
                NAMA LENGKAP | NIM | PRODI | SEMESTER | KAMPUS | DIVISI | NO WHATSAPP | LINK INSTAGRAM | JABATAN | FOTO
              </p>
              <p className="mt-3 text-sm text-gray-600">
                Setelah tab dan data pengurus ditambahkan, muat ulang halaman ini.
                Halaman publik hanya menampilkan nama, divisi, jabatan, dan foto.
              </p>
            </>
          ) : (
            <p className="mt-2 text-sm text-gray-600">
              Terjadi kendala saat mengambil data pengurus. Silakan coba kembali beberapa saat lagi.
            </p>
          )}
          <a href="/struktur" className="mt-4 inline-block rounded border px-4 py-2">
            Muat ulang
          </a>
        </section>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-2xl font-bold">Struktur BI Corner</h1>

      {KELOMPOK.map((divisi) => {
        const orang = data
          .filter((anggota) => anggota.divisi === divisi)
          .sort((a, b) => {
            const urutanA = URUTAN.indexOf(a.jabatan);
            const urutanB = URUTAN.indexOf(b.jabatan);
            return (urutanA < 0 ? URUTAN.length : urutanA) -
              (urutanB < 0 ? URUTAN.length : urutanB);
          });

        if (orang.length === 0) return null;

        return (
          <section key={divisi} className="mt-10">
            <h2 className="text-center text-xl font-bold">{divisi}</h2>
            <div className="mt-4 flex flex-wrap justify-center gap-4">
              {orang.map((anggota, i) => (
                <div key={`${anggota.nama}-${i}`} className="w-44 overflow-hidden rounded-xl border text-center">
                  <p className="bg-foreground p-2 font-bold text-white">{anggota.jabatan}</p>
                  <div className="p-4">
                    {anggota.foto_url && (
                      <Image
                        src={anggota.foto_url}
                        alt={anggota.nama}
                        width={96}
                        height={96}
                        unoptimized
                        className="mx-auto mb-3 h-24 w-24 rounded-full object-cover"
                      />
                    )}
                    <p className="font-semibold">{anggota.nama}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </main>
  );
}
