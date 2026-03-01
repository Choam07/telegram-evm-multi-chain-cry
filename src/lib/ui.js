import { InlineKeyboard } from "grammy";

export function mainMenuKeyboard() {
  const kb = new InlineKeyboard();
  kb.text("🔎 Scan", "menu:scan").text("⛓️ Chain", "menu:chain").row();
  kb.text("💰 Price", "menu:price").text("🧾 Cek Tx", "menu:tx").row();
  kb.text("🧿 Watchlist", "menu:watchlist").text("⚙️ Settings", "menu:settings").row();
  kb.text("❓ Help", "menu:help");
  return kb;
}

export function settingsKeyboard(currentChain) {
  const kb = new InlineKeyboard();
  kb.text("⛓️ Default chain", "settings:chain").text("📄 Tampilan", "settings:view").row();
  kb.text("🌐 Bahasa", "settings:lang").text("⬅️ Menu", "menu:home");
  if (currentChain) kb.row().url("🔗 Explorer", currentChain);
  return kb;
}

export function chainPickerKeyboard(prefix = "chain:set") {
  const kb = new InlineKeyboard();
  kb.text("Ethereum", prefix + ":ethereum").text("BSC", prefix + ":bsc").row();
  kb.text("Polygon", prefix + ":polygon").text("Arbitrum", prefix + ":arbitrum").row();
  kb.text("Optimism", prefix + ":optimism").text("Base", prefix + ":base").row();
  kb.text("Avalanche", prefix + ":avalanche").row();
  kb.text("⬅️ Menu", "menu:home");
  return kb;
}
