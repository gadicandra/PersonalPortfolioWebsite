"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient, requireOwner } from "@/lib/supabase";
import { FEELINGS, isValidDate, today } from "@/lib/journal";

const text = (max: number) =>
  z.string().trim().max(max).nullable().transform((s) => s || null);
const scale = z.coerce.number().int().min(1).max(5).nullable();

const schema = z.object({
  entry_date: z.string().refine((d) => isValidDate(d) && d <= today(), "Tanggal tidak valid"),
  mood: scale,
  energy: scale,
  feelings: z.array(z.enum(FEELINGS)).max(FEELINGS.length),
  gratitude: z.array(z.string().trim().max(500)).max(3).transform((a) => a.filter(Boolean)),
  prompt: text(300),
  prompt_answer: text(20000),
  body: text(50000),
  kindness: text(20000),
  intention: text(500),
});

export type SaveResult = { ok: boolean; msg: string };

export async function saveEntry(fd: FormData): Promise<SaveResult> {
  const { supabase, user } = await requireOwner();
  const str = (k: string) => (fd.get(k) as string | null) || null;
  const parsed = schema.safeParse({
    entry_date: fd.get("date"),
    mood: str("mood"),
    energy: str("energy"),
    feelings: fd.getAll("feelings"),
    gratitude: fd.getAll("gratitude"),
    prompt: str("prompt"),
    prompt_answer: str("prompt_answer"),
    body: str("body"),
    kindness: str("kindness"),
    intention: str("intention"),
  });
  if (!parsed.success) return { ok: false, msg: parsed.error.issues[0]?.message ?? "Isian tidak valid" };

  const { error } = await supabase
    .from("journal_entries")
    .upsert({ ...parsed.data, user_id: user.id }, { onConflict: "user_id,entry_date" });
  if (error) {
    console.error("journal save", error);
    return { ok: false, msg: "Gagal menyimpan. Tulisanmu masih di sini — coba lagi ya." };
  }
  revalidatePath("/journal");
  return { ok: true, msg: "Tersimpan 💛 Terima kasih sudah meluangkan waktu untuk dirimu." };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/journal/login");
}
