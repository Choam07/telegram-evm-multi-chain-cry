import "dotenv/config";

const toBool = (v, def = false) => {
  const s = String(v ?? "").trim().toLowerCase();
  if (!s) return def;
  if (s === "1" || s === "true" || s === "yes" || s === "on") return true;
  if (s === "0" || s === "false" || s === "no" || s === "off") return false;
  return def;
};

export const cfg = {
  TELEGRAM_BOT_TOKEN: process.env.TELEGRAM_BOT_TOKEN,
  MONGODB_URI: process.env.MONGODB_URI || "",

  // Poller
  WATCH_POLL_INTERVAL_MS: Number(process.env.WATCH_POLL_INTERVAL_MS || 90_000),

  // RPC per chain (optional)
  EVM_RPC_ETHEREUM: process.env.EVM_RPC_ETHEREUM || "",
  EVM_RPC_BSC: process.env.EVM_RPC_BSC || "",
  EVM_RPC_POLYGON: process.env.EVM_RPC_POLYGON || "",
  EVM_RPC_ARBITRUM: process.env.EVM_RPC_ARBITRUM || "",
  EVM_RPC_OPTIMISM: process.env.EVM_RPC_OPTIMISM || "",
  EVM_RPC_BASE: process.env.EVM_RPC_BASE || "",
  EVM_RPC_AVALANCHE: process.env.EVM_RPC_AVALANCHE || "",

  // Explorer API keys (optional)
  BLOCK_EXPLORER_API_KEY_ETHEREUM: process.env.BLOCK_EXPLORER_API_KEY_ETHEREUM || "",
  BLOCK_EXPLORER_API_KEY_BSC: process.env.BLOCK_EXPLORER_API_KEY_BSC || "",
  BLOCK_EXPLORER_API_KEY_POLYGON: process.env.BLOCK_EXPLORER_API_KEY_POLYGON || "",
  BLOCK_EXPLORER_API_KEY_ARBITRUM: process.env.BLOCK_EXPLORER_API_KEY_ARBITRUM || "",
  BLOCK_EXPLORER_API_KEY_OPTIMISM: process.env.BLOCK_EXPLORER_API_KEY_OPTIMISM || "",
  BLOCK_EXPLORER_API_KEY_BASE: process.env.BLOCK_EXPLORER_API_KEY_BASE || "",
  BLOCK_EXPLORER_API_KEY_AVALANCHE: process.env.BLOCK_EXPLORER_API_KEY_AVALANCHE || "",

  // UI/feature flags
  DEFAULT_LANGUAGE: String(process.env.DEFAULT_LANGUAGE || "id"),
  NATURAL_CHAT_MODE: toBool(process.env.NATURAL_CHAT_MODE, false),
};
