const log = {
  info:  (...a) => console.log(...a),
  warn:  (...a) => console.warn(...a),
  error: (...a) => console.error(...a),
};

import { parseChainKey, CHAINS, explorerAddressUrl } from "../lib/chains.js";
import { isEvmAddress, shortHex } from "../lib/evmValidation.js";
import { cfg } from "../lib/config.js";
import { getUserSettings } from "../services/usersStore.js";
import { getCode, withRpcRetries } from "../services/rpcClient.js";
import { tryReadErc20Meta } from "../services/erc20.js";
import { getLatestTxList } from "../services/explorerClient.js";
import { safeErr } from "../lib/safeErr.js";

import { InlineKeyboard } from "grammy";

export default function register(bot) {
  bot.command("scan", async (ctx) => {
    const parts = String(ctx.match || "").trim().split(/\s+/).filter(Boolean);
    const address = parts[0] || "";
    const chainArg = parts[1] || "";

    if (!isEvmAddress(address)) {
      return ctx.reply(
        "<b>Format address tidak valid</b>\nKirim seperti: <code>/scan 0x1234...abcd ethereum</code>",
        { parse_mode: "HTML" }
      );
    }

    let chainKey = parseChainKey(chainArg);
    if (!chainKey) {
      const u = await getUserSettings({ mongoUri: cfg.MONGODB_URI, platform: "telegram", userId: ctx.from?.id });
      chainKey = String(u?.defaultChain || "ethereum");
      if (!CHAINS[chainKey]) chainKey = "ethereum";
    }

    const chain = CHAINS[chainKey];
    const explorer = explorerAddressUrl(chainKey, address);

    let rpcNote = "";
    let meta = { name: "", symbol: "", decimals: null, totalSupply: null };
    let codeLen = 0;

    if (chain.rpcUrl) {
      try {
        const code = await withRpcRetries(() => getCode(chain.rpcUrl, address), { retries: 1 });
        codeLen = String(code || "").length;
        meta = await tryReadErc20Meta(chain.rpcUrl, address);
      } catch (e) {
        rpcNote = "RPC error: " + safeErr(e);
      }
    } else {
      rpcNote = "RPC untuk chain ini belum dikonfigurasi (" + chain.rpcEnv + ").";
    }

    let explorerExtra = "";
    if (chain.explorerApiKey && chain.explorerApiBase) {
      const tx = await getLatestTxList({ explorerApiBase: chain.explorerApiBase, apiKey: chain.explorerApiKey, address });
      if (tx.ok && tx.items.length) {
        const line = tx.items
          .map((t) => shortHex(t.hash) + " " + (t.isError === "1" ? "(revert)" : ""))
          .join("\n");
        explorerExtra = "\n\n<b>Tx terbaru (explorer)</b>\n<code>" + line + "</code>";
      }
    } else {
      explorerExtra = "\n\n<i>Explorer API key tidak diset, ringkasan tx/holders nonaktif.</i>";
    }

    const isContract = codeLen > 2;

    const text =
      "<b>Hasil Scan</b>\n\n" +
      "Chain: <b>" + chain.label + "</b>\n" +
      "Address: <code>" + address + "</code>\n" +
      "Tipe: <b>" + (isContract ? "Contract" : "EOA / Unknown") + "</b>\n" +
      "\n" +
      "<b>ERC-20 (jika tersedia)</b>\n" +
      "Name: <code>" + (meta.name || "-") + "</code>\n" +
      "Symbol: <code>" + (meta.symbol || "-") + "</code>\n" +
      "Decimals: <code>" + (meta.decimals ?? "-") + "</code>\n" +
      "TotalSupply: <code>" + (meta.totalSupply ?? "-") + "</code>\n" +
      (rpcNote ? "\n<i>" + rpcNote + "</i>" : "") +
      explorerExtra;

    const kb = new InlineKeyboard()
      .url("🔗 Explorer", explorer)
      .row()
      .text("⛓️ Ganti chain", "menu:chain")
      .text("🔎 Scan lagi", "menu:scan");

    log.info("scan reply", { chain: chainKey, hasRpc: !!chain.rpcUrl, hasExplorerKey: !!chain.explorerApiKey });

    await ctx.reply(text, {
      parse_mode: "HTML",
      reply_markup: kb,
      disable_web_page_preview: true,
    });
  });
}
