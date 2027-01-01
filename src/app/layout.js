import { Montserrat, Quicksand } from "next/font/google";
import { Suspense } from "react";
import MemuatNavigasi from "@/components/MemuatNavigasi";
import Navbar from "./Navbar";
import "./globals.css";

const isi = Quicksand({ subsets: ["latin"] });
const judul = Montserrat({ subsets: ["latin"], variable: "--huruf-judul" });

export const metadata = { title: "BI Corner UNIDA Gontor" };
export const viewport = { viewportFit: "cover" };

export default function RootLayout({ children }) {
  return (
    <html lang="id" className={judul.variable}>
      <body className={`${isi.className} flex min-h-dvh flex-col font-medium pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0`}>
        <Suspense><MemuatNavigasi /></Suspense>
        <Navbar />
        <div className="flex-1">{children}</div>
        <footer className="h-3 border-t-8 border-merah bg-foreground" />
      </body>
    </html>
  );
}
