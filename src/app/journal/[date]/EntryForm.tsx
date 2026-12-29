"use client";

import { useEffect, useState, useTransition } from "react";
import { ENERGY, FEELINGS, MOODS, type Entry } from "@/lib/journal";
import { saveEntry, type SaveResult } from "../actions";

function Card({ emoji, title, hint, children }: { emoji: string; title: string; hint?: string; children: React.ReactNode }) {
  return (
    <fieldset className="card pop">
      <legend className="sr-only">{title}</legend>
      <p className="text-lg font-extrabold" aria-hidden>
        <span className="mr-1.5">{emoji}</span>
        {title}
      </p>
      {hint && <p className="mt-0.5 text-sm text-stone-500">{hint}</p>}
      <div className="mt-3">{children}</div>
    </fieldset>
  );
}

function Scale({ name, options, value }: { name: string; options: readonly { value: number; emoji: string; label: string }[]; value: number | null }) {
  return (
    <div className="grid grid-cols-5 gap-2">
      {options.map((o) => (
        <label key={o.value} className="cursor-pointer">
          <input type="radio" name={name} value={o.value} defaultChecked={value === o.value} className="peer sr-only" />
          <span className="flex flex-col items-center gap-1 rounded-2xl border-2 border-transparent bg-stone-50 py-2.5 text-xs font-bold text-stone-500 transition peer-checked:scale-105 peer-checked:border-rose-300 peer-checked:bg-rose-50 peer-checked:text-rose-600 peer-focus-visible:ring-4 peer-focus-visible:ring-rose-200 hover:bg-stone-100">
            <span className="text-3xl" aria-hidden>{o.emoji}</span>
            {o.label}
          </span>
        </label>
      ))}
    </div>
  );
}

export function EntryForm({ date, prompt, entry }: { date: string; prompt: string; entry: Entry | null }) {
  const [pending, start] = useTransition();
  const [result, setResult] = useState<SaveResult | null>(null);
  const [dirty, setDirty] = useState(false);

  // Don't lose an unsaved entry to a stray tab close.
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [dirty]);

  // onSubmit + transition instead of <form action>: React resets uncontrolled
  // fields after a form action, which would wipe the text if the save failed.
  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    start(async () => {
      try {
        const r = await saveEntry(fd);
        setResult(r);
        if (r.ok) setDirty(false);
      } catch {
        setResult({ ok: false, msg: "Koneksi bermasalah. Tulisanmu masih di sini — coba lagi ya." });
      }
    });
  }

  const g = entry?.gratitude ?? [];
  return (
    <form
      onSubmit={onSubmit}
      onChange={() => {
        setDirty(true);
        setResult(null);
      }}
      className="space-y-5 pb-28"
    >
      <input type="hidden" name="date" value={date} />
      <input type="hidden" name="prompt" value={prompt} />

      <Card emoji="🌈" title="Gimana perasaanmu?">
        <Scale name="mood" options={MOODS} value={entry?.mood ?? null} />
      </Card>

      <Card emoji="🔋" title="Energimu hari ini?">
        <Scale name="energy" options={ENERGY} value={entry?.energy ?? null} />
      </Card>

      <Card emoji="🏷️" title="Kasih nama perasaannya" hint="Pilih sebanyak yang terasa. Menamai emosi membantu meredakannya.">
        <div className="flex flex-wrap gap-2">
          {FEELINGS.map((f) => (
            <label key={f} className="cursor-pointer">
              <input type="checkbox" name="feelings" value={f} defaultChecked={entry?.feelings.includes(f)} className="peer sr-only" />
              <span className="inline-block rounded-full bg-stone-100 px-3.5 py-1.5 text-sm font-semibold text-stone-600 transition peer-checked:bg-sky-200 peer-checked:text-sky-900 peer-focus-visible:ring-4 peer-focus-visible:ring-sky-200 hover:bg-stone-200">
                {f}
              </span>
            </label>
          ))}
        </div>
      </Card>

      <Card emoji="🌻" title="Tiga hal baik hari ini" hint="Sekecil apa pun: kopi enak, cuaca cerah, chat dari teman.">
        <div className="space-y-2">
          {[0, 1, 2].map((i) => (
            <input key={i} name="gratitude" defaultValue={g[i] ?? ""} maxLength={500} className="field" placeholder={`${i + 1}.`} aria-label={`Hal baik ke-${i + 1}`} />
          ))}
        </div>
      </Card>

      <Card emoji="💭" title="Pertanyaan hari ini" hint={prompt}>
        <textarea name="prompt_answer" defaultValue={entry?.prompt_answer ?? ""} rows={4} className="field" aria-label={prompt} />
      </Card>

      <Card emoji="📝" title="Tulis bebas" hint="Apa pun yang ada di kepala. Tidak perlu rapi, tidak ada yang menilai.">
        <textarea name="body" defaultValue={entry?.body ?? ""} rows={8} className="field" aria-label="Tulis bebas" />
      </Card>

      <Card emoji="🤗" title="Untuk dirimu sendiri" hint="Kalau sahabatmu merasakan hal yang sama, apa yang akan kamu katakan padanya?">
        <textarea name="kindness" defaultValue={entry?.kindness ?? ""} rows={3} className="field" aria-label="Untuk dirimu sendiri" />
      </Card>

      <Card emoji="🌱" title="Satu langkah kecil untuk besok">
        <input name="intention" defaultValue={entry?.intention ?? ""} maxLength={500} className="field" placeholder="mis. jalan kaki 10 menit, tidur sebelum jam 12" aria-label="Satu langkah kecil untuk besok" />
      </Card>

      <div className="fixed inset-x-0 bottom-0 z-10 px-4 pb-4">
        <div className="card mx-auto flex max-w-2xl items-center justify-between gap-3 !p-3 !pl-5">
          <p aria-live="polite" className={`text-sm ${result && !result.ok ? "text-rose-600" : "text-stone-500"}`}>
            {result?.msg ?? (dirty ? "Ada perubahan belum disimpan" : entry ? "Semua tersimpan ✓" : "Isi yang kamu mau saja, semuanya opsional")}
          </p>
          <button
            disabled={pending}
            className="shrink-0 rounded-full bg-rose-400 px-6 py-3 font-bold text-white shadow-lg shadow-rose-200 transition hover:bg-rose-500 active:scale-95 disabled:opacity-60"
          >
            {pending ? "Menyimpan…" : "Simpan ✨"}
          </button>
        </div>
      </div>
    </form>
  );
}
