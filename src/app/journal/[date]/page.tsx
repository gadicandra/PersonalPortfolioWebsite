import Link from "next/link";
import { notFound } from "next/navigation";
import { requireOwner } from "@/lib/supabase";
import { formatDate, isValidDate, promptFor, shiftDay, today, type Entry } from "@/lib/journal";
import { EntryForm } from "./EntryForm";

export default async function EntryPage({ params }: PageProps<"/journal/[date]">) {
  const { date } = await params;
  const t = today();
  if (!isValidDate(date) || date > t) notFound();

  const { supabase } = await requireOwner();
  const { data: entry } = await supabase
    .from("journal_entries")
    .select("*")
    .eq("entry_date", date)
    .maybeSingle<Entry>();
  const next = shiftDay(date, 1);

  return (
    <main id="main" className="mx-auto max-w-2xl px-4 py-6 sm:py-10">
      <nav className="flex items-center justify-between text-sm font-bold text-stone-500">
        <Link href={`/journal?m=${date.slice(0, 7)}`} className="rounded-full px-3 py-1.5 hover:bg-white">
          ← Kalender
        </Link>
        <span className="flex gap-1">
          <Link href={`/journal/${shiftDay(date, -1)}`} className="rounded-full px-3 py-1.5 hover:bg-white" aria-label="Hari sebelumnya">
            ‹
          </Link>
          {next <= t && (
            <Link href={`/journal/${next}`} className="rounded-full px-3 py-1.5 hover:bg-white" aria-label="Hari berikutnya">
              ›
            </Link>
          )}
        </span>
      </nav>
      <h1 className="mt-3 mb-5 text-2xl font-extrabold sm:text-3xl">
        {date === t ? "Hari ini" : formatDate(date)}
        {date === t && <span className="block text-base font-semibold text-stone-500">{formatDate(date)}</span>}
      </h1>
      {/* key: remount on navigation so uncontrolled fields pick up the new entry */}
      <EntryForm key={date} date={date} prompt={entry?.prompt ?? promptFor(date)} entry={entry} />
    </main>
  );
}
