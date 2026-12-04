# POLA-Arkav

**Demo publik:** https://munk23zzz.github.io/POLA-Arkav/ — data sintetis, tanpa backend, bukan layanan produksi. Deploy otomatis dari `main` melalui GitHub Actions (`.github/workflows/pages.yml`).

Frontend POLA (Public Oversight & Complaint Intelligence Platform) — versi demo lokal. Bahasa antarmuka Indonesia, data sintetis.

---

# POLA V4 — versi demo terbaru

Acuan utama kini proposal Hackvidia 11 V4. Baca [PRD V4](docs/PRD-FRONTEND-V4.md), [matriks fitur](docs/FEATURE-MATRIX-V4.md), [design system](docs/DESIGN-SYSTEM.md), dan [hasil QA V4](docs/QA-V4.md). Screenshot/laporan lama di bawah belum menggambarkan V4.

Tambahan: personalisasi, penugasan dengan scope peran/tenant, follow-up, audit, katalog SOP, akun/config, intelijen dan review temuan sintetis. Ada 12 fixture; daftar mengikuti scope aktif. Gunakan navigasi dalam tab yang sama agar state user/admin terhubung.

Preview mandiri tersedia di paket sebagai `POLA-PREVIEW-V4.html`; bangun ulang dengan `npm run preview:standalone`. Runtime browser V4 belum terverifikasi karena lingkungan menolak server/Chromium. Build, 12 unit tests dan format check lulus.

---

# Buka dan edit POLA di IDE

**Buka `POLA.code-workspace` di VS Code/Cursor**, atau pilih folder proyek ini di IDE lain. Seluruh source, font, PRD, proposal sumber, skill desain, test, dan konfigurasi ada di folder ini.

```bash
npm ci
npx playwright install chromium
npm run dev
```

- User: [http://localhost:5187/user](http://localhost:5187/user)
- Admin: [http://localhost:5187/admin](http://localhost:5187/admin)
- Build: `npm run build`; unit test: `npm test`; browser test: `npm run test:e2e`.
- Format: `npm run format`; periksa format: `npm run format:check`.
- VS Code: Terminal → Run Task → POLA: Preview / Build / Unit tests / Browser tests. Debugger user/admin tersedia setelah server preview dijalankan.
- Skill lokal, lisensi dan commit: [SKILLS.md](docs/SKILLS.md). Audit fitur dan motion: [UI-UX-AUDIT.md](docs/UI-UX-AUDIT.md).

Gunakan Node 22.12 atau lebih baru pada jalur 22 LTS (`nvm use`). Tidak perlu API key atau berkas `.env`. Jangan memasukkan data korban nyata. ZIP tidak menyertakan `node_modules`; jalankan `npm ci` setelah mengekstraknya. State demo tidak disimpan lintas refresh/tab.

---

# POLA — Portal Pelapor Desktop

Frontend demo pelaporan perlindungan perempuan dan anak. **Menggantikan konsep manajemen proyek sebelumnya.**

## Jalankan

Node.js 22.12+ (jalur 22 LTS) dan npm:

```bash
npm ci
npm run dev
```

Portal pelapor: http://localhost:5187/user. Admin: http://localhost:5187/admin. Jika port sudah dipakai instance project ini, buka instance tersebut atau pilih port lain.

## Alur yang bisa dicoba

1. Klik Coba cerita demo (SYN-001), atau tulis cerita fiktif → Mulai bercerita.
2. Jawab pertanyaan AI simulasi satu per satu, atau langsung Tinjau aduan.
3. Ubah ringkasan bila diperlukan. Nama dan hubungan pelapor opsional pada demo.
4. Berikan persetujuan pengiriman. Penyertaan percakapan merupakan pilihan terpisah dan opsional.
5. Kirim aduan demo; simpan nomor referensi dan kode.
6. Lihat status → Kunci riwayat → buka kembali dengan nomor dan kode pada sesi halaman yang sama.
7. Status awal Diterima. Review, permintaan kelengkapan, dan perubahan status dilakukan hanya di workspace admin.
8. Lengkapi informasi → tinjau → kirim; tambahan tercatat terpisah, informasi awal tetap utuh, dan menunggu review.

Jalur alternatif: Isi formulir aduan → tiga langkah → tinjauan → pengiriman tanpa transkrip.

## Aduan fiktif bawaan untuk tracking

Pada Riwayat, buka **Coba dengan aduan fiktif** lalu **Isi kredensial demo**.

- Nomor: `POLA-DEMO-2026`
- Kode: `CERITA-DEMO-2026`

Aduan bawaan memiliki status **Perlu dilengkapi**. Kredensial ini sengaja dipublikasikan untuk data sintetis saja.

## Simulasi error

- Di chat: Kontrol demo → Simulasikan respons gagal.
- Di tinjauan: Kontrol demo → Simulasikan timeout pengiriman.
- Unggah: tipe foto tidak didukung, ukuran >10 MB, atau lebih dari 5 foto ditolak.
- Verifikasi: kode salah menghasilkan pesan generik; setelah lima kegagalan ada jeda demo 30 detik.

## Batas penting

- Bukan layanan resmi atau darurat. Jangan gunakan data korban nyata.
- AI, verifikasi, dan tindak lanjut adalah simulasi frontend; tidak ada backend atau petugas nyata.
- Tidak ada request ke provider AI, upload server, email, atau notifikasi eksternal.
- Chat dan aduan baru hanya disimpan dalam memori halaman. **Reload, menutup tab, atau Keluar Cepat menghapus aduan demo yang baru dibuat.** Fixture bawaan kembali tersedia setelah reload.
- Kunci riwayat menyembunyikan konten tanpa reload sehingga aduan baru masih bisa dibuka pada sesi yang sama.
- Keluar Cepat membuka halaman netral dengan navigasi dokumen, bukan sekadar overlay; riwayat browser/perangkat tidak dihapus.
- Sesi terverifikasi berakhir setelah 15 menit tanpa aktivitas pada demo.
- Foto hanya preview lokal; metadata belum dihapus otomatis.
- Produksi memerlukan backend, otorisasi, kredensial/hash, storage privat, retensi, evaluasi AI, SOP dan pengelola resmi.

## Pemeriksaan

```bash
npm run build
npm test
npx playwright install chromium
npm run test:e2e
```

Untuk executable Chromium khusus: set `PLAYWRIGHT_CHROMIUM_EXECUTABLE`. Build sudah mencakup TypeScript strict. Tidak ada lint terpisah.

## Struktur

- src/main.tsx — shell, routing, sesi, akses, state aduan.
- src/pages.tsx — halaman portal.
- src/ui.tsx — form fields, lampiran, modal, komponen bersama.
- src/domain.ts — validasi, fixture, pendaftaran, dan kelengkapan.
- src/styles.css — sistem visual dan reflow.
- tests/pola.spec.ts — skenario browser dan axe.

## Dokumen

- [PRD portal pelapor](docs/PRD-POLA.md)
- [Desain](docs/DESIGN-POLA.md)
- [QA](docs/QA-POLA.md)
- [Preview beranda](docs/portal-beranda.png)

Source menggunakan React, TypeScript, React Router, Vite, dan Lucide. Font Inter disertai lisensi pada public/fonts.


## Dashboard petugas demo

Buka [workspace petugas](http://localhost:5187/admin), lalu **Masuk sebagai petugas demo**. Peran Nadia Anindita dan seluruh kasus merupakan simulasi. Tidak ada autentikasi produksi atau petugas nyata.

1. Cari/filter antrean atau pilih kasus `POLA-DEMO-2026-B` yang berstatus Diterima.
2. Isi Catatan internal review → Simpan review. Catatan internal tidak masuk timeline pelapor.
3. Pilih Minta kelengkapan → isi 1–3 pertanyaan spesifik dan alasan internal → Kirim permintaan.
4. Permintaan kelengkapan dicatat pada timeline publik. Pada portal user, pelapor dapat menjawab permintaan setelah verifikasi aduannya.
5. Baca jawaban di tab Pelengkapan. Narasi awal tidak ditimpa.
6. Catat review, kemudian Perbarui status → Dalam tindak lanjut dan tulis pesan publik.
7. Untuk penutupan, pilih Ditutup, tulis alasan publik dan konfirmasi. Kasus tertutup tidak menerima tindakan baru pada demo.
8. Tab Riwayat memisahkan jejak internal dan timeline publik. Tab Bukti menampilkan lampiran lokal bila ada; tidak mengklaim verifikasi bukti otomatis.

Gunakan navigasi di dalam aplikasi pada tab yang sama. Reload atau tab baru memulai ulang dataset, karena state tidak dipersistenkan. Menu admin tidak ditampilkan pada portal user. Buka URL admin secara terpisah. Seluruh aduan dalam demo dianggap ditugaskan ke Nadia; assignment, tenant isolation, backend RBAC dan agen AI tidak disimulasikan sebagai kontrol keamanan.


## Pemisahan URL dan tampilan

- `/user` — portal pelapor, header publik, chat, formulir dan pelacakan.
- `/admin` — pintu masuk demo dan dashboard dengan header Admin, sidebar serta sesi petugas sendiri.
- `/admin/aduan/:reference` — detail dan tindakan petugas.
- `/` diarahkan ke `/user`; URL lama `/petugas/*` diarahkan ke `/admin/*`.
- Tidak ada menu admin, shortcut berpindah peran, atau kontrol perubahan status di portal user. Admin tidak memakai menu Cara melapor, Bantuan, Riwayat pelapor maupun Keluar Cepat.

State tetap hanya di memori aplikasi. Membuka URL dengan reload/tab baru menghasilkan dataset demo awal yang independen; sinkronisasi lintas tab belum tersedia. Tes integrasi memakai navigasi SPA dalam satu sesi untuk memverifikasi model data bersama, tanpa menambahkan shortcut admin di tampilan user. Pemisahan shell/URL bukan pengganti autentikasi atau RBAC backend.
