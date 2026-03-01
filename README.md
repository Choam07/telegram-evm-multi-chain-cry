EVM Crypto Scanner (Telegram Bot)

Bot Telegram berbasis grammY untuk melakukan pemindaian dasar token/contract di jaringan EVM multi-chain, cek transaksi, cek harga dari CoinGecko, serta fitur watchlist dengan polling alert.

Fitur utama
1) Menu inline kotak-kotak (grid buttons) untuk UX chat yang rapi
2) Multi-chain: ethereum, bsc, polygon, arbitrum, optimism, base, avalanche
3) /scan: cek informasi token ERC-20 via RPC (jika tersedia)
4) /tx: cek status tx via RPC (receipt) jika tersedia, fallback ke link explorer
5) /price: harga + perubahan 24h via CoinGecko (tanpa API key)
6) Watchlist + poller dalam satu proses: alert sederhana tx_count_change
7) Settings: default chain, mode tampilan ringkas/detail, label bahasa id/en (implement minimal)

Arsitektur singkat
1) src/index.js: boot, env checks, runner polling, start poller
2) src/bot.js: wiring grammY, command loader, callback handlers
3) src/commands/*.js: masing-masing command
4) src/services/*: RPC client, explorer client, CoinGecko, watch poller
5) src/lib/*: config, db, logging, helpers, bot profile

Setup lokal (VSCode)
1) Install Node.js 18+
2) Clone project lalu install:
   npm install
3) Copy .env.sample menjadi .env lalu isi:
   TELEGRAM_BOT_TOKEN=...
   MONGODB_URI=... (opsional tapi disarankan untuk watchlist/settings)
   EVM_RPC_ETHEREUM=... (opsional)
4) Jalankan:
   npm run dev

Build dan start
1) npm run build
2) npm start

Perintah
1) /start
2) /help
3) /chain
4) /scan <address> [chain]
5) /price <symbol|address> [chain]
6) /tx <hash> [chain]
7) /watch <address> [chain] [rule]
8) /unwatch <address>
9) /watchlist
10) /settings

Troubleshooting
1) TELEGRAM_BOT_TOKEN missing
   Pastikan env TELEGRAM_BOT_TOKEN sudah diset.
2) MONGODB_URI missing
   Bot tetap jalan, tapi watchlist/settings tidak akan persisten (in-memory saja).
3) RPC missing
   Beberapa fitur /scan dan /tx akan fallback ke minimum output dan link explorer.
4) Rate limit CoinGecko
   Coba ulang beberapa saat lagi. Detail error ada di log server.

Catatan
Bot ini hanya untuk informasi dan edukasi, bukan nasihat finansial.
