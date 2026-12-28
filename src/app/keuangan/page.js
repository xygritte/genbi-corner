import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase";
import { ambilKeuangan } from "@/lib/sheets";

const rupiah = (n) => "Rp " + n.toLocaleString("id-ID");

export default async function Keuangan() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/login");

  const baris = await ambilKeuangan();
  const masuk = baris.reduce((t, b) => t + b.masuk, 0);
  const keluar = baris.reduce((t, b) => t + b.keluar, 0);

  return (
    <main className="mx-auto max-w-4xl p-8">
      <h1 className="text-2xl font-bold">Transparansi Keuangan</h1>
      <p className="mt-4">Pemasukan: {rupiah(masuk)}</p>
      <p>Pengeluaran: {rupiah(keluar)}</p>
      <p className="font-bold">Saldo: {rupiah(masuk - keluar)}</p>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full whitespace-nowrap text-left [&_td]:px-3 [&_td]:py-2 [&_th]:px-3 [&_th]:py-2">
          <thead>
            <tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th>Masuk</th><th>Keluar</th></tr>
          </thead>
          <tbody>
            {baris.map((b, i) => (
              <tr key={i} className="border-t">
                <td>{b.tanggal}</td><td>{b.keterangan}</td><td>{b.kategori}</td>
                <td>{rupiah(b.masuk)}</td><td>{rupiah(b.keluar)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}