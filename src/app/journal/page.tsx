import Link from "next/link";
import { requireOwner } from "@/lib/supabase";
import {
  MOODS, affirmationFor, formatDate, greeting, isValidMonth, monthGrid, shiftMonth, today,
  type Entry,
} from "@/lib/journal";
import { signOut } from "./actions";

type Row = Pick<Entry, "entry_date" | "mood" | "body" | "prompt_answer" | "gratitude">;
const mood = (v: number | null) => MOODS.find((m) => m.value === v);

export default async function JournalHome({ searchParams }: PageProps<"/journal">) {
  const { supabase } = await requireOwner();
  const t = today();
  const { m } = await searchParams;
  const ym = isValidMonth(m) ? m : t.slice(0, 7);

  const [{ data: month }, { data: todays }] = await Promise.all([
    supabase
      .from("journal_entries")
      .select("entry_date,mood,body,prompt_answer,gratitude")
      .gte("entry_date", `${ym}-01`)
      .lt("entry_date", `${shiftMonth(ym, 1)}-01`)
      .order("entry_date", { ascending: false })
      .returns<Row[]>(),
    supabase.from("journal_entries").select("mood").eq("entry_date", t).maybeSingle<{ mood: number | null }>(),
  ]);
  const byDate = new Map((month ?? []).map((e) => [e.entry_date, e]));

  return (
    <main id="main" className="mx-auto max-w-2xl space-y-5 px-4 py-6 sm:py-10">
      <header className="flex items-center justify-between">
        <span className="text-lg font-extrabold">📔 Jurnal</span>
        <form action={signOut}>
          <button className="rounded-full px-3 py-1.5 text-sm text-stone-500 hover:bg-white">Keluar</button>
        </form>
      </header>

      <section className="card pop">
        <p className="text-stone-500">{formatDate(t)}</p>
        <h1 className="mt-1 text-3xl font-extrabold">
          {greeting()}, Adi
        </h1>
        <p className="mt-2 text-stone-600 italic">{affirmationFor(t)}</p>
        <Link
          href={`/journal/${t}`}
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-rose-400 px-5 py-3 font-bold text-white shadow-lg shadow-rose-200 transition hover:bg-rose-500 active:scale-[0.98]"
        >
          {todays ? (
            <>
              <span aria-hidden>{mood(todays.mood)?.emoji ?? "✏️"}</span> Lanjutkan jurnal hari ini
            </>
          ) : (
            <>
              <span aria-hidden>✍️</span> Tulis jurnal hari ini
            </>
          )}
        </Link>
      </section>

      <section className="card" aria-labelledby="cal">
        <div className="flex items-center justify-between">
          <Link href={`/journal?m=${shiftMonth(ym, -1)}`} className="rounded-full px-3 py-1 text-xl hover:bg-rose-50" aria-label="Bulan sebelumnya">
            ‹
          </Link>
          <h2 id="cal" className="text-lg font-bold capitalize">
            {formatDate(`${ym}-01`, { month: "long", year: "numeric" })}
          </h2>
          <Link href={`/journal?m=${shiftMonth(ym, 1)}`} className="rounded-full px-3 py-1 text-xl hover:bg-rose-50" aria-label="Bulan berikutnya">
            ›
          </Link>
        </div>

        <div className="mt-3 grid grid-cols-7 gap-1.5 text-center text-xs font-bold text-stone-400">
          {["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"].map((d) => (
            <div key={d}>{d}</div>
          ))}
          {monthGrid(ym).map((d, i) => {
            if (!d) return <div key={i} />;
            const e = byDate.get(d);
            const md = mood(e?.mood ?? null);
            const cls = `grid aspect-square place-items-center rounded-2xl text-sm ${
              d === t ? "ring-2 ring-rose-300" : ""
            }`;
            if (d > t) return <div key={d} className={`${cls} text-stone-300`}>{+d.slice(8)}</div>;
            return (
              <Link
                key={d}
                href={`/journal/${d}`}
                aria-label={`${formatDate(d)}${md ? `, ${md.label}` : e ? ", ada catatan" : ""}`}
                className={`${cls} transition hover:scale-110 ${
                  e ? `${md?.color ?? "bg-sky-100"} text-stone-800` : "text-stone-600 hover:bg-stone-100"
                }`}
              >
                {e ? <span className="text-lg" aria-hidden>{md?.emoji ?? "📝"}</span> : +d.slice(8)}
              </Link>
            );
          })}
        </div>
        <p className="mt-4 text-center text-sm text-stone-500">
          {byDate.size ? `✨ ${byDate.size} hari menulis bulan ini` : "Belum ada catatan bulan ini — mulai kapan pun kamu siap."}
        </p>
      </section>

      {!!month?.length && (
        <section className="space-y-2" aria-label="Catatan bulan ini">
          {month.map((e) => (
            <Link
              key={e.entry_date}
              href={`/journal/${e.entry_date}`}
              className="card flex items-start gap-3 !p-4 transition hover:-translate-y-0.5"
            >
              <span className="text-2xl" aria-hidden>{mood(e.mood)?.emoji ?? "📝"}</span>
              <span className="min-w-0">
                <span className="block text-sm font-bold text-stone-500">
                  {formatDate(e.entry_date, { weekday: "long", day: "numeric", month: "short" })}
                </span>
                <span className="line-clamp-2 text-stone-700">
                  {e.body || e.prompt_answer || e.gratitude[0] || "—"}
                </span>
              </span>
            </Link>
          ))}
        </section>
      )}

      <footer className="pb-4 pt-2 text-center text-xs leading-relaxed text-stone-500">
        Kalau semuanya terasa terlalu berat, kamu tidak harus menanggungnya sendiri. 💛
        <br />
        Layanan konseling Kemenkes: telepon <strong>119 ext. 8</strong>
      </footer>
    </main>
  );
}
