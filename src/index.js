const log = {
  info:  (...a) => console.log(...a),
  warn:  (...a) => console.warn(...a),
  error: (...a) => console.error(...a),
};

import "dotenv/config";

import { run } from "@grammyjs/runner";
import { cfg } from "./lib/config.js";
import { createBot } from "./bot.js";

import { safeErr } from "./lib/safeErr.js";
import { startWatchPoller } from "./services/poller.js";
import { CHAINS } from "./lib/chains.js";

process.on("unhandledRejection", (r) => {
  console.error("UnhandledRejection:", r);
  process.exit(1);
});
process.on("uncaughtException", (e) => {
  console.error("UncaughtException:", e);
  process.exit(1);
});

function presenceBool(v) {
  return !!(String(v || "").trim());
}

async function boot() {
  log.info("boot start", {
    node: process.version,
    env: process.env.NODE_ENV || "",
    tokenSet: presenceBool(cfg.TELEGRAM_BOT_TOKEN),
    mongoSet: presenceBool(cfg.MONGODB_URI),
    rpc: Object.fromEntries(Object.entries(CHAINS).map(([k, c]) => [k, presenceBool(c.rpcUrl)])),
    explorerKey: Object.fromEntries(Object.entries(CHAINS).map(([k, c]) => [k, presenceBool(c.explorerApiKey)])),
  });

  if (!cfg.TELEGRAM_BOT_TOKEN) {
    console.error("TELEGRAM_BOT_TOKEN is required. Set it in env and redeploy.");
    process.exit(1);
  }

  const bot = createBot(cfg.TELEGRAM_BOT_TOKEN);

  try {
    await bot.api.deleteWebhook({ drop_pending_updates: true });
  } catch (e) {
    log.warn("deleteWebhook failed", { err: safeErr(e) });
  }

  // init botInfo for mention rules / ctx.me
  try {
    await bot.init();
  } catch (e) {
    log.warn("bot init failed", { err: safeErr(e) });
  }

  // Telegram command menu
  try {
    await bot.api.setMyCommands([
      { command: "start", description: "Menu utama" },
      { command: "help", description: "Bantuan" },
      { command: "chain", description: "Pilih chain default" },
      { command: "scan", description: "Scan token/contract" },
      { command: "price", description: "Cek harga token" },
      { command: "tx", description: "Cek transaksi" },
      { command: "watch", description: "Tambah watch" },
      { command: "unwatch", description: "Hapus watch" },
      { command: "watchlist", description: "Lihat watchlist" },
      { command: "settings", description: "Pengaturan" }
    ]);
  } catch (e) {
    log.warn("setMyCommands failed", { err: safeErr(e) });
  }

  // Runner with concurrency=1 (safe for slow calls)
  let backoffMs = 2000;
  const maxBackoffMs = 20000;
  let runner = null;

  const startRunner = async () => {
    try {
      runner = run(bot, { concurrency: 1 });
      log.info("polling started", {});
      backoffMs = 2000;
    } catch (e) {
      const msg = safeErr(e);
      log.error("polling start failed", { err: msg });

      // Telegram 409 conflict: retry with backoff
      if (String(msg || "").includes("409")) {
        await new Promise((r) => setTimeout(r, backoffMs));
        backoffMs = Math.min(maxBackoffMs, Math.round(backoffMs * 2.5));
        return startRunner();
      }
      throw e;
    }
  };

  await startRunner();

  // Start poller (single loop, same process)
  startWatchPoller({ bot, mongoUri: cfg.MONGODB_URI });
}

boot().catch((e) => {
  log.error("boot failed", { err: safeErr(e) });
  process.exit(1);
});
