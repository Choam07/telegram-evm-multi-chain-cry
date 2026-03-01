import { cfg } from "../lib/config.js";
import { isEvmAddress } from "../lib/evmValidation.js";
import { removeWatch } from "../services/watchesStore.js";

export default function register(bot) {
  bot.command("unwatch", async (ctx) => {
    const address = String(ctx.match || "").trim();
    if (!isEvmAddress(address)) {
      return ctx.reply("<b>Format:</b> <code>/unwatch 0x...</code>", { parse_mode: "HTML" });
    }

    const r = await removeWatch({ mongoUri: cfg.MONGODB_URI, platform: "telegram", userId: ctx.from?.id, address });
    const note = r.persisted ? "" : "\n\n<i>Catatan: DB tidak dikonfigurasi, perubahan mungkin tidak persisten.</i>";

    await ctx.reply("<b>Unwatch selesai</b>\nAddress: <code>" + address.toLowerCase() + "</code>" + note, {
      parse_mode: "HTML",
    });
  });
}
