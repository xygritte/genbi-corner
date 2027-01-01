import { redirect } from "next/navigation";
import { ambilSesi } from "@/lib/akses";

export default async function LayoutAdmin({ children }) {
  if ((await ambilSesi()).role !== "admin") redirect("/");
  return children;
}
