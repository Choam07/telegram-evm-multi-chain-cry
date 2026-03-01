import { chainPickerKeyboard } from "../lib/ui.js";
import { SUPPORTED_CHAIN_KEYS } from "../lib/chains.js";

export default function register(bot) {
  bot.command("chain", async (ctx) => {
    const text =
      "<b>Pilih chain default</b>\n\n" +
      "Chain yang didukung: <code>" + SUPPORTED_CHAIN_KEYS.join(", ") + "</code>\n" +
      "Pilih salah satu tombol di bawah.";

    await ctx.reply(text, {
      parse_mode: "HTML",
      reply_markup: chainPickerKeyboard("chain:set"),
      disable_web_page_preview: true,
    });
  });
}
