import { mainMenuKeyboard } from "../lib/ui.js";
import { buildBotProfile } from "../lib/botProfile.js";

export default function register(bot) {
  bot.command("start", async (ctx) => {
    const profile = buildBotProfile();

    const text =
      "<b>Selamat datang di EVM Crypto Scanner</b>\n" +
      "Scan contract/token EVM multi-chain, cek tx, dan cek harga.\n\n" +
      "<i>Disclaimer:</i> bot ini hanya untuk informasi, bukan nasihat finansial.\n\n" +
      "Pilih menu di bawah untuk mulai.";

    await ctx.reply(text, {
      parse_mode: "HTML",
      reply_markup: mainMenuKeyboard(),
      disable_web_page_preview: true,
    });

    // Lightweight: keep profile available via logs/debug if needed
    if (profile && ctx.from?.id) {
      // no-op: profile is constructed at runtime, used across commands
    }
  });
}
