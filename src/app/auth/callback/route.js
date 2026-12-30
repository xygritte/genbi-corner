import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase";

export async function GET(request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");

  if (code) {
    const db = await createClient();
    const { error } = await db.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL("/keuangan", origin));
  }

  return NextResponse.redirect(new URL("/login?gagal=1", origin));
}
