# Mini Game: Tangkap Segarnya! dan Tebas Segar!

Satu server untuk beberapa game billboard. Layar besar menampilkan permainan, pemain memakai HP sebagai kontroler lewat QR. Semua game diatur dari satu CMS ([tangkapsegarnya-cms](https://github.com/sochuk/tangkapsegarnya-cms)).

| Game | Layar besar | HP | Catatan |
| --- | --- | --- | --- |
| Tangkap Segarnya! | `/` | `/play` | 2D, tangkap botol dan buah |
| Tebas Segar! | `/tebas/` | `/tebas/play.html` | 3D (Three.js), HP jadi pedang (Sensor atau Usap). Lihat [docs/TEBAS.md](docs/TEBAS.md) |

Link billboard `/s/<token>` dari CMS otomatis membuka game sesuai tema link itu. Kalau link berisi **beberapa game**, billboard menampilkan **menu pilih game** (`hub.html`).

## Alur billboard dengan menu game

1. Billboard menampilkan menu: daftar game, satu QR "Scan untuk main", pita hadiah, dan langkah 1-2-3.
2. Pengunjung scan QR, isi nama, lalu memilih game di HP (`pick.html`). Selama dia memilih, QR menu diganti tanda ✓ dan pengunjung lain yang scan diminta menunggu. Tidak memilih dalam 30 detik = tempat dibebaskan dan QR berganti.
3. Billboard membuka game itu di ruang yang sama (`/s/<token>/<game>?hub=1`), dan HP otomatis pindah ke kontroler game tanpa scan ulang.
4. Di HP pemain 1 memilih **Main berdua** atau **Main sendiri**:
   - Catch-A-Fruit: sendiri = langsung lawan Bot. Berdua = QR Pemain 2 baru muncul, ronde mulai begitu Pemain 2 masuk. Kalau teman belum datang setelah 45 detik, HP pemain 1 mendapat tombol "Mulai sendiri saja"; setelah 90 detik kembali ke menu.
   - Fresho Slash: berdua = QR untuk Pemain 2 di lobi; sendiri = lawan CPU. Pemain memilih Sensor atau Usap lalu SIAP (izin sensor HP butuh satu ketukan). Lobi tidak selesai dalam 90 detik = kembali ke menu.
   - Tidak memilih dalam 30 detik, atau semua HP pergi selama 15 detik = kembali ke menu.
5. Setelah layar skor, semua HP dikeluarkan dan billboard kembali ke menu dengan QR baru.

Aturan "suara wajib" (layar "Sentuh / klik layar untuk mulai") ada di menu; game yang dibuka dari menu hanya menampilkan tanda kecil kalau suara mati, supaya alur tidak tertahan. Untuk billboard tanpa penjaga tetap jalankan browser dengan izin autoplay (lihat "Pasang di billboard").

## Tema AQUA Fruity Fresho dan leaderboard

- Catch-A-Fruit: gaya **Tunnel Neon** (latar tunnel biru), gambar bawaan leci, persik, jeruk nipis, botol Lime Mint dan Lychee Peach, logo brand, kartu hadiah.
- Fresho Slash: gaya **Tunnel Neon** 3D (lengkungan neon, dinding LED, botol raksasa) dengan tiga buah saja: leci, persik, dan jeruk nipis. Gambar setiap benda, latar, logo, dan suara (tebas, pecah botol, landak, combo, skill, musik) bisa diunggah dari CMS; gambar buah terbelah dua saat ditebas.
- **Leaderboard hari ini**: 10 skor tertinggi per game dan per link billboard, direset tiap hari (WIB). Tampil di layar hasil dan di menu pilih game. Setiap skor dikirim ke CMS (`POST /api/scores`, header `X-Score-Key` = `SCORE_KEY`) dan disimpan di PostgreSQL sebagai riwayat; kalau CMS sedang mati, skor ditahan dan dikirim ulang tiap 30 detik. Setelah restart, Top 10 hari ini dibaca lagi dari CMS. `.cms-cache/leaderboard.json` tetap dipakai sebagai cadangan lokal. Bisa dimatikan per tema.

## Tangkap Segarnya!

![Gameplay](docs/screenshot-gameplay.png)

Game event 2 pemain. Layar besar (laptop/TV/proyektor) menampilkan permainan, dua pemain memakai HP sebagai kontroler lewat QR. Ronde 60 detik: tangkap botol air (+10), buah (+5), botol rasa buah (+20), hindari bom (−15 dan pusing sebentar).

## Menjalankan di komputer sendiri

Butuh Node.js 18 atau lebih baru.

```
npm install
npm start
```

Buka `http://localhost:3000` di layar besar. Supaya HP bisa ikut main lewat jaringan lokal, laptop dan HP harus di WiFi yang sama, dan layar besar dibuka lewat alamat IP laptop (misalnya `http://192.168.1.20:3000`), bukan `localhost`, karena QR memakai alamat yang sedang dibuka.

## Deploy (server sekarang: VPS 103.150.227.194)

| | Alamat |
| --- | --- |
| Game (layar besar) | http://103.150.227.194:8090/ |
| Link billboard | http://103.150.227.194:8090/s/&lt;token&gt; (dibuat di CMS) |
| HP pemain | http://103.150.227.194:8090/play |
| Tebas Segar! (layar besar) | http://103.150.227.194:8090/tebas/ |
| CMS | http://103.150.227.194:8091/ |

Game dan CMS berjalan sebagai container Docker (`minigame-fe` dan `minigame-cms`) dengan port sendiri, sehingga aplikasi lain di server (koperasiesdm.id dan lainnya di port 80/443) tidak tersentuh. Konfigurasinya ada di `deploy/vps/`.

**CI/CD:** cukup `git push` ke `main` di repo ini atau repo CMS. Cron di server menjalankan `deploy/vps/autodeploy.sh` setiap menit: kalau ada commit baru, app tersebut di-build ulang, ditunggu sampai sehat, dan otomatis dikembalikan ke versi sebelumnya kalau gagal. Log ada di `~/minigame/autodeploy.log` di server.

Perintah berguna di server (`ssh sochuk@103.150.227.194`):

```
tail -f ~/minigame/autodeploy.log                       # riwayat deploy
docker logs -f minigame-fe                              # log game
docker exec minigame-cms cat /app/data/admin-password.txt   # password admin CMS
```

Data CMS (database dan file unggahan) ada di volume Docker `minigame-cms-data`. Untuk backup: `docker run --rm -v minigame-cms-data:/d -v $PWD:/b alpine tar czf /b/cms-backup.tgz -C /d .`

`deploy/docker-compose.yml`, `deploy/deploy.sh`, dan `Jenkinsfile` adalah alternatif untuk server primgas (di belakang nginx di `/minigame/`, dideploy Jenkins). Belum dipakai karena disk server itu hampir penuh.

### Variabel lingkungan

| Variabel | Fungsi |
| --- | --- |
| `PORT` | Port server (default 3000) |
| `CMS_URL` | Alamat CMS (default `http://localhost:4000`; kosongkan untuk tanpa CMS) |
| `BASE_PATH` | Sub-path kalau dilayani di belakang reverse proxy, misalnya `/minigame` |

## Alamat HTTPS

- Game: https://game.103-150-227-194.sslip.io (mode Sensor/gyro butuh HTTPS)
- CMS: https://cms.103-150-227-194.sslip.io

Disajikan lewat nginx milik koperasiesdm.id (`~/esdm-kasir/nginx/nginx.conf`, blok paling bawah) dengan sertifikat Let's Encrypt `minigame-sslip`, yang ikut diperpanjang oleh cron mingguan `/etc/cron.d/certbot-renew`. Alamat lama `http://103.150.227.194:8090` dan `:8091` tetap jalan.

## Pasang di billboard

1. Di CMS, pilih tema, buka tab **Link billboard**, lalu **Buat link** untuk perusahaan billboard tersebut. Hasilnya berupa link seperti `https://alamat-game/s/2ZzT_LLcSgfb`.
2. Buka link itu di browser layar billboard dalam mode kiosk (layar penuh tanpa bilah alamat). Contoh untuk Chrome:
   ```
   chrome --kiosk --autoplay-policy=no-user-gesture-required https://alamat-game/s/2ZzT_LLcSgfb
   ```
   **Suara wajib aktif.** Browser memblok suara sampai layar disentuh. Selama suara masih diblok, layar besar menutup lobi dan QR dengan tulisan "Sentuh / klik layar untuk mulai"; satu klik menyalakan suara (dan membuat billboard layar penuh). Supaya billboard tidak perlu disentuh sama sekali, izinkan suara otomatis di browser billboard:
   - **Chrome / Edge (Windows, Linux, mini PC):** jalankan dengan `--autoplay-policy=no-user-gesture-required`, seperti contoh di atas. Di Windows, tambahkan ke *Target* pada shortcut Chrome, misalnya `"C:\Program Files\Google\Chrome\Application\chrome.exe" --kiosk --autoplay-policy=no-user-gesture-required http://103.150.227.194:8090/s/<token>`. Untuk perangkat yang dikelola, bisa juga lewat kebijakan Chrome `AutoplayAllowlist`.
   - **Firefox:** buka link billboard, klik ikon gembok di bilah alamat, lalu atur *Autoplay* menjadi *Allow Audio and Video*.
   - **Safari (Mac):** menu Safari → Settings for this website → *Auto-Play: Allow All Auto-Play*.
   Kalau suara terputus di tengah ronde, ronde tidak dihentikan; hanya muncul tanda kecil "Suara mati" di atas layar.
3. Layar menyesuaikan orientasi secara otomatis: layar tegak memakai tata letak portrait (1080×1920), layar mendatar memakai landscape (1920×1080), dan berganti sendiri kalau layar diputar. Untuk billboard tegak, unggah juga "Latar layar besar (portrait)" di CMS; kalau kosong, latar landscape dipotong otomatis.
4. Satu link boleh dibuka di banyak billboard. Setiap layar otomatis mendapat ruang dan QR sendiri. Kode ruang disimpan di browser layar itu, jadi QR tetap sama walaupun halaman dimuat ulang atau server di-restart.

Alur di billboard berjalan tanpa operator:

- Pengunjung memindai QR Pemain 1 atau 2, mengisi nama, lalu menekan **Gabung**. Tema di HP mengikuti tema billboard.
- Kontroler dipakai dengan HP tegak (portrait). Di Android, orientasi dikunci tegak saat menekan Gabung; di iPhone, kalau HP dimiringkan muncul layar "Putar HP ke posisi tegak". Zoom (ketuk dua kali/cubit) dimatikan supaya kontroler tidak bergeser.
- Begitu 2 pemain terhubung, ronde mulai setelah 3 detik (bisa diatur di CMS). Pemain yang datang sendirian menunggu pemain kedua, atau bisa menekan **Main sendiri lawan Bot** di HP-nya. Bot tidak pernah mulai otomatis. Nama Bot diatur di CMS.
- Begitu slot Pemain 1 atau 2 terisi, QR slot itu disembunyikan (diganti tanda ✓). Memindai QR slot yang sudah terisi, misalnya dari foto, ditolak.
- Setelah layar hasil, kedua pemain dikeluarkan dan kode ruang serta QR berganti. Pemain yang mau main lagi harus scan ulang QR yang baru; link dan kode lama tidak berlaku.
- Kalau kedua slot sedang dipakai, pemain berikutnya mendapat pesan untuk mencoba lagi setelah ronde selesai. Tidak ada antrean.
- Kalau HP pemain tertutup atau kehilangan sinyal lebih dari 20 detik saat di lobi, slotnya dibebaskan supaya billboard tidak terkunci.
- Kalau kedua pemain menutup controller saat ronde berjalan, ronde diakhiri setelah 10 detik. Kalau hanya satu yang pergi, ronde tetap lanjut.
- Satu ruang hanya dipegang satu layar. Kalau link billboard yang sama dibuka di layar atau tab lain, layar itu mendapat ruang dan QR sendiri, jadi tidak bisa merebut ronde yang sedang berjalan.
- Nama pemain yang mengandung kata kasar diganti menjadi "Pemain 1" atau "Pemain 2". Daftar katanya ada di `server.js` (`BAD_LONG` dan `BAD_WORD`).
- Kalau link dinonaktifkan atau masa berlakunya habis di CMS, billboard menampilkan "Game tidak tersedia" saat kembali ke lobi. Billboard mengecek ulang setiap menit dan pulih sendiri kalau link diaktifkan lagi.

## Uji coba di komputer sendiri

Halaman utama `/` (tanpa link) memakai tema pertama di CMS dan menampilkan tombol operator:

- **Spasi**: mulai ronde sekarang (bisa tanpa HP), atau lewati layar hasil
- **F**: layar penuh
- **A/D** dan **←/→**: gerakkan P1 dan P2 dengan keyboard

Tambahkan `?round=15` di alamat layar besar untuk ronde uji 15 detik.

## Mengubah aturan dan aset (CMS)

Gambar, suara, teks, poin, peluang item, dan aturan ronde diatur lewat CMS di folder `../tangkapsegarnya-cms` (lihat README di sana). Server game mengambil config dari `CMS_URL` (default `http://localhost:4000`) dan menyimpan salinannya di `.cms-cache/`, jadi game tetap jalan dengan config terakhir walaupun CMS mati. Tanpa CMS sama sekali, game memakai config bawaan di `public/defaults.js`.

- Config bawaan: `public/defaults.js` (salinannya ada di `tangkapsegarnya-cms/defaults.json`, samakan kalau mengubah salah satunya).
- Gambar bawaan: `public/sprites.js`.

## Struktur

- `server.js`: server file statis, halaman billboard (`/s/<link>`), pembuat QR (`/qr.svg`), ruang WebSocket (1 layar + 2 pemain, sambung ulang otomatis), filter nama, dan penerus config/file dari CMS (`/config.json?link=…`, `/cms/uploads/*`).
- `public/host.html`: layar besar (lobi, permainan, hasil, lawan Bot pilihan pemain).
- `public/play.html`: kontroler HP (portrait, tombol kiri/kanan, getar saat kena bom, indikator ping).
- `public/sprites.js`: aset placeholder gaya "A + C".
- `public/defaults.js`: config bawaan dan penggabung config dari CMS.
