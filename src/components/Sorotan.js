import Image from "next/image";
import Link from "next/link";
import PopGambar from "@/components/PopGambar";

function Sampul({ src, kelas = "" }) {
  return <div className={`relative aspect-video bg-biru ${kelas}`}>{src && <Image src={src} alt="" fill unoptimized className="object-cover" />}</div>;
}

// Dokumentasi dibuka sebagai pop-up, lainnya pindah halaman
function Buka({ item, className, children }) {
  return item.pop
    ? <PopGambar {...item.pop} info={item.info} className={className}>{children}</PopGambar>
    : <Link href={item.href} className={className}>{children}</Link>;
}

// Item terbaru jadi sorotan, sisanya kartu
export default function Sorotan({ daftar }) {
  const [utama, ...lain] = daftar;
  if (!utama) return null;
  return (
    <>
      <Buka item={utama} className="panel mt-6 grid bg-foreground text-white md:grid-cols-[3fr_2fr]">
        <Sampul src={utama.gambar} kelas="md:aspect-auto md:h-full md:min-h-[24rem]" />
        <div className="relative flex min-w-0 flex-col justify-end border-t-8 border-merah p-5 md:border-l-8 md:border-t-0 md:p-8 md:pt-20">
          <span className="pita absolute right-5 top-0 h-14 w-6" />
          <p>{utama.info}</p>
          <h3 className="mt-2 break-words line-clamp-4 text-2xl font-extrabold md:text-3xl">{utama.judul}</h3>
          <p className="mt-3 line-clamp-3">{utama.ringkasan}</p>
        </div>
      </Buka>
      <ul className="mt-8 grid gap-6 sm:grid-cols-[repeat(auto-fill,minmax(280px,1fr))]">
        {lain.map((k) => (
          <li key={k.href} className="panel">
            <Buka item={k} className="block h-full">
              <Sampul src={k.gambar} />
              <div className="border-t-4 border-merah p-4">
                <p className="text-sm">{k.info}</p>
                <h3 className="mt-1 break-words text-lg font-extrabold leading-tight">{k.judul}</h3>
              </div>
            </Buka>
          </li>
        ))}
      </ul>
    </>
  );
}
