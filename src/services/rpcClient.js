const log = {
  info:  (...a) => console.log(...a),
  warn:  (...a) => console.warn(...a),
  error: (...a) => console.error(...a),
};

import { safeErr } from "../lib/safeErr.js";

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function rpcCall(url, method, params, { timeoutMs = 15_000 } = {}) {
  const started = Date.now();
  log.info("rpc call start", { method, hasUrl: !!url });

  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);

  try {
    const r = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params: params || [] }),
      signal: ctrl.signal,
    });

    const json = await r.json().catch(() => null);
    if (!r.ok || !json) {
      const msg = json?.error?.message || json?.message || "RPC_BAD_RESPONSE";
      log.warn("rpc call fail", { method, ms: Date.now() - started, status: r.status, err: String(msg) });
      throw new Error(String(msg));
    }
    if (json.error) {
      const msg = json.error.message || "RPC_ERROR";
      log.warn("rpc call error", { method, ms: Date.now() - started, err: String(msg) });
      throw new Error(String(msg));
    }

    log.info("rpc call ok", { method, ms: Date.now() - started });
    return json.result;
  } catch (e) {
    const msg = e?.name === "AbortError" ? "RPC_TIMEOUT" : safeErr(e);
    log.error("rpc call exception", { method, ms: Date.now() - started, err: msg });
    throw new Error(msg);
  } finally {
    clearTimeout(t);
  }
}

export async function getLatestBlockNumber(rpcUrl) {
  const hex = await rpcCall(rpcUrl, "eth_blockNumber", []);
  return Number.parseInt(String(hex || "0"), 16);
}

export async function getTransactionReceipt(rpcUrl, txHash) {
  return rpcCall(rpcUrl, "eth_getTransactionReceipt", [txHash]);
}

export async function getTransactionByHash(rpcUrl, txHash) {
  return rpcCall(rpcUrl, "eth_getTransactionByHash", [txHash]);
}

export async function getCode(rpcUrl, address) {
  return rpcCall(rpcUrl, "eth_getCode", [address, "latest"]);
}

export async function ethCall(rpcUrl, to, data) {
  return rpcCall(rpcUrl, "eth_call", [{ to, data }, "latest"]);
}

export async function getTxCount(rpcUrl, address) {
  const hex = await rpcCall(rpcUrl, "eth_getTransactionCount", [address, "latest"]);
  return Number.parseInt(String(hex || "0"), 16);
}

export async function withRpcRetries(fn, { retries = 2 } = {}) {
  let attempt = 0;
  while (true) {
    attempt++;
    try {
      return await fn();
    } catch (e) {
      if (attempt > retries) throw e;
      await sleep(400 * attempt);
    }
  }
}
