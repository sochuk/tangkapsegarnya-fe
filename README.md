# Tangkap Segarnya!

![Gameplay](docs/screenshot-gameplay.png)

Game event 2 pemain. Layar besar (laptop/TV/proyektor) menampilkan permainan, dua pemain memakai HP sebagai kontroler lewat QR. Ronde 60 detik: tangkap botol air (+10), buah (+5), botol rasa buah (+20), hindari bom (−15 dan pusing sebentar).

## Menjalankan di komputer sendiri

Butuh Node.js 18 atau lebih baru.

```
npm install
npm start
```

Buka `http://localhost:3000` di layar besar. Supaya HP bisa ikut main lewat jaringan lokal, laptop dan HP harus di WiFi yang sama, dan layar besar dibuka lewat alamat IP laptop (misalnya `http://192.168.1.20:3000`), bukan `localhost`, karena QR memakai alamat yang sedang dibuka.

## Deploy online (disarankan untuk venue)

Server ini satu proses Node.js biasa dengan WebSocket, jadi bisa dipasang di layanan seperti Render, Railway, Fly.io, atau VPS. Pengaturan:

- Build command: `npm install`
- Start command: `npm start`
- Port: otomatis dari variabel `PORT`

Setelah online, buka alamatnya di layar besar. Kode QR akan otomatis memakai alamat itu.

Catatan: layanan gratis kadang "tidur" saat tidak dipakai. Buka halamannya beberapa menit sebelum acara, atau pakai paket berbayar yang selalu menyala.

## Cara main di acara

1. Layar besar membuka halaman utama, tekan **F** atau tombol "Layar penuh".
2. Pemain 1 dan 2 memindai QR masing-masing, isi nama, tekan **Gabung**. Kalau kamera susah memindai, buka `alamat/play` dan ketik kode 4 huruf di layar.
3. Begitu dua pemain terhubung, ronde mulai otomatis setelah 3 detik.
4. Setelah 60 detik muncul layar hasil, lalu kembali ke lobi untuk pasangan berikutnya. HP pemain lama menampilkan "Terima kasih" dan tombol "Main lagi".

Tombol operator di layar besar:

- **Spasi**: mulai ronde sekarang (bisa tanpa HP untuk uji coba), atau lewati layar hasil
- **F**: layar penuh
- **A/D** dan **←/→**: gerakkan P1 dan P2 dengan keyboard untuk uji coba

Tambahkan `?round=15` di alamat layar besar untuk ronde uji 15 detik.

## Mengubah aturan dan aset (CMS)

Gambar, suara, teks, poin, peluang item, dan aturan ronde diatur lewat CMS di folder `../tangkapsegarnya-cms` (lihat README di sana). Server game mengambil config dari `CMS_URL` (default `http://localhost:4000`) dan menyimpan salinannya di `.cms-cache/`, jadi game tetap jalan dengan config terakhir walaupun CMS mati. Tanpa CMS sama sekali, game memakai config bawaan di `public/defaults.js`.

- Config bawaan: `public/defaults.js` (salinannya ada di `tangkapsegarnya-cms/defaults.json`, samakan kalau mengubah salah satunya).
- Gambar bawaan: `public/sprites.js`.

## Struktur

- `server.js`: server file statis, pembuat QR (`/qr.svg`), ruang WebSocket (1 layar + 2 pemain, sambung ulang otomatis), dan penerus config/file dari CMS (`/config.json`, `/cms/uploads/*`).
- `public/host.html`: layar besar (lobi, permainan, hasil).
- `public/play.html`: kontroler HP (landscape, tombol kiri/kanan, getar saat kena bom, indikator ping).
- `public/sprites.js`: aset placeholder gaya "A + C".
- `public/defaults.js`: config bawaan dan penggabung config dari CMS.
