export function buildBotProfile() {
  return [
    "Nama: EVM Crypto Scanner (Telegram)",
    "Tujuan: membantu scan token/contract EVM multi-chain, cek transaksi, cek harga token, dan mengelola watchlist dengan alert sederhana.",
    "",
    "Commands publik:",
    "1) /start - Sambutan + menu utama",
    "2) /help - Cara pakai + contoh",
    "3) /chain - Pilih default chain",
    "4) /scan <address> [chain] - Scan contract/token",
    "5) /price <symbol|address> [chain] - Cek harga via CoinGecko",
    "6) /tx <hash> [chain] - Cek status transaksi",
    "7) /watch <address> [chain] [rule] - Tambah watch item",
    "8) /unwatch <address> - Hapus watch item",
    "9) /watchlist - Lihat watchlist",
    "10) /settings - Atur default chain dan tampilan",
    "",
    "Aturan penting:",
    "1) Bot ini bukan nasihat finansial.",
    "2) Jika MONGODB_URI tidak diset, watchlist/settings tidak persisten.",
    "3) Jika RPC / explorer key untuk chain tertentu tidak ada, sebagian fitur akan nonaktif tapi bot tetap membalas dengan minimum info.",
  ].join("\n");
}
