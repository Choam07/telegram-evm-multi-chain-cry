import { cfg } from "./config.js";

export const CHAINS = {
  ethereum: {
    key: "ethereum",
    label: "Ethereum",
    chainId: 1,
    rpcEnv: "EVM_RPC_ETHEREUM",
    rpcUrl: cfg.EVM_RPC_ETHEREUM,
    explorerBase: "https://etherscan.io",
    explorerApiBase: "https://api.etherscan.io/api",
    explorerKeyEnv: "BLOCK_EXPLORER_API_KEY_ETHEREUM",
    explorerApiKey: cfg.BLOCK_EXPLORER_API_KEY_ETHEREUM,
    coingeckoPlatformId: "ethereum",
  },
  bsc: {
    key: "bsc",
    label: "BSC",
    chainId: 56,
    rpcEnv: "EVM_RPC_BSC",
    rpcUrl: cfg.EVM_RPC_BSC,
    explorerBase: "https://bscscan.com",
    explorerApiBase: "https://api.bscscan.com/api",
    explorerKeyEnv: "BLOCK_EXPLORER_API_KEY_BSC",
    explorerApiKey: cfg.BLOCK_EXPLORER_API_KEY_BSC,
    coingeckoPlatformId: "binance-smart-chain",
  },
  polygon: {
    key: "polygon",
    label: "Polygon",
    chainId: 137,
    rpcEnv: "EVM_RPC_POLYGON",
    rpcUrl: cfg.EVM_RPC_POLYGON,
    explorerBase: "https://polygonscan.com",
    explorerApiBase: "https://api.polygonscan.com/api",
    explorerKeyEnv: "BLOCK_EXPLORER_API_KEY_POLYGON",
    explorerApiKey: cfg.BLOCK_EXPLORER_API_KEY_POLYGON,
    coingeckoPlatformId: "polygon-pos",
  },
  arbitrum: {
    key: "arbitrum",
    label: "Arbitrum",
    chainId: 42161,
    rpcEnv: "EVM_RPC_ARBITRUM",
    rpcUrl: cfg.EVM_RPC_ARBITRUM,
    explorerBase: "https://arbiscan.io",
    explorerApiBase: "https://api.arbiscan.io/api",
    explorerKeyEnv: "BLOCK_EXPLORER_API_KEY_ARBITRUM",
    explorerApiKey: cfg.BLOCK_EXPLORER_API_KEY_ARBITRUM,
    coingeckoPlatformId: "arbitrum-one",
  },
  optimism: {
    key: "optimism",
    label: "Optimism",
    chainId: 10,
    rpcEnv: "EVM_RPC_OPTIMISM",
    rpcUrl: cfg.EVM_RPC_OPTIMISM,
    explorerBase: "https://optimistic.etherscan.io",
    explorerApiBase: "https://api-optimistic.etherscan.io/api",
    explorerKeyEnv: "BLOCK_EXPLORER_API_KEY_OPTIMISM",
    explorerApiKey: cfg.BLOCK_EXPLORER_API_KEY_OPTIMISM,
    coingeckoPlatformId: "optimistic-ethereum",
  },
  base: {
    key: "base",
    label: "Base",
    chainId: 8453,
    rpcEnv: "EVM_RPC_BASE",
    rpcUrl: cfg.EVM_RPC_BASE,
    explorerBase: "https://basescan.org",
    explorerApiBase: "https://api.basescan.org/api",
    explorerKeyEnv: "BLOCK_EXPLORER_API_KEY_BASE",
    explorerApiKey: cfg.BLOCK_EXPLORER_API_KEY_BASE,
    coingeckoPlatformId: "base",
  },
  avalanche: {
    key: "avalanche",
    label: "Avalanche",
    chainId: 43114,
    rpcEnv: "EVM_RPC_AVALANCHE",
    rpcUrl: cfg.EVM_RPC_AVALANCHE,
    explorerBase: "https://snowtrace.io",
    explorerApiBase: "https://api.snowtrace.io/api",
    explorerKeyEnv: "BLOCK_EXPLORER_API_KEY_AVALANCHE",
    explorerApiKey: cfg.BLOCK_EXPLORER_API_KEY_AVALANCHE,
    coingeckoPlatformId: "avalanche",
  },
};

export const SUPPORTED_CHAIN_KEYS = Object.keys(CHAINS);

export function parseChainKey(input) {
  const s = String(input || "").trim().toLowerCase();
  if (!s) return "";
  if (s === "eth") return "ethereum";
  if (s === "avax") return "avalanche";
  if (s === "matic") return "polygon";
  return CHAINS[s] ? s : "";
}

export function explorerAddressUrl(chainKey, address) {
  const c = CHAINS[chainKey];
  if (!c) return "";
  return c.explorerBase + "/address/" + address;
}

export function explorerTxUrl(chainKey, txHash) {
  const c = CHAINS[chainKey];
  if (!c) return "";
  return c.explorerBase + "/tx/" + txHash;
}
