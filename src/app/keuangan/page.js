import { redirect } from "next/navigation";
import { ambilSesi } from "@/lib/akses";
import { ambilKeuangan } from "@/lib/sheets";

const rupiah = (n) => "Rp " + n.toLocaleString("id-ID");
const rasio = (a, b) => (b ? a / b : 0);
const persen = (a, b) =>
  b ? rasio(a, b).toLocaleString("id-ID", { style: "percent", maximumFractionDigits: 2 }) : "-";

function Batang({ a, b }) {
  return (
    <div aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-foreground/10">
      <div className={`h-full ${a > b ? "bg-merah" : "bg-foreground"}`} style={{ width: `${Math.min(rasio(a, b), 1) * 100}%` }} />
    </div>
  );
}

export default async function Keuangan() {
  const { nim, peran, wajibGanti } = await ambilSesi();
  if (!nim) redirect("/login");
  if (wajibGanti) redirect("/ganti-sandi");

  const baris = await ambilKeuangan();
  const budget = baris.reduce((t, b) => t + b.budget, 0);
  const terpakai = baris.reduce((t, b) => t + b.terpakai, 0);

  return (
    <main className="wadah py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="pita" />
          <h1 className="text-3xl font-bold sm:text-4xl">Transparansi keuangan</h1>
        </div>
        {peran === "bph" && (
          <a href={`https://docs.google.com/spreadsheets/d/${process.env.GOOGLE_SHEET_ID}/edit`}
            target="_blank" rel="noopener noreferrer" className="tombol">Edit di Google Sheets</a>
        )}
      </div>

      <section className="mt-6 rounded-2xl bg-foreground p-6 text-white">
        <p className="text-white/70">Sisa anggaran</p>
        <p className="text-4xl font-bold tabular-nums">{rupiah(budget - terpakai)}</p>
        <div className="mt-4 rounded-full bg-white"><Batang a={terpakai} b={budget} /></div>
        <p className="mt-3 text-sm">Terpakai {rupiah(terpakai)} dari {rupiah(budget)} ({persen(terpakai, budget)})</p>
      </section>

      <h2 className="mt-8 text-xl font-bold">Rincian per acara</h2>
      {baris.length === 0 && <p className="panel mt-4 p-6">Belum ada acara yang dicatat.</p>}
      <ul className="mt-4 grid gap-3 md:grid-cols-2">
        {baris.map((b, i) => (
          <li key={i} className="panel p-5">
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-lg font-bold">{b.acara}</h3>
              {b.status && <span className="rounded-full border border-foreground/30 px-3 py-0.5 text-sm">{b.status}</span>}
            </div>
            <div className="mt-4"><Batang a={b.terpakai} b={b.budget} /></div>
            <p className="mt-1 text-sm">{persen(b.terpakai, b.budget)} terpakai</p>
            <dl className="mt-3 grid grid-cols-1 gap-2 tabular-nums sm:grid-cols-3">
              {[["Terpakai", b.terpakai], ["Budget BAK", b.budget], ["Sisa", b.budget - b.terpakai]].map(([label, n]) => (
                <div key={label} className="flex justify-between gap-2 sm:block">
                  <dt className="text-sm text-foreground/60">{label}</dt>
                  <dd className={`font-semibold ${n < 0 ? "text-merah" : ""}`}>{rupiah(n)}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
    </main>
  );
}
