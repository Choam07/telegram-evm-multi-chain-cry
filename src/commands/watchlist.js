import { InlineKeyboard } from "grammy";
import { cfg } from "../lib/config.js";
import { listWatches } from "../services/watchesStore.js";
import { CHAINS, explorerAddressUrl } from "../lib/chains.js";

export default function register(bot) {
  bot.command("watchlist", async (ctx) => {
    const items = await listWatches({ mongoUri: cfg.MONGODB_URI, platform: "telegram", userId: ctx.from?.id });

    if (!items.length) {
      return ctx.reply("<b>Watchlist kosong</b>\nTambah dengan: <code>/watch 0x... bsc tx_count_change</code>", {
        parse_mode: "HTML",
      });
    }

    const top = items.slice(0, 10);
    let text = "<b>Watchlist</b>\n\n";

    const kb = new InlineKeyboard();

    for (const w of top) {
      const chain = CHAINS[w.chain];
      text +=
        "Chain: <b>" + (chain?.label || w.chain) + "</b>\n" +
        "Address: <code>" + w.address + "</code>\n" +
        "Rule: <code>" + w.rule + "</code>\n\n";

      kb.text("🗑️ Remove " + (chain?.label || w.chain), "watch:remove:" + w.address).row();
      kb.url("🔗 Explorer", explorerAddressUrl(w.chain, w.address)).row();
    }

    kb.text("⬅️ Menu", "menu:home");

    await ctx.reply(text.trim(), {
      parse_mode: "HTML",
      reply_markup: kb,
      disable_web_page_preview: true,
    });
  });
}
