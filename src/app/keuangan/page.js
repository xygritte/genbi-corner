import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase";
import { ambilKeuangan } from "@/lib/sheets";

const rupiah = (n) => "Rp " + n.toLocaleString("id-ID");
const persen = (a, b) =>
  b ? (a / b).toLocaleString("id-ID", { style: "percent", maximumFractionDigits: 2 }) : "-";

export default async function Keuangan() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/login");

  const { data: profil } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", data.claims.sub)
    .single();
  const admin = profil?.role === "admin";

  const baris = await ambilKeuangan();
  const budget = baris.reduce((t, b) => t + b.budget, 0);
  const terpakai = baris.reduce((t, b) => t + b.terpakai, 0);

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-2xl font-bold">Transparansi Keuangan</h1>
      {admin && (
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

      <div className="mt-6">
  <table className="block w-full text-left text-sm lg:table">
    <thead className="hidden lg:table-header-group">
      <tr>
        {["No", "Nama Acara", "Uang Terpakai", "Budget dari BAK", "Persentase Terpakai", "Sisa", "Status"].map((j) => (
          <th key={j} className="px-2 py-3">{j}</th>
        ))}
      </tr>
    </thead>
    <tbody className="block lg:table-row-group">
      {baris.map((b, i) => (
        <tr
          key={i}
          className="mb-4 block overflow-hidden rounded-xl border lg:mb-0 lg:table-row lg:rounded-none lg:border-0 lg:border-t"
        >
          {/* Hat: hanya muncul di tampilan kartu */}
          <td className="block bg-foreground px-4 py-3 text-base font-bold text-white lg:hidden">
            {b.acara}
          </td>

          {[
            ["No", b.no],
            ["Nama Acara", b.acara],
            ["Uang Terpakai", rupiah(b.terpakai)],
            ["Budget dari BAK", rupiah(b.budget)],
            ["Persentase Terpakai", persen(b.terpakai, b.budget)],
            ["Sisa", rupiah(b.budget - b.terpakai)],
            ["Status", b.status],
          ].map(([label, nilai]) => (
            <td
              key={label}
              className={`justify-between gap-4 px-4 py-1.5 lg:table-cell lg:px-2 lg:py-3 ${
                label === "No" || label === "Nama Acara" ? "hidden" : "flex"
              }`}
            >
              <span className="font-semibold lg:hidden">{label}</span>
              <span className="text-right lg:text-left">{nilai}</span>
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  </table>
</div>
    </main>
  );
}