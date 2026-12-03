# Panduan Instalasi SiJurnal-Hadir v1.0.0 (SMAN 1 Kamal)

Panduan untuk pemula. Kerjakan berurutan dari laptop. Estimasi 60–75 menit.
Versi interaktif (tombol salin nama & isi tiap berkas) tersedia sebagai halaman Artifact "Panduan Pasang SiJurnal-Hadir".

## Gambaran
- **Backend** = 16 berkas di Google Apps Script (dikirim terpisah, BUKAN di ZIP ini).
- **Frontend** = isi ZIP ini, dipasang di GitHub Pages.
- **Rahasia** (Client ID, token Fonnte, kunci AI, sandi darurat) hanya di *Script Properties*, tidak pernah di kode.

## Tahap A — Backend (Google Apps Script)
1. Buka https://script.google.com → **Proyek baru**. Beri nama `SiJurnal-Hadir`.
2. Klik ⚙ **Setelan proyek** → centang **Tampilkan berkas manifes "appsscript.json" di editor**.
3. Buka `appsscript.json` → ganti seluruh isinya dengan berkas `appsscript.json` yang Anda terima. Simpan (Ctrl+S).
4. Ganti nama `Kode.gs` menjadi `Config.gs`, tempel isi `Config.gs`.
5. Buat berkas baru (+ → Skrip) satu per satu dengan nama dan isi persis seperti berkas yang dikirim, urutan: `Core, Auth, Absensi, Jurnal, Asesmen, Wali, BK, Notif, DocEngine, Dash, Master, AI, Sistem, Setup`.
6. Pilih fungsi **setupAppEnvironment** di menu atas → **Jalankan** → setujui izin (Lanjutan → Buka SiJurnal-Hadir → Izinkan).
7. Buka **Log eksekusi**. Tunggu tulisan `SETUP SiJurnal-Hadir SELESAI`.
   **Catat sandi akses darurat admin** yang tampil (hanya tampil sekali). Lupa? jalankan `resetAksesDarurat`.
8. **Deploy → Deployment baru → Aplikasi web**: Jalankan sebagai *Saya*, akses *Siapa saja*. Salin URL yang berakhiran `/exec`.
9. Tes: buka `URL/exec?ping` → harus muncul `{"success":true`.

## Tahap B — Frontend (GitHub Pages)
1. Ekstrak ZIP. Folder `sijurnal-hadir` berisi `index.html`, `css/`, `js/`, dll.
2. Buka `js/config.js` dengan Notepad, isi `GAS_URL: 'URL-/exec-Anda'`, simpan.
3. Buat akun & repository **Public** di GitHub (jangan centang README/.gitignore/license), misalnya `sijurnal-hadir`.
4. Buka terminal **di dalam folder `sijurnal-hadir`** (folder yang langsung berisi `index.html`). Di Windows: buka folder → klik address bar → ketik `powershell` → Enter. Pastikan `dir` menampilkan `index.html`.
5. Jalankan satu per satu:
   ```
   git init
   git add .
   git commit -m "Upload pertama"
   git branch -M main
   git remote add origin https://github.com/USERNAME/sijurnal-hadir.git
   git push -u origin main
   ```
   Password = *Personal Access Token* (github.com/settings/tokens → classic → centang `repo`). Saat paste token layar tampak kosong; itu normal.
6. Repo → **Settings → Pages** → Source **Deploy from a branch**, Branch `main` `/ (root)` → Save. Centang **Enforce HTTPS**. Situs: `https://USERNAME.github.io/sijurnal-hadir/`.
7. Update di kemudian hari: `git add .` → `git commit -m "..."` → `git push`; tekan Ctrl+Shift+R.

## Tahap C — Login Google (opsional tetapi disarankan)
1. https://console.cloud.google.com → proyek baru → **APIs & Services → OAuth consent screen** (External, isi nama aplikasi).
2. **Credentials → Create credentials → OAuth client ID → Web application**.
3. **Authorized JavaScript origins**: `https://USERNAME.github.io` (tanpa garis miring & tanpa nama repo).
4. Salin **Client ID** (`…apps.googleusercontent.com`).
5. Masuk ke aplikasi (Tahap D) → **Pengaturan → Login Google & Token** → tempel Client ID → Simpan.

## Tahap D — Masuk pertama & setelan awal
1. Buka `https://USERNAME.github.io/sijurnal-hadir/#/darurat` → masukkan sandi darurat (atau Masuk dengan Google bila akun Anda yang menjalankan setup; otomatis ADMIN).
2. Pasang Client ID (Tahap C) dan token WhatsApp Fonnte bila ada.
3. Isi data induk: Tahun Ajaran, Kelas, Mata Pelajaran, Jam Pelajaran (atau **Data Contoh** untuk mencoba).
4. **Impor Data** siswa & guru (email = akun Google login).
5. Atur Penugasan Guru, Jadwal, Kalender Akademik, titik GPS & radius sekolah.
6. Daftarkan Kepala Sekolah (KEPSEK) dan Waka Kurikulum (WAKA) di menu Pengguna.
7. Uji satu akun siswa (Scan QR), guru (jurnal), Waka (verifikasi).

## Fitur opsional
- **WhatsApp (Fonnte)**: Pengaturan → Login Google & Token → isi token Fonnte; atur di menu Pengaturan WA.
- **AI (cari TP & ATP)**: Pengaturan → Penyedia AI → tempel kunci Gemini/Groq/dll (disimpan di Script Properties).

## Masalah umum
| Gejala | Solusi |
|---|---|
| Situs 404 | `git init` dijalankan di folder yang salah. Push ulang dari folder yang berisi `index.html` (`git push -u origin main --force`). |
| Tampil tanpa gaya | Struktur folder `css/` `js/` tidak utuh; ulangi dari ZIP. |
| "Token Google bukan untuk aplikasi ini" | Client ID di Pengaturan tidak sama dengan yang di Google Cloud. |
| "Email … belum terdaftar" | Tambahkan email itu lewat Impor Data / Pengguna. |
| Kode backend diubah tapi tidak berpengaruh | Deploy → Kelola deployment → Edit → Versi baru → Deploy. |
| Kamera/GPS tidak jalan | Wajib https & izinkan di browser. |
| Lupa sandi darurat | Jalankan `resetAksesDarurat` di Apps Script. |
