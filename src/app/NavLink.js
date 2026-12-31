"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function NavLink({ href, children }) {
  const aktif = usePathname() === href;
  return (
    <Link href={href} aria-current={aktif ? "page" : undefined}
      className={`flex min-h-16 flex-1 items-center justify-center border-t-4 text-sm font-bold md:min-h-0 md:flex-none md:border-b-4 md:border-t-0 md:py-2 md:text-base ${aktif ? "border-merah text-merah" : "border-transparent"}`}>
      {children}
    </Link>
  );
}
