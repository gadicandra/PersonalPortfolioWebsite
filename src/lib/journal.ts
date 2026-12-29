// Pure helpers for /journal — no Next/Supabase imports so `node --test` can load it.

// ponytail: single fixed timezone (owner lives in WIB). Store a tz per user if that ever changes.
export const TZ = "Asia/Jakarta";

export type Entry = {
  entry_date: string;
  mood: number | null;
  energy: number | null;
  feelings: string[];
  gratitude: string[];
  prompt: string | null;
  prompt_answer: string | null;
  body: string | null;
  kindness: string | null;
  intention: string | null;
  updated_at: string;
};

export const MOODS = [
  { value: 1, emoji: "😣", label: "Berat", color: "bg-rose-200" },
  { value: 2, emoji: "😕", label: "Kurang", color: "bg-orange-200" },
  { value: 3, emoji: "😐", label: "Biasa", color: "bg-amber-100" },
  { value: 4, emoji: "🙂", label: "Baik", color: "bg-lime-200" },
  { value: 5, emoji: "😄", label: "Senang", color: "bg-emerald-200" },
] as const;

export const ENERGY = [
  { value: 1, emoji: "🪫", label: "Habis" },
  { value: 2, emoji: "😴", label: "Lelah" },
  { value: 3, emoji: "🔋", label: "Cukup" },
  { value: 4, emoji: "🌱", label: "Segar" },
  { value: 5, emoji: "⚡", label: "Penuh" },
] as const;

// Naming the feeling is half the work (affect labeling) — keep the list short and plain.
export const FEELINGS = [
  "senang", "tenang", "bersyukur", "semangat", "bangga", "lega",
  "lelah", "cemas", "sedih", "kesal", "kesepian", "kewalahan", "hampa", "bingung",
] as const;

export const PROMPTS = [
  "Apa satu hal kecil yang membuatmu tersenyum hari ini?",
  "Apa yang sedang paling banyak memenuhi pikiranmu? Tulis apa adanya.",
  "Kapan hari ini kamu merasa paling 'jadi diri sendiri'?",
  "Apa yang berhasil kamu lewati minggu ini, sekecil apa pun?",
  "Kalau perasaanmu hari ini punya cuaca, cuacanya seperti apa? Kenapa?",
  "Siapa yang ingin kamu ucapkan terima kasih, dan untuk apa?",
  "Apa yang sebenarnya kamu butuhkan saat ini?",
  "Satu hal yang bisa kamu lepaskan hari ini adalah…",
  "Apa yang sedang kamu pelajari tentang dirimu belakangan ini?",
  "Tempat atau momen apa yang membuatmu merasa aman?",
  "Apa yang akan kamu katakan pada dirimu setahun lalu?",
  "Hal apa yang kamu nantikan, sekecil apa pun?",
  "Apa yang membuatmu lelah hari ini, dan apa yang bisa sedikit meringankannya?",
  "Ceritakan satu momen hari ini dengan detail: apa yang kamu lihat, dengar, rasakan?",
];

export const AFFIRMATIONS = [
  "Pelan-pelan juga tetap jalan. 🐢",
  "Kamu tidak harus baik-baik saja setiap hari.",
  "Istirahat itu bagian dari progres. 🌙",
  "Perasaanmu valid, semuanya.",
  "Hari yang berat bukan berarti hidup yang buruk.",
  "Kamu sudah sejauh ini. Itu bukan hal kecil. 🌻",
  "Satu napas panjang dulu. Sudah? Bagus.",
  "Bersikap lembut pada diri sendiri juga sebuah keahlian.",
  "Tidak apa-apa minta tolong. 🤝",
  "Hari ini cukup dengan versi dirimu hari ini.",
];

/** Today as YYYY-MM-DD in TZ. en-CA formats dates ISO-style. */
export const today = (now = new Date()) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(now);

export function isValidDate(s: unknown): s is string {
  if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

export const isValidMonth = (s: unknown): s is string =>
  typeof s === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(s);

const dayIndex = (date: string) => Math.floor(Date.parse(`${date}T00:00:00Z`) / 864e5);

/** Same prompt all day, a different one tomorrow. */
export const promptFor = (date: string) => PROMPTS[dayIndex(date) % PROMPTS.length];
export const affirmationFor = (date: string) => AFFIRMATIONS[dayIndex(date) % AFFIRMATIONS.length];

export function shiftDay(date: string, delta: number) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + delta);
  return d.toISOString().slice(0, 10);
}

export function shiftMonth(ym: string, delta: number) {
  const [y, m] = ym.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1 + delta, 1)).toISOString().slice(0, 7);
}

/** Calendar cells for a month, Monday-first; null = padding before day 1. */
export function monthGrid(ym: string): (string | null)[] {
  const [y, m] = ym.split("-").map(Number);
  const lead = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return [
    ...Array<null>(lead).fill(null),
    ...Array.from({ length: days }, (_, i) => `${ym}-${String(i + 1).padStart(2, "0")}`),
  ];
}

export const formatDate = (date: string, opts: Intl.DateTimeFormatOptions = { dateStyle: "full" }) =>
  new Intl.DateTimeFormat("id-ID", { ...opts, timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));

export function greeting(now = new Date()) {
  const h = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hourCycle: "h23", timeZone: TZ }).format(now));
  if (h < 11) return "Selamat pagi ☀️";
  if (h < 15) return "Selamat siang 🌤️";
  if (h < 19) return "Selamat sore 🌇";
  return "Selamat malam 🌙";
}

/** Fails closed: unset owner env means nobody gets in. */
export const isOwner = (email: string | null | undefined, owner = process.env.JOURNAL_OWNER_EMAIL) =>
  !!email && !!owner && email.trim().toLowerCase() === owner.trim().toLowerCase();
