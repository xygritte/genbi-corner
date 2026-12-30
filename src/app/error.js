"use client";

export default function Error({ reset }) {
  return (
    <main className="wadah py-16">
      <div className="panel p-6" role="alert">
        <h1 className="text-xl font-bold">Halaman belum bisa dimuat</h1>
        <p className="mt-2">Periksa koneksi Anda, lalu coba lagi.</p>
        <button onClick={() => reset()} className="tombol mt-4">Coba lagi</button>
      </div>
    </main>
  );
}
