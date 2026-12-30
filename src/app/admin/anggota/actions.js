"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase";

function isi(form) {
  return {
    nama: form.get("nama"),
    prodi: form.get("prodi") || null,
    angkatan: Number(form.get("angkatan")) || null,
    foto_url: form.get("foto_url") || null,
    kontak: form.get("kontak") || null,
    status: form.get("status"),
  };
}

function selesai(error) {
  if (error) redirect("/admin/anggota?gagal=1");
  revalidatePath("/admin/anggota");
}

export async function tambah(form) {
  const db = await createClient();
  const { error } = await db.from("anggota").insert(isi(form));
  selesai(error);
}

export async function ubah(form) {
  const db = await createClient();
  const { error } = await db.from("anggota").update(isi(form)).eq("id", form.get("id"));
  selesai(error);
}

export async function hapus(form) {
  const db = await createClient();
  const { error } = await db.from("anggota").delete().eq("id", form.get("id"));
  selesai(error);
}

export async function tambahJabatan(form) {
  const db = await createClient();
  const { error } = await db.from("struktur").insert({
    anggota_id: form.get("anggota_id"),
    jabatan: form.get("jabatan"),
    divisi: form.get("divisi") || null,
    periode: form.get("periode"),
    urutan: Number(form.get("urutan")) || 0,
  });
  selesai(error);
}

export async function hapusJabatan(form) {
  const db = await createClient();
  const { error } = await db.from("struktur").delete().eq("id", form.get("id"));
  selesai(error);
}