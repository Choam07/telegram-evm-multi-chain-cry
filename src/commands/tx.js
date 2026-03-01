import { InlineKeyboard } from "grammy";
import { parseChainKey, CHAINS, explorerTxUrl } from "../lib/chains.js";
import { isTxHash } from "../lib/evmValidation.js";
import { cfg } from "../lib/config.js";
import { getUserSettings } from "../services/usersStore.js";
import { getTransactionByHash, getTransactionReceipt, withRpcRetries } from "../services/rpcClient.js";
import { safeErr } from "../lib/safeErr.js";

export default function register(bot) {
  bot.command("tx", async (ctx) => {
    const parts = String(ctx.match || "").trim().split(/\s+/).filter(Boolean);
    const hash = parts[0] || "";
    const chainArg = parts[1] || "";

    if (!isTxHash(hash)) {
      return ctx.reply("<b>Format tx hash tidak valid</b>\nContoh: <code>/tx 0xHASH arbitrum</code>", {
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
    const explorer = explorerTxUrl(chainKey, hash);

    if (!chain.rpcUrl) {
      const text =
        "<b>RPC belum dikonfigurasi untuk chain ini</b>\n\n" +
        "Chain: <b>" + chain.label + "</b>\n" +
        "Tx: <code>" + hash + "</code>\n\n" +
        "Silakan cek via explorer:";

      return ctx.reply(text, {
        parse_mode: "HTML",
        reply_markup: new InlineKeyboard().url("🔗 Explorer", explorer),
        disable_web_page_preview: true,
      });
    }

    let tx = null;
    let receipt = null;

    try {
      tx = await withRpcRetries(() => getTransactionByHash(chain.rpcUrl, hash), { retries: 1 });
      receipt = await withRpcRetries(() => getTransactionReceipt(chain.rpcUrl, hash), { retries: 1 });
    } catch (e) {
      const text =
        "<b>Gagal mengambil data tx via RPC</b>\n" +
        "Chain: <b>" + chain.label + "</b>\n" +
        "Error: <code>" + safeErr(e) + "</code>\n\n" +
        "Coba cek via explorer:";

      return ctx.reply(text, {
        parse_mode: "HTML",
        reply_markup: new InlineKeyboard().url("🔗 Explorer", explorer),
        disable_web_page_preview: true,
      });
    }

    const pending = !receipt;
    let status = "pending";
    if (receipt?.status === "0x1") status = "success";
    if (receipt?.status === "0x0") status = "revert";

    const blockNumber = receipt?.blockNumber ? Number.parseInt(receipt.blockNumber, 16) : null;
    const gasUsed = receipt?.gasUsed ? Number.parseInt(receipt.gasUsed, 16) : null;

    const text =
      "<b>Tx Check</b>\n\n" +
      "Chain: <b>" + chain.label + "</b>\n" +
      "Tx: <code>" + hash + "</code>\n\n" +
      "Status: <b>" + status + "</b>\n" +
      (blockNumber !== null ? "Block: <b>" + blockNumber + "</b>\n" : "") +
      (tx?.from ? "From: <code>" + tx.from + "</code>\n" : "") +
      (tx?.to ? "To: <code>" + tx.to + "</code>\n" : "") +
      (gasUsed !== null ? "Gas used: <b>" + gasUsed + "</b>\n" : "") +
      (pending ? "\n<i>Receipt belum tersedia (mungkin masih pending).</i>" : "");

    const kb = new InlineKeyboard().url("🔗 Explorer", explorer).row().text("🔎 Scan address", "do:scan:" + chainKey + ":" + (tx?.to || ""));

    await ctx.reply(text, {
      parse_mode: "HTML",
      reply_markup: kb,
      disable_web_page_preview: true,
    });
  });
}
