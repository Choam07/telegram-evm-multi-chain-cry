import { mainMenuKeyboard } from "../lib/ui.js";

export default function register(bot) {
  bot.command("help", async (ctx) => {
    const text =
      "<b>Bantuan</b>\n\n" +
      "Contoh penggunaan:\n" +
      "1) /scan 0x... ethereum\n" +
      "2) /chain\n" +
      "3) /price pepe ethereum\n" +
      "4) /tx 0xHASH arbitrum\n" +
      "5) /watch 0x... bsc tx_count_change\n\n" +
      "Daftar command:\n" +
      "1) /start - Menu utama\n" +
      "2) /help - Bantuan\n" +
      "3) /chain - Pilih default chain\n" +
      "4) /scan <address> [chain] - Scan contract/token\n" +
      "5) /price <symbol|address> [chain] - Harga + 24h change\n" +
      "6) /tx <hash> [chain] - Status transaksi\n" +
      "7) /watch <address> [chain] [rule] - Tambah watch item\n" +
      "8) /unwatch <address> - Hapus watch item\n" +
      "9) /watchlist - Daftar watch item\n" +
      "10) /settings - Pengaturan\n\n" +
      "Keterbatasan:\n" +
      "1) Beberapa info butuh RPC atau explorer API key. Kalau tidak ada, bot akan menampilkan data minimum.\n" +
      "2) Data harga dari CoinGecko bisa rate limit.\n\n" +
      "<i>Bukan nasihat finansial.</i>";

    await ctx.reply(text, {
      parse_mode: "HTML",
      reply_markup: mainMenuKeyboard(),
      disable_web_page_preview: true,
    });
  });
}
