EVM Crypto Scanner Bot

Bot ini membantu kamu melakukan pemindaian dasar token/contract dan transaksi pada jaringan EVM multi-chain lewat Telegram.

Disclaimer
Informasi dari bot ini bersifat informatif dan edukatif. Ini bukan nasihat finansial. Selalu lakukan riset sendiri.

Setup di VSCode (lokal)
1) Pastikan Node.js 18+ terinstall.
2) Buka folder project di VSCode.
3) Jalankan di terminal:
   npm install
4) Buat file .env (copy dari .env.sample) dan isi TELEGRAM_BOT_TOKEN.
5) (Opsional tapi disarankan) Isi MONGODB_URI agar settings dan watchlist tersimpan permanen.
6) Jalankan:
   npm run dev

Menjalankan di production
1) npm run build
2) npm start

Environment variables
1) TELEGRAM_BOT_TOKEN (wajib)
   Token bot Telegram.
2) MONGODB_URI (opsional)
   Jika diset, bot menyimpan:
   1) users (default chain, mode tampilan, bahasa)
   2) watches (watchlist)
   Jika tidak diset, fitur simpan akan pakai in-memory (hilang saat restart) dan bot akan memberi tahu user.

3) RPC per chain (opsional)
1) EVM_RPC_ETHEREUM
2) EVM_RPC_BSC
3) EVM_RPC_POLYGON
4) EVM_RPC_ARBITRUM
5) EVM_RPC_OPTIMISM
6) EVM_RPC_BASE
7) EVM_RPC_AVALANCHE

Jika RPC untuk chain tertentu tidak tersedia:
1) /scan akan menampilkan info minimum + link explorer, dan menyebut fitur RPC nonaktif.
2) /tx akan fallback ke link explorer.

4) Explorer API keys (opsional)
Kunci ini dipakai jika kamu ingin fitur tambahan dari explorer (misalnya ringkasan tx terbaru atau holder count bila tersedia di explorer API).
1) BLOCK_EXPLORER_API_KEY_ETHEREUM
2) BLOCK_EXPLORER_API_KEY_BSC
3) BLOCK_EXPLORER_API_KEY_POLYGON
4) BLOCK_EXPLORER_API_KEY_ARBITRUM
5) BLOCK_EXPLORER_API_KEY_OPTIMISM
6) BLOCK_EXPLORER_API_KEY_BASE
7) BLOCK_EXPLORER_API_KEY_AVALANCHE

Commands dan contoh
1) /start
Menampilkan welcome + menu utama kotak-kotak.

2) /help
Menampilkan bantuan dan contoh penggunaan.

3) /chain
Menampilkan pilihan chain via tombol. Pilihan disimpan sebagai default chain user.

4) /scan <address> [chain]
Contoh:
/scan 0x1234...abcd ethereum
atau
/scan 0x1234...abcd
Bot akan menggunakan default chain dari settings kalau chain tidak disebut.

5) /price <symbol|address> [chain]
Contoh:
/price pepe ethereum
/price 0x1234...abcd arbitrum
Jika input address tidak bisa di-resolve di CoinGecko, bot akan memberi instruksi.

6) /tx <hash> [chain]
Contoh:
/tx 0xHASH arbitrum
Jika RPC tersedia, bot akan cek receipt. Jika tidak, bot akan memberi link explorer.

7) /watch <address> [chain] [rule]
Contoh:
/watch 0x1234...abcd bsc tx_count_change
Rule yang didukung saat ini:
1) tx_count_change
Jika user memasukkan rule lain, bot akan menolak dan menampilkan daftar rule yang didukung.

8) /unwatch <address>
Menghapus watch item untuk address tersebut.

9) /watchlist
Menampilkan daftar watch item dan tombol Remove.

10) /settings
Menampilkan menu settings kotak-kotak dan menyimpan preferensi.

Poller (watchlist)
Bot menjalankan satu polling loop dalam proses yang sama.
1) Interval default 90 detik.
2) Setiap cycle, bot mengecek watch items dan memutuskan apakah ada activity baru.
3) Saat rule terpenuhi, bot mengirim alert ke user dengan tombol Scan sekarang dan Explorer.

Troubleshooting umum
1) RPC missing
Gejala: /scan atau /tx bilang fitur RPC nonaktif.
Solusi: isi EVM_RPC_<CHAIN>.

2) DB missing
Gejala: /watch atau /settings bilang penyimpanan tidak persisten.
Solusi: isi MONGODB_URI.

3) CoinGecko rate limit
Gejala: /price gagal sementara.
Solusi: tunggu dan coba ulang.

4) Explorer API key missing
Gejala: holder count atau ringkasan tx terbaru tidak muncul.
Solusi: isi BLOCK_EXPLORER_API_KEY_<CHAIN>.
