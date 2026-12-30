import { redirect } from "next/navigation";
import { ambilSesi } from "@/lib/akses";
import { ambilKeuangan } from "@/lib/sheets";

const rupiah = (n) => "Rp " + n.toLocaleString("id-ID");
const persen = (a, b) =>
  b ? (a / b).toLocaleString("id-ID", { style: "percent", maximumFractionDigits: 2 }) : "-";
const JUDUL = ["No", "Nama Acara", "Uang Terpakai", "Budget dari BAK", "Persentase Terpakai", "Sisa", "Status"];

export default async function Keuangan() {
  const { email, role } = await ambilSesi();
  if (!email) redirect("/login");
  if (!role) redirect("/login?ditolak=1");

  const baris = await ambilKeuangan();
  const budget = baris.reduce((total, item) => total + item.budget, 0);
  const terpakai = baris.reduce((total, item) => total + item.terpakai, 0);

  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-2xl font-bold">Transparansi Keuangan</h1>
      {role === "admin" && (
        <a
          href={`https://docs.google.com/spreadsheets/d/${process.env.GOOGLE_SHEET_ID}/edit`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-block rounded bg-foreground px-4 py-2 text-white"
        >
          Edit di Google Sheets
        </a>
      )}
      <p className="mt-4">Budget dari BAK: {rupiah(budget)}</p>
      <p>Uang terpakai: {rupiah(terpakai)}</p>
      <p className="font-bold">Sisa: {rupiah(budget - terpakai)}</p>

      <table className="mt-6 block w-full text-left text-sm lg:table">
        <thead className="hidden lg:table-header-group">
          <tr>{JUDUL.map((judul) => <th key={judul} className="px-2 py-3">{judul}</th>)}</tr>
        </thead>
        <tbody className="block lg:table-row-group">
          {baris.map((item, i) => {
            const nilai = [
              item.no, item.acara, rupiah(item.terpakai), rupiah(item.budget),
              persen(item.terpakai, item.budget), rupiah(item.budget - item.terpakai), item.status,
            ];

            return (
              <tr key={i} className="mb-4 block overflow-hidden rounded-xl border lg:mb-0 lg:table-row lg:rounded-none lg:border-0 lg:border-t">
                <td className="block bg-foreground px-4 py-3 text-base font-bold text-white lg:hidden">{item.acara}</td>
                {JUDUL.map((judul, n) => (
                  <td key={judul} className={`justify-between gap-4 px-4 py-1.5 lg:table-cell lg:px-2 lg:py-3 ${n < 2 ? "hidden" : "flex"}`}>
                    <span className="font-semibold lg:hidden">{judul}</span>
                    <span className="text-right lg:text-left">{nilai[n]}</span>
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </main>
  );
}
