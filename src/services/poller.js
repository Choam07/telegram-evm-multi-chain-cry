const log = {
  info:  (...a) => console.log(...a),
  warn:  (...a) => console.warn(...a),
  error: (...a) => console.error(...a),
};

import { cfg } from "../lib/config.js";

import { safeErr } from "../lib/safeErr.js";
import { CHAINS, explorerAddressUrl } from "../lib/chains.js";
import { listWatches, updateWatchLastSeen } from "./watchesStore.js";
import { getLatestBlockNumber, getTxCount, withRpcRetries } from "./rpcClient.js";

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

let _running = false;

export function startWatchPoller({ bot, mongoUri }) {
  if (_running) return;
  _running = true;

  const intervalMs = Number(cfg.WATCH_POLL_INTERVAL_MS || 90_000);
  log.info("poller start", { intervalMs });

  let cycle = 0;
  let lastMemLog = 0;

  (async () => {
    while (_running) {
      cycle++;
      const started = Date.now();
      log.info("poller cycle", { cycle });

      try {
        await runCycle({ bot, mongoUri });
      } catch (e) {
        log.error("poller cycle error", { cycle, err: safeErr(e) });
      }

      const now = Date.now();
      if (now - lastMemLog > 60_000) {
        lastMemLog = now;
        const m = process.memoryUsage();
        console.log(
          "[mem]",
          JSON.stringify({ rssMB: Math.round(m.rss / 1e6), heapUsedMB: Math.round(m.heapUsed / 1e6) })
        );
      }

      const elapsed = Date.now() - started;
      const wait = Math.max(1_000, intervalMs - elapsed);
      await sleep(wait);
    }
  })().catch((e) => {
    log.error("poller fatal", { err: safeErr(e) });
  });
}

async function runCycle({ bot, mongoUri }) {
  // Strategy sederhana: ambil watches per user dengan limit kecil
  // Note: untuk skala besar, ini perlu pagination/streaming.
  const platform = "telegram";

  // DB mode: list semua watches (sederhana untuk v1)
  // In-memory fallback: listWatches tetap jalan karena store menyimpan per user.
  // Kalau DB ada, kita ambil semua watches dari collection langsung agar tidak perlu iter user.

  let all = [];
  const db = await (await import("../lib/db.js")).getDb(mongoUri);
  if (db) {
    try {
      all = await db.collection("watches").find({ platform }).sort({ createdAt: -1 }).limit(500).toArray();
    } catch (e) {
      log.error("poller db read watches failed", { col: "watches", op: "find", err: safeErr(e) });
      return;
    }
  } else {
    // No DB: can't iterate all users reliably, so we skip polling to avoid false promises.
    // Users still can use /scan,/tx,/price.
    return;
  }

  for (const w of all) {
    const chain = CHAINS[w.chain];
    if (!chain) continue;

    if (w.rule !== "tx_count_change") continue;

    const rpcUrl = chain.rpcUrl;
    if (!rpcUrl) continue;

    const chatId = w.chatId;
    if (!chatId) continue;

    try {
      const latestBlock = await withRpcRetries(() => getLatestBlockNumber(rpcUrl), { retries: 1 });
      const txCount = await withRpcRetries(() => getTxCount(rpcUrl, w.address), { retries: 1 });

      const prev = w.lastSeen || {};
      const prevTxCount = typeof prev.lastTxCount === "number" ? prev.lastTxCount : null;

      const changed = prevTxCount !== null && txCount > prevTxCount;

      if (changed) {
        const explorer = explorerAddressUrl(w.chain, w.address);
        const text =
          "<b>🔔 Activity terdeteksi</b>\n" +
          "Chain: <b>" + chain.label + "</b>\n" +
          "Address: <code>" + w.address + "</code>\n" +
          "txCount: <b>" + prevTxCount + "</b> → <b>" + txCount + "</b>\n" +
          "Block: <b>" + latestBlock + "</b>\n";

        const kb = {
          inline_keyboard: [
            [
              { text: "🔎 Scan sekarang", callback_data: "do:scan:" + w.chain + ":" + w.address },
              { text: "🔗 Explorer", url: explorer },
            ],
          ],
        };

        await bot.api.sendMessage(chatId, text, { parse_mode: "HTML", reply_markup: kb, disable_web_page_preview: true });
      }

      await updateWatchLastSeen({
        mongoUri,
        platform,
        userId: w.userId,
        watchId: w._id,
        patch: { lastSeen: { latestBlock, lastTxCount: txCount } },
      });
    } catch (e) {
      log.error("poller watch check failed", { chain: w.chain, err: safeErr(e) });
    }
  }
}
