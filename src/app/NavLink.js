"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function NavLink({ href, children }) {
  const aktif = usePathname() === href;
  return (
    <Link href={href} aria-current={aktif ? "page" : undefined}
      className={`border-b-2 py-2 font-medium ${aktif ? "border-merah" : "border-transparent hover:border-foreground/30"}`}>
      {children}
    </Link>
  );
}
