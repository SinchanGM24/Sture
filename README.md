# STURE — Panduan pengembangan frontend

STURE adalah konsep jurnal outdoor satu halaman yang terinspirasi oleh alam dan pegunungan Indonesia. Dokumen ini menjelaskan **cara proyek disusun**, bukan hanya cara menjalankannya, agar Anda dapat mengubah dan mengembangkan halaman sendiri.

Konten editorial serta foto selain Bromo adalah contoh ilustratif. Sebelum dipublikasikan sebagai situs bisnis, ganti atau tinjau materi tersebut bersama pemilik merek. Proyek ini tidak memiliki backend, database, autentikasi, atau integrasi blockchain.

## 1. Menjalankan proyek

Persyaratan: Node.js 22 atau lebih baru, npm, dan Git. Setelah mengambil source code:

```bash
npm ci
npm run dev
```

Buka `http://localhost:3000`. Setelah mengubah file, simpan dan lihat pembaruan di browser. Hentikan server dengan `Ctrl+C` di terminal.

Perintah yang dipakai untuk memeriksa proyek:

```bash
npm run typecheck  # memeriksa tipe TypeScript
npm run lint       # memeriksa masalah kode dengan ESLint
npm run build      # membuat versi produksi statis di folder out/
```

Lint saat ini dapat menampilkan peringatan penggunaan tag `<img>`. Foto memang disimpan lokal dan Next.js dikonfigurasi untuk ekspor statis; peringatan tetap perlu ditinjau saat mengubah strategi gambar. `npm run start` adalah server Next.js biasa dan bukan cara untuk melayani hasil `output: 'export'`; untuk melihat `out/`, gunakan server HTTP statis.

## 2. Teknologi dan perannya

| Teknologi | Peran dalam proyek |
| --- | --- |
| Next.js App Router | Menyusun halaman, layout, dan menghasilkan situs statis. |
| React | Membagi tampilan menjadi komponen seperti navigasi dan bagian editorial. |
| TypeScript | Menambahkan pemeriksaan tipe pada kode React dan konfigurasi. |
| Tailwind CSS dan CSS | Tailwind tersedia melalui `@import "tailwindcss"`; styling halaman saat ini sebagian besar menggunakan CSS di `app/globals.css`. |
| WebGL dan GLSL | Menggambar dan menganimasikan gelombang bendera pada canvas di hero. |
| Git dan GitHub | Menyimpan riwayat perubahan dan menjalankan workflow GitHub Pages. |

## 3. Peta proyek

```text
app/
  layout.tsx              HTML dasar, metadata, dan global CSS
  page.tsx                Susunan halaman utama dan konten beberapa section
  globals.css             Warna, tipografi, layout, responsive, dan animasi CSS
components/
  Navigation.tsx          Navigasi desktop dan menu mobile
  HeroAtmosphere.tsx      Canvas bendera WebGL dan elemen kabut
  EditorialSections.tsx   LandscapeBreak, FieldGuide, dan Community
public/images/            Foto lokal dan tekstur kabut
next.config.ts            Static export, base path, dan konfigurasi gambar
.github/workflows/        Workflow build dan deployment GitHub Pages
```

Alur render sederhananya: `app/layout.tsx` membungkus halaman → `app/page.tsx` menyusun section → komponen di `components/` menghasilkan bagian yang lebih khusus → `app/globals.css` mengatur tampilannya.

`page.tsx` saat ini masih memuat beberapa section langsung. Jika halaman terus bertambah, section tersebut dapat dipindahkan ke komponen tersendiri secara bertahap. Hindari memisahkan komponen hanya karena ukurannya kecil; pisahkan ketika memiliki tanggung jawab yang jelas atau perlu dipakai ulang.

## 4. Cara menyusun sebuah section

Contoh komponen React sederhana:

```tsx
export function SectionIntro() {
  return (
    <section className="section" id="example">
      <p className="eyebrow">FIELD NOTES</p>
      <h2>Judul section</h2>
      <p>Isi singkat yang menjelaskan bagian ini.</p>
    </section>
  );
}
```

Impor komponen tersebut ke `app/page.tsx`, lalu tempatkan `<SectionIntro />` di dalam `<main>`. Pada proyek ini, `<LandscapeBreak />`, `<FieldGuide />`, dan `<Community />` menunjukkan contoh pembagian section yang lebih lengkap.

Saat menyusun section, tentukan dulu tujuan dan isi, kemudian pilih struktur HTML semantik (`section`, `h2`, `article`, `p`, `a`). Gunakan `id` yang unik jika section menjadi tujuan tautan seperti `href="#journal"`. Pastikan level heading berurutan dan gambar yang memberi informasi memiliki teks `alt` yang sesuai.

## 5. Layout, warna, dan responsivitas

- `app/globals.css` memakai variabel warna di `:root`, seperti `--ink`, `--paper`, dan `--red`, agar warna utama konsisten.
- Bagian dengan foto dan teks menggunakan **CSS Grid**, misalnya `.place-grid`, `.guide-layout`, dan `.community`. Flexbox digunakan untuk baris navigasi, metadata, dan perataan elemen.
- Ukuran judul menggunakan `clamp()` agar berubah bertahap sesuai lebar layar. Tipografi utama memakai Playfair Display; teks pendukung memakai DM Sans, dengan fallback sistem jika Google Fonts tidak tersedia.
- Media query pada sekitar `800px` dan `480px` mengubah kolom menjadi susunan vertikal, menyesuaikan jarak, dan mengubah ukuran gambar untuk layar kecil.
- Foto menggunakan `object-fit: cover`; pengaturan ini mengisi bingkai dengan memotong sebagian gambar. Periksa hasil crop pada desktop dan ponsel saat mengganti foto.

Untuk berlatih, ubah jarak `.section` atau ukuran `.intro-photo`, simpan, lalu periksa hasilnya di beberapa lebar viewport. Jangan hanya memperkecil versi desktop: pastikan teks, gambar, dan tombol tetap mudah digunakan pada layar sentuh.

## 6. Navigasi mobile

`components/Navigation.tsx` menggunakan `"use client"` karena menu memakai React `useState` dan menangani klik di browser. Nilai `open` menentukan apakah kelas `open` dipasang pada navigasi. Tombol memakai `aria-expanded` dan nama aksesibel yang berubah sesuai keadaan menu. Ketika tautan dipilih, `setOpen(false)` menutup menu.

Saat menambahkan tautan, pastikan `href` mengarah ke `id` yang benar dan uji dengan keyboard serta layar kecil.

## 7. Animasi bendera di hero

Animasi bendera dibuat **secara khusus dengan WebGL**, bukan dengan library 3D seperti Three.js. Kodenya berada di `components/HeroAtmosphere.tsx`:

1. `useRef` menyediakan referensi ke elemen `<canvas>`; `useEffect` membuat konteks WebGL setelah komponen dipasang di browser.
2. **Vertex shader** menyiapkan bidang gambar. **Fragment shader** menghitung warna dan posisi visual pada setiap piksel.
3. Fungsi sinus yang dipengaruhi waktu membentuk lekukan dan bayangan, sedangkan campuran warna merah dan putih membentuk pita bendera. Ini adalah **efek permukaan bergelombang melalui shader**, bukan simulasi kain 3D fisik.
4. `requestAnimationFrame` memperbarui animasi, dengan penggambaran dibatasi sekitar 30 kali per detik. Posisi pointer memengaruhi gerakan secara halus.
5. `IntersectionObserver` dan perubahan visibilitas tab membantu menghentikan animasi saat tidak terlihat. Jika pengguna mengaktifkan `prefers-reduced-motion`, bendera digambar sebagai frame diam.
6. Pada cleanup, event listener, animation frame, dan resource WebGL dilepas. Jika WebGL atau shader tidak tersedia, aturan `.hero-atmosphere:not(.is-ready)` menyediakan tampilan CSS statis.

Untuk bereksperimen, pelajari variabel `center`, `fabricY`, dan `folds` pada shader: masing-masing memengaruhi posisi, lebar bidang, dan pencahayaan lipatan. Ubah satu nilai pada satu waktu dan periksa hasilnya. Kesalahan GLSL tidak selalu muncul sebagai kesalahan TypeScript: gunakan console browser dan periksa status kompilasi shader saat debugging.

## 8. Kabut: gambar transparan dan CSS

Kabut **terpisah dari canvas bendera**. `HeroAtmosphere.tsx` menambahkan `.hero-fog` dan `.hero-fog-layer`, yang memakai `public/images/mist.webp`: tekstur kabut transparan yang dibuat dengan bantuan image generation. CSS pada `app/globals.css` mengatur:

- Posisi di bagian bawah hero dan urutan lapisan: foto → kabut → bendera → lapisan kontras dan teks.
- `opacity` untuk kekuatan kabut dan `mask-image` untuk memudarkannya ke atas.
- `background-repeat` dan keyframe `mist-drift` untuk menggeser tekstur perlahan ke kiri.
- `prefers-reduced-motion` untuk menghentikan gerakan kabut.

Jika ingin menipiskan kabut, ubah `opacity` pada `.hero-fog`; jika ingin mengubah kecepatan, ubah durasi pada `.hero-fog-layer` (angka lebih besar berarti lebih lambat). Periksa sambungan gambar, crop di mobile, dan keterbacaan teks setelah perubahan. Tekstur ini adalah gambar bergerak, bukan simulasi fluida atau awan 3D.

## 9. Mengganti gambar dan teks

1. Simpan gambar yang memiliki izin penggunaan yang sesuai di `public/images/`. Format WebP dipakai untuk sebagian besar foto; pertahankan transparansi jika mengganti kabut.
2. Ubah referensinya di `app/page.tsx` atau komponen terkait. Helper `img()` dan variabel `base` menambahkan `NEXT_PUBLIC_BASE_PATH` agar aset tetap terbaca di GitHub Pages project site.
3. Ubah `alt` sesuai isi gambar sebenarnya. Jangan menyebut lokasi tertentu jika lokasi foto belum terverifikasi.
4. Jalankan build dan periksa gambar setelah situs disajikan melalui HTTP, termasuk di bawah base path yang benar.

Teks utama halaman berada di `app/page.tsx`; bagian panduan dan komunitas berada di `components/EditorialSections.tsx`. Konten saat ini adalah konsep editorial, bukan klaim tentang layanan atau pencapaian bisnis.

## 10. Workflow pengembangan dengan AI

Proyek ini dikembangkan dengan bantuan **OpenAI Codex** untuk membaca brief, mengusulkan perubahan, mengedit kode, dan menjalankan pemeriksaan. Tekstur `mist.webp` dibuat dengan alat image generation bawaan. Tidak perlu menggunakan semua alat AI untuk mengikuti proyek ini. Ketersediaan fitur dan biaya tool dapat berubah; periksa paket resmi penyedia sebelum memilihnya.

Contoh prompt yang dapat dicoba:

```text
Baca struktur proyek ini. Jelaskan fungsi Navigation.tsx dan globals.css,
kemudian usulkan cara menambahkan tautan ke section #field-guide.
Jangan ubah kode sebelum menjelaskan file yang akan disentuh.
```

Contoh alur praktik:

1. Berikan konteks, tujuan, file terkait, batasan, dan kriteria selesai kepada AI.
2. Minta penjelasan atau perubahan kecil yang dapat ditinjau. Baca diff dan pastikan Anda memahami setiap perubahan sebelum menerimanya.
3. Jalankan `npm run typecheck`, `npm run lint`, dan `npm run build` sesuai perubahan. Uji interaksi dan tampilan secara manual, termasuk mobile dan reduced motion.
4. Jika ada error, berikan pesan error lengkap dan langkah reproduksinya; minta AI menjelaskan penyebab dan opsi perbaikan, lalu verifikasi hasilnya sendiri.
5. Jangan memasukkan token, password, atau data rahasia ke prompt atau repository. AI dapat menghasilkan kode yang salah, tidak aman, atau tidak sesuai desain; keputusan dan pemeriksaan akhir tetap tanggung jawab developer.

## 11. GitHub Pages

Repository: [SinchanGM24/Sture](https://github.com/SinchanGM24/Sture). Workflow `.github/workflows/deploy.yml` berjalan pada push ke `main` atau melalui `workflow_dispatch`. Workflow memasang dependensi, membangun `out/`, mengunggah artifact, dan melakukan deployment ke environment `github-pages`.

`next.config.ts` memakai `output: 'export'`, `images.unoptimized: true`, dan `basePath` dari `NEXT_PUBLIC_BASE_PATH`. Workflow mengambil nama repository dari `GITHUB_REPOSITORY`: project site seperti `Sture` memakai `/Sture`, sedangkan situs `<owner>.github.io` memakai path kosong. Jika memakai custom domain di root, sesuaikan konfigurasi tersebut.

Contoh build untuk menguji project path di PowerShell:

```powershell
$env:NEXT_PUBLIC_BASE_PATH='/Sture'
npm run build
Remove-Item Env:NEXT_PUBLIC_BASE_PATH
```

Sajikan isi `out/` pada path `/Sture/` dengan server statis untuk menguji aset dan tautan. Untuk deployment, pengaturan repository **Pages → Build and deployment → Source** harus menggunakan GitHub Actions. Jangan melakukan push atau deployment tanpa otorisasi pemilik repository.

## 12. Debugging dan checklist belajar

- **`npm ci` gagal:** periksa versi Node dan koneksi jaringan; gunakan lockfile proyek dan baca error sebelum menghapus dependensi.
- **Gambar hilang di GitHub Pages:** periksa apakah file ada di `public/images/`, nama dan huruf besar/kecil cocok, serta URL menggunakan base path yang benar.
- **Menu tidak terbuka:** periksa console browser, apakah JavaScript dimuat, dan state `open` di `Navigation.tsx`.
- **Bendera tidak bergerak:** periksa dukungan WebGL, console, posisi hero di viewport, visibilitas tab, dan pengaturan reduced motion. CSS fallback tidak bergerak seperti shader.
- **Kabut tidak terlihat atau terlalu tebal:** periksa pemuatan `mist.webp`, opacity, mask, dan susunan `z-index`; bandingkan pada layar terang maupun gelap.
- **Tampilan mobile rusak:** periksa viewport, overflow horizontal, ukuran target sentuh, crop gambar, dan media query; jangan menilai hanya dari satu ukuran layar.

Pemeriksaan otomatis tidak menggantikan peninjauan visual. Uji halaman di desktop dan mobile, navigasi keyboard, interaksi, reduced motion, gambar, serta hasil ekspor sebelum menyatakan perubahan siap.

## 13. Sumber dan lisensi aset

Foto hero [Bromo-semeru sunrise landscape](https://commons.wikimedia.org/wiki/File:Bromo-semeru-sunrise-landscape.jpg) dikreditkan di Wikimedia Commons kepada (WT-shared) Burmesedays dan ditandai sebagai public domain di halaman sumber. Foto berikut adalah **stand-in ilustratif**, bukan pernyataan bahwa semua lokasinya berada di Indonesia atau milik STURE. Tinjau [Unsplash License](https://unsplash.com/license) dan kesesuaian setiap aset sebelum publikasi:

| File | Sumber |
| --- | --- |
| `ridge.webp` | https://images.unsplash.com/photo-1464822759023-fed622ff2c3b |
| `forest.webp` | https://images.unsplash.com/photo-1448375240586-882707db888b |
| `camp.webp` | https://images.unsplash.com/photo-1478131143081-80f7f84ca84d |
| `hike.webp` | https://images.unsplash.com/photo-1551632811-561732d1e306 |
| `valley.webp` | https://images.unsplash.com/photo-1472396961693-142e6e269027 |
| `hero.webp` | https://images.unsplash.com/photo-1506905925346-21bda4d32df4 |
| `lake.webp` | https://images.unsplash.com/photo-1470770841072-f978cf4d019e |
| `forestwalk.webp` | https://images.unsplash.com/photo-1441974231531-c6227db76b6e |
| `story-trail.webp` | https://images.unsplash.com/photo-1464278533981-50106e6176b1 |

`mist.webp` adalah gambar kabut transparan yang dihasilkan dengan alat image generation bawaan untuk proyek ini. Google Fonts dimuat dari layanan eksternal; fallback sistem digunakan jika font tidak tersedia.
