const ERRORS: Record<string, string> = {
  denied: "Akun ini tidak punya akses ke jurnal ini.",
  failed: "Login gagal. Coba sekali lagi ya.",
};

export default async function LoginPage({ searchParams }: PageProps<"/journal/login">) {
  const { error } = await searchParams;
  const msg = typeof error === "string" ? ERRORS[error] : undefined;
  return (
    <main id="main" className="grid min-h-dvh place-items-center px-4">
      <div className="card pop w-full max-w-sm text-center">
        <div className="text-6xl" aria-hidden>📔</div>
        <h1 className="mt-3 text-2xl font-extrabold">Ruang tenangmu</h1>
        <p className="mt-1 text-stone-500">Tempat aman untuk menulis, tanpa penilaian.</p>
        {msg && (
          <p role="alert" className="mt-4 rounded-2xl bg-rose-50 px-4 py-2 text-sm text-rose-700">
            {msg}
          </p>
        )}
        {/* Plain <a>: this hits a route handler that redirects to Google. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a
          href="/journal/auth/login"
          className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-stone-900 px-5 py-3 font-bold text-white transition hover:bg-stone-700 active:scale-[0.98]"
        >
          <span aria-hidden>🔐</span> Masuk dengan Google
        </a>
      </div>
    </main>
  );
}
