# Arsip desain POLA

Pass “formal” tidak menghapus desain sebelumnya. Semua kondisi lama tersimpan di tiga tempat.

## 1. Tag Git — aplikasi utuh yang bisa dijalankan

| Tag | Commit | Isi |
|---|---|---|
| `desain-awal` | `d9bd8ca` | Kondisi tepat sebelum pass formal: palet ungu soft, admin tanpa chrome demo, chat & formulir rapi |
| `sebelum-formal` | `d9bd8ca` | Nama alternatif untuk commit yang sama |

Keduanya sudah di-push ke GitHub dan terlihat di halaman **Tags**.

Membuka versi lama:

```bash
git switch --detach desain-awal     # di repo utama
# atau worktree terpisah tanpa mengganggu kerja sekarang:
git worktree add ../pola-desain-awal desain-awal
cd ../pola-desain-awal && npm ci && npm run dev
```

Worktree siap pakai sudah dibuat di `/home/munk/Downloads/POLA-FRONTEND-V4/pola-desain-awal` (belum ada `node_modules`).

## 2. Arsip sumber asli (sebelum perubahan apa pun)

`/home/munk/Downloads/POLA-FRONTEND-V4/pola-src-backup-20261203-1728.tgz`
SHA-256 diawali `0e08298a5aa16abf…` · 7,2 MB · berisi `src/`, `docs/`, `package.json` pada 3 Des 17.28.

Arsip ini menyimpan tampilan awal yang Anda berikan, tetapi bukan repo lengkap (tanpa `index.html`, `vite.config.ts`, `public/`), jadi tidak langsung dijalankan.

## 3. Arsip desain per tahap

| Berkas | Waktu | Ukuran | SHA-256 (awal) |
|---|---|---|---|
| `pola-src-backup-theme-pass-20261203-1829.tgz` | 3 Des 18.29 | 71 KB | — |
| `pola-theme-v2-20261203-1905.tgz` | 3 Des 19.05 | 12 MB | `75115324e35ce921…` |
| `pola-theme-v2-20261203-1906.tgz` | 3 Des 19.06 | 12 MB | `f84690771479fa63…` |
| `pola-design-v3-20261203-2017.tgz` | 3 Des 20.17 | 36 MB | `11a2134914256a68…` |

## Apa yang berubah di pass formal

Commit `1e34d19` — “pass formal: portal pelapor, chat, antrean & detail admin”:

- Beranda dan chat pelapor disusun ulang (kepadatan, tipografi, komposisi).
- Antrean, detail aduan, dan komponen admin disesuaikan.
- Ditambah `docs/qa-formal/` (baseline, layout, tangkapan 1440/320) dan `tests/formal-probe.mjs`.

Rute, model data, token warna, dan tes alur tetap sama; yang berubah adalah lapisan presentasi.
