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
        <footer className="h-3 border-t-8 border-merah bg-foreground" />
      </body>
    </html>
  );
}
