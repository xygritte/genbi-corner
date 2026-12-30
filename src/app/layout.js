import { Jost } from "next/font/google";
import Navbar from "./Navbar";
import "./globals.css";

const jost = Jost({ subsets: ["latin"] });

export const metadata = { title: "BI Corner UNIDA Gontor" };

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body className={jost.className}>
        <Navbar />
        {children}
      </body>
    </html>
  );
}