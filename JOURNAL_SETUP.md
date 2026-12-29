# Setup /journal — dari nol sampai live

Urutan penting: **Supabase → Google → Supabase lagi → lokal → Vercel → kunci akses**.
Total ±30 menit. Siapkan satu tab untuk catatan (Project URL, key, Client ID/Secret).

---

## 1. Buat project Supabase

1. Buka <https://supabase.com/dashboard> → **New project**.
2. Isi:
   - **Name**: `journal` (bebas)
   - **Database password**: generate, simpan di password manager (jarang dipakai, tapi jangan hilang).
   - **Region**: **Southeast Asia (Singapore)** — paling dekat dengan Indonesia.
3. Tunggu ±2 menit sampai status project *healthy*.

### Ambil 2 nilai ini
- **Project URL** → klik tombol **Connect** di atas dashboard (atau *Project Settings → Data API*). Bentuknya `https://abcdefgh.supabase.co`.
- **Publishable key** → *Project Settings → API Keys* → bagian **Publishable key**, bentuknya `sb_publishable_...`.

> Jangan pakai **secret key** / `service_role`. App ini sengaja hanya memakai publishable key; keamanan data dijaga RLS.

## 2. Buat tabel

1. Dashboard → **SQL Editor** → **New query**.
2. Copy seluruh isi `supabase/journal.sql` dari repo ini → **Run**.
3. Cek: *Table Editor* → ada tabel `journal_entries` dengan label **RLS enabled**.

Kalau muncul error `extension "moddatetime" ...`, aktifkan dulu di *Database → Extensions* → cari `moddatetime` → enable, lalu run ulang.

## 3. Salin Callback URL Supabase

Dashboard → **Authentication → Sign In / Providers → Google**. Jangan diisi dulu — cukup copy **Callback URL (for OAuth)**:

```
https://abcdefgh.supabase.co/auth/v1/callback
```

Biarkan tab ini terbuka, nanti kembali ke sini.

## 4. Buat OAuth client di Google Cloud

1. Buka <https://console.cloud.google.com/> → pilih/buat project baru (mis. `journal`).
2. Buka **Google Auth Platform**: <https://console.cloud.google.com/auth/overview> → **Get started**.
   - **App name**: `Jurnal` · **User support email**: email kamu.
   - **Audience**: **External**.
   - **Contact info**: email kamu → setuju → **Create**.
3. **Audience** (<https://console.cloud.google.com/auth/audience>):
   - Biarkan status **Testing** (jangan *Publish app*).
   - **Test users → Add users** → masukkan **email Google kamu sendiri**.
   - Ini lapisan kunci tambahan: selama mode Testing, *hanya* test user yang bisa melewati layar login Google.
4. **Data Access** (<https://console.cloud.google.com/auth/scopes>) → **Add or remove scopes** → centang `openid`, `.../auth/userinfo.email`, `.../auth/userinfo.profile` → Update → Save.
5. **Clients** (<https://console.cloud.google.com/auth/clients>) → **Create client**:
   - **Application type**: Web application · **Name**: `journal-web`
   - **Authorized JavaScript origins**:
     - `https://gadicandra.me`
     - `http://localhost:3000`
   - **Authorized redirect URIs**: **hanya** Callback URL Supabase dari langkah 3
     (`https://abcdefgh.supabase.co/auth/v1/callback`). Bukan URL gadicandra.me.
   - **Create** → copy **Client ID** dan **Client secret**.

> Kenapa redirect-nya ke Supabase, bukan ke situsmu? Alurnya: situs → Google → **Supabase** (verifikasi) → `gadicandra.me/journal/auth/callback` (tukar code jadi session).

## 5. Aktifkan Google di Supabase

1. Kembali ke tab *Authentication → Sign In / Providers → Google*.
2. Toggle **Enable Sign in with Google**.
3. Paste **Client ID** dan **Client Secret** → **Save**.

## 6. Atur URL redirect yang diizinkan

Dashboard → **Authentication → URL Configuration**:

- **Site URL**: `https://gadicandra.me`
- **Redirect URLs** → *Add URL* (satu per satu):
  - `https://gadicandra.me/journal/auth/callback`
  - `http://localhost:3000/journal/auth/callback`
  - *(opsional, untuk preview deploy Vercel)* `https://*-<nama-tim-vercel>.vercel.app/journal/auth/callback`

Kalau URL tidak ada di daftar ini, Supabase akan melempar kembali ke Site URL dan login terasa "muter-muter".

## 7. Jalankan di lokal

Tambahkan ke `.env.local` (sudah di-gitignore):

```bash
SUPABASE_URL=https://abcdefgh.supabase.co
SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxx
JOURNAL_OWNER_EMAIL=emailkamu@gmail.com
```

Lalu:

```bash
pnpm install
pnpm dev
```

Buka <http://localhost:3000/journal> → diarahkan ke login → **Masuk dengan Google** → pilih akunmu → masuk ke halaman jurnal.
Coba tulis satu entri dan klik **Simpan ✨**, lalu cek di Supabase *Table Editor → journal_entries*: harus ada 1 baris.

**Tes penolakan** (penting): login pakai akun Google lain. Harus muncul *"Akun ini tidak punya akses"*
(atau Google sendiri menolak karena bukan test user — dua-duanya benar).

## 8. Deploy ke Vercel

1. Vercel → project situsmu → **Settings → Environment Variables**. Tambahkan 3 variabel yang sama
   (`SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `JOURNAL_OWNER_EMAIL`), centang **Production** dan **Preview**.
2. *(disarankan)* **Settings → Functions → Function Region** → **Singapore (sin1)**, supaya server Vercel dekat dengan database Supabase (tiap buka halaman = 1–2 query; beda benua terasa lambat).
3. Commit & push branch, buat PR, merge ke `main`:
   ```bash
   git add -A ':!.claude'
   git commit -m "feat: private /journal with Supabase + Google login"
   git push -u origin feat/journal
   ```
   Lalu buka PR di GitHub dan merge. Env var baru hanya terbaca oleh deploy **setelah** variabel ditambahkan — kalau sudah terlanjur deploy, klik **Redeploy**.
4. Tes di <https://gadicandra.me/journal> seperti langkah 7.

## 9. Kunci akses (setelah login pertama berhasil di production)

1. Supabase → **Authentication → Sign In / Providers** → bagian atas **User Signups** → matikan **Allow new users to sign up** → Save.
   Akunmu sudah terdaftar, jadi tetap bisa login; akun baru siapa pun tidak bisa dibuat lagi.
2. Supabase → **Authentication → Users**: pastikan hanya ada 1 user (kamu). Hapus user lain kalau ada (mis. dari tes penolakan).

Setelah ini ada 4 lapis kunci: Google test user → signup Supabase mati → cek `JOURNAL_OWNER_EMAIL` di server → RLS di database.

## 10. Cek tidak terindeks

```bash
curl -sI https://gadicandra.me/journal | grep -i x-robots
# X-Robots-Tag: noindex, nofollow, noarchive
```

Jangan tambahkan `/journal` ke `robots.txt` — kalau diblokir di sana, Google tidak bisa membaca `noindex` dan URL-nya justru bisa muncul di hasil pencarian tanpa deskripsi.

---

## Perawatan

- **Project Supabase free di-pause setelah 7 hari tanpa aktivitas.** Kalau rutin menulis, tidak masalah. Kalau ter-pause: dashboard → **Restore project** (data aman).
- **Backup manual**: *Table Editor → journal_entries → Export → CSV*, sesekali (mis. tiap bulan). Free plan tidak punya backup point-in-time.
- **Ganti email pemilik**: ubah `JOURNAL_OWNER_EMAIL` di Vercel + tambahkan email baru sebagai test user Google; nyalakan signup sebentar untuk login pertama, lalu matikan lagi. Catatan lama terikat ke user lama (RLS per `user_id`).

## Troubleshooting

| Gejala | Penyebab & solusi |
|---|---|
| Google: `Error 400: redirect_uri_mismatch` | Authorized redirect URI di Google bukan Callback URL Supabase persis (cek `https`, tanpa slash di akhir). |
| Google: `Access blocked: ... has not completed the Google verification process` | Email belum ditambahkan sebagai **Test user** (langkah 4.3). |
| Setelah login malah balik ke `gadicandra.me/` (bukan /journal) | `/journal/auth/callback` belum ada di **Redirect URLs** Supabase (langkah 6). |
| Balik ke login dengan *"Login gagal"* | Code exchange gagal — biasanya buka login di satu domain lalu callback di domain lain (mis. `www.` vs tanpa `www`). Pakai satu domain konsisten. |
| *"Akun ini tidak punya akses"* padahal akun sendiri | `JOURNAL_OWNER_EMAIL` salah ketik / belum di-set di Vercel / belum redeploy. |
| Simpan gagal, muncul *"Gagal menyimpan"* | Tabel belum dibuat (langkah 2) atau RLS policy tidak ada. Lihat log di Vercel → *Logs* → cari `journal save`. |
| *"Signups not allowed for this instance"* | Signup sudah dimatikan sebelum akunmu pernah login. Nyalakan lagi, login sekali, matikan. |
