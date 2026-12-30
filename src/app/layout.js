import { Jost } from "next/font/google";
import Navbar from "./Navbar";
import "./globals.css";

const jost = Jost({ subsets: ["latin"] });
export const metadata = { title: "BI Corner UNIDA Gontor" };

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body className={`${jost.className} flex min-h-screen flex-col`}>
        <Navbar />
        <div className="flex-1">{children}</div>
        <footer className="border-t border-foreground/10 bg-white">
          <p className="wadah py-6 text-sm">BI Corner, Universitas Darussalam Gontor</p>
        </footer>
      </body>
    </html>
  );
}
