import { parseChainKey, CHAINS } from "../lib/chains.js";
import { isEvmAddress } from "../lib/evmValidation.js";
import { cfg } from "../lib/config.js";
import { getUserSettings } from "../services/usersStore.js";
import { getPriceBySymbol, getPriceByTokenAddress } from "../services/coingecko.js";
import { mainMenuKeyboard } from "../lib/ui.js";

export default function register(bot) {
  bot.command("price", async (ctx) => {
    const parts = String(ctx.match || "").trim().split(/\s+/).filter(Boolean);
    const q = parts[0] || "";
    const chainArg = parts[1] || "";

    if (!q) {
      return ctx.reply("<b>Format:</b> <code>/price pepe ethereum</code> atau <code>/price 0x... arbitrum</code>", {
        parse_mode: "HTML",
      });
    }

    let chainKey = parseChainKey(chainArg);
    if (!chainKey) {
      const u = await getUserSettings({ mongoUri: cfg.MONGODB_URI, platform: "telegram", userId: ctx.from?.id });
      chainKey = String(u?.defaultChain || "ethereum");
      if (!CHAINS[chainKey]) chainKey = "ethereum";
    }

    const chain = CHAINS[chainKey];

    if (isEvmAddress(q)) {
      const r = await getPriceByTokenAddress({ platformId: chain.coingeckoPlatformId, address: q });
      if (!r.ok) {
        const msg =
          "<b>Gagal resolve price dari address</b>\n\n" +
          "Pastikan token terdaftar di CoinGecko untuk chain <b>" +
          chain.label +
          "</b>.\n" +
          "Kamu juga bisa coba dengan symbol: <code>/price pepe</code>.";
        return ctx.reply(msg, { parse_mode: "HTML", reply_markup: mainMenuKeyboard() });
      }

      const text =
        "<b>Price</b>\n" +
        "Chain: <b>" + chain.label + "</b>\n" +
        "Address: <code>" + q.toLowerCase() + "</code>\n\n" +
        "USD: <b>" + (r.price ?? "-") + "</b>\n" +
        "24h: <b>" + (typeof r.change24h === "number" ? r.change24h.toFixed(2) + "%" : "-") + "</b>";

      return ctx.reply(text, { parse_mode: "HTML", reply_markup: mainMenuKeyboard() });
    }

    const r = await getPriceBySymbol({ symbol: q });
    if (!r.ok) {
      const msg =
        "<b>CoinGecko tidak bisa mengambil data</b>\n\n" +
        "Coba lagi beberapa saat. Kalau kamu pakai symbol yang umum, coba tambah spesifik atau pakai address token.";
      return ctx.reply(msg, { parse_mode: "HTML", reply_markup: mainMenuKeyboard() });
    }

    const text =
      "<b>Price</b>\n" +
      "Token: <b>" + (r.name || "-") + "</b> (<code>" + (r.symbol || "-") + "</code>)\n\n" +
      "USD: <b>" + (r.price ?? "-") + "</b>\n" +
      "24h: <b>" + (typeof r.change24h === "number" ? r.change24h.toFixed(2) + "%" : "-") + "</b>";

    await ctx.reply(text, { parse_mode: "HTML", reply_markup: mainMenuKeyboard() });
  });
}
