import { cfg } from "../lib/config.js";
import { isEvmAddress } from "../lib/evmValidation.js";
import { parseChainKey, CHAINS } from "../lib/chains.js";
import { getUserSettings } from "../services/usersStore.js";
import { addWatch, supportedWatchRules } from "../services/watchesStore.js";

export default function register(bot) {
  bot.command("watch", async (ctx) => {
    const parts = String(ctx.match || "").trim().split(/\s+/).filter(Boolean);
    const address = parts[0] || "";
    const chainArg = parts[1] || "";
    const ruleArg = parts[2] || "tx_count_change";

    if (!isEvmAddress(address)) {
      return ctx.reply("<b>Format:</b> <code>/watch 0x... bsc tx_count_change</code>", { parse_mode: "HTML" });
    }

    const supported = supportedWatchRules();
    if (!supported.includes(ruleArg)) {
      return ctx.reply(
        "<b>Rule tidak didukung</b>\n\nRule yang tersedia: <code>" + supported.join(", ") + "</code>",
        { parse_mode: "HTML" }
      );
    }

    let chainKey = parseChainKey(chainArg);
    if (!chainKey) {
      const u = await getUserSettings({ mongoUri: cfg.MONGODB_URI, platform: "telegram", userId: ctx.from?.id });
      chainKey = String(u?.defaultChain || "ethereum");
      if (!CHAINS[chainKey]) chainKey = "ethereum";
    }

    const r = await addWatch({
      mongoUri: cfg.MONGODB_URI,
      platform: "telegram",
      userId: ctx.from?.id,
      chatId: ctx.chat?.id,
      address,
      chain: chainKey,
      rule: ruleArg,
    });

    const note = r.persisted ? "Tersimpan." : "Tersimpan sementara (DB belum dikonfigurasi).";

    await ctx.reply(
      "<b>Watch ditambahkan</b>\nChain: <b>" + CHAINS[chainKey].label + "</b>\nAddress: <code>" + address.toLowerCase() + "</code>\nRule: <code>" + ruleArg + "</code>\n\n<i>" + note + "</i>",
      { parse_mode: "HTML" }
    );
  });
}
