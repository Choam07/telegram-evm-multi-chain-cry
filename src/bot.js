const log = {
  info:  (...a) => console.log(...a),
  warn:  (...a) => console.warn(...a),
  error: (...a) => console.error(...a),
};

import { Bot } from "grammy";
import { registerCommands } from "./commands/loader.js";

import { safeErr } from "./lib/safeErr.js";
import { mainMenuKeyboard, chainPickerKeyboard, settingsKeyboard } from "./lib/ui.js";
import { cfg } from "./lib/config.js";
import { CHAINS, parseChainKey, explorerAddressUrl } from "./lib/chains.js";
import { upsertUserSettings, getUserSettings } from "./services/usersStore.js";
import { removeWatch } from "./services/watchesStore.js";

export function createBot(token) {
  const bot = new Bot(token);

  bot.catch((err) => {
    log.error("bot catch", { err: safeErr(err) });
  });

  // Commands must be registered before any catch-all handler.
  registerCommands(bot);

  // Menu callbacks
  bot.on("callback_query:data", async (ctx) => {
    const data = String(ctx.callbackQuery?.data || "");

    try {
      if (data === "menu:home") {
        await ctx.answerCallbackQuery();
        return ctx.editMessageText(
          "<b>Menu</b>\nPilih fitur:",
          { parse_mode: "HTML", reply_markup: mainMenuKeyboard(), disable_web_page_preview: true }
        ).catch(async () => {
          await ctx.reply("<b>Menu</b>\nPilih fitur:", { parse_mode: "HTML", reply_markup: mainMenuKeyboard() });
        });
      }

      if (data === "menu:help") {
        await ctx.answerCallbackQuery();
        return ctx.reply("Ketik /help untuk panduan lengkap.");
      }

      if (data === "menu:scan") {
        await ctx.answerCallbackQuery();
        return ctx.reply("Kirim: <code>/scan 0x... ethereum</code>", { parse_mode: "HTML" });
      }

      if (data === "menu:price") {
        await ctx.answerCallbackQuery();
        return ctx.reply("Kirim: <code>/price pepe ethereum</code>", { parse_mode: "HTML" });
      }

      if (data === "menu:tx") {
        await ctx.answerCallbackQuery();
        return ctx.reply("Kirim: <code>/tx 0xHASH arbitrum</code>", { parse_mode: "HTML" });
      }

      if (data === "menu:watchlist") {
        await ctx.answerCallbackQuery();
        return ctx.reply("Ketik /watchlist untuk melihat daftar watch.");
      }

      if (data === "menu:settings") {
        await ctx.answerCallbackQuery();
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

        return ctx.editMessageText(text, {
          parse_mode: "HTML",
          reply_markup: settingsKeyboard(""),
          disable_web_page_preview: true,
        }).catch(async () => {
          await ctx.reply(text, { parse_mode: "HTML", reply_markup: settingsKeyboard("") });
        });
      }

      if (data === "menu:chain") {
        await ctx.answerCallbackQuery();
        const text = "<b>Pilih chain default</b>\nPilih salah satu:";
        return ctx.editMessageText(text, {
          parse_mode: "HTML",
          reply_markup: chainPickerKeyboard("chain:set"),
          disable_web_page_preview: true,
        }).catch(async () => {
          await ctx.reply(text, { parse_mode: "HTML", reply_markup: chainPickerKeyboard("chain:set") });
        });
      }

      if (data.startsWith("chain:set:")) {
        await ctx.answerCallbackQuery();
        const chainKey = parseChainKey(data.split(":").slice(2).join(":"));
        if (!chainKey) return;

        const r = await upsertUserSettings({
          mongoUri: cfg.MONGODB_URI,
          platform: "telegram",
          userId: ctx.from?.id,
          patch: { defaultChain: chainKey },
        });

        const note = r.persisted ? "Tersimpan." : "Tersimpan sementara (DB belum dikonfigurasi).";
        const text =
          "<b>Default chain diubah</b>\n" +
          "Sekarang: <b>" + CHAINS[chainKey].label + "</b>\n\n" +
          "<i>" + note + "</i>";

        return ctx.editMessageText(text, {
          parse_mode: "HTML",
          reply_markup: mainMenuKeyboard(),
          disable_web_page_preview: true,
        }).catch(async () => {
          await ctx.reply(text, { parse_mode: "HTML", reply_markup: mainMenuKeyboard() });
        });
      }

      if (data.startsWith("watch:remove:")) {
        await ctx.answerCallbackQuery();
        const address = String(data.split(":").slice(2).join(":"));
        await removeWatch({ mongoUri: cfg.MONGODB_URI, platform: "telegram", userId: ctx.from?.id, address });
        return ctx.reply("Removed: <code>" + address.toLowerCase() + "</code>", { parse_mode: "HTML" });
      }

      if (data.startsWith("do:scan:")) {
        await ctx.answerCallbackQuery();
        const [, , chainKey, address] = data.split(":");
        if (!chainKey || !address) return;
        const explorer = explorerAddressUrl(chainKey, address);
        return ctx.reply(
          "Kirim: <code>/scan " + address + " " + chainKey + "</code>\n\nExplorer: " + explorer,
          { parse_mode: "HTML", disable_web_page_preview: true }
        );
      }
    } catch (e) {
      log.error("callback handler failed", { err: safeErr(e), data });
      try {
        await ctx.answerCallbackQuery({ text: "Terjadi error. Coba lagi." });
      } catch {}
    }
  });

  return bot;
}
