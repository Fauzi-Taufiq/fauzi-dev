# Portfolio Muhammad Taufiq Al Fauzi

Portofolio ini menggunakan React, TypeScript, Vite, Tailwind CSS, dan Motion. Konten HTML sumber disimpan di `src/portfolio-data.ts` agar teks, urutan bagian, dan tautan dapat diperiksa dan diedit dari satu tempat. File situs sebelumnya tersedia di `legacy/`.

## Menjalankan secara lokal

1. Pasang Node.js versi LTS.
2. Jalankan `npm install`.
3. Jalankan `npm run dev`, lalu buka alamat lokal yang ditampilkan Vite.

## Build produksi

Jalankan `npm run build`. Hasil build berada di `dist/`. Untuk melihat hasil build secara lokal, jalankan `npm run preview`.

## Deploy ke Vercel

Impor repository ini di Vercel. Vercel akan mendeteksi Vite; gunakan `npm run build` sebagai build command dan `dist` sebagai output directory. Deploy juga dapat dilakukan dengan memasang Vercel CLI, lalu menjalankan `vercel` dari folder proyek.
