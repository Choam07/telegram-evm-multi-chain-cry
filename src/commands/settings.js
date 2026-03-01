import { cfg } from "../lib/config.js";
import { settingsKeyboard } from "../lib/ui.js";
import { getUserSettings } from "../services/usersStore.js";
import { CHAINS } from "../lib/chains.js";

export default function register(bot) {
  bot.command("settings", async (ctx) => {
    const u = await getUserSettings({ mongoUri: cfg.MONGODB_URI, platform: "telegram", userId: ctx.from?.id });
    const defChain = String(u?.defaultChain || "ethereum");
    const viewMode = String(u?.viewMode || "ringkas");
    const lang = String(u?.lang || "id");

    const text =
      "<b>Settings</b>\n\n" +
      "Default chain: <b>" + (CHAINS[defChain]?.label || defChain) + "</b>\n" +
      "Tampilan: <b>" + viewMode + "</b>\n" +
      "Bahasa: <b>" + lang + "</b>\n\n" +
      "Pilih menu di bawah.";

    await ctx.reply(text, {
      parse_mode: "HTML",
      reply_markup: settingsKeyboard(""),
    });
  });
}
