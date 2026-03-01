const log = {
  info:  (...a) => console.log(...a),
  warn:  (...a) => console.warn(...a),
  error: (...a) => console.error(...a),
};

import { safeErr } from "../lib/safeErr.js";

function buildUrl(base, params) {
  const u = new URL(base);
  for (const [k, v] of Object.entries(params || {})) {
    if (v === undefined || v === null || v === "") continue;
    u.searchParams.set(k, String(v));
  }
  return u.toString();
}

export async function getLatestTxList({ explorerApiBase, apiKey, address }) {
  if (!explorerApiBase || !apiKey) return { ok: false, reason: "EXPLORER_NOT_CONFIGURED", items: [] };

  const url = buildUrl(explorerApiBase, {
    module: "account",
    action: "txlist",
    address,
    startblock: 0,
    endblock: 99999999,
    sort: "desc",
    page: 1,
    offset: 3,
    apikey: apiKey,
  });

  const started = Date.now();
  log.info("explorer txlist start", { hasKey: true });

  try {
    const r = await fetch(url, { headers: { "User-Agent": "EVMScannerBot/1.0" } });
    const json = await r.json().catch(() => null);
    if (!r.ok || !json) {
      const msg = json?.message || "EXPLORER_BAD_RESPONSE";
      log.warn("explorer txlist fail", { ms: Date.now() - started, status: r.status, err: String(msg) });
      return { ok: false, reason: "EXPLORER_BAD_RESPONSE", items: [] };
    }

    const arr = Array.isArray(json.result) ? json.result : [];
    log.info("explorer txlist ok", { ms: Date.now() - started, count: arr.length });

    return {
      ok: true,
      reason: "OK",
      items: arr.slice(0, 3).map((x) => ({
        hash: x.hash,
        from: x.from,
        to: x.to,
        timeStamp: x.timeStamp,
        isError: x.isError,
      })),
    };
  } catch (e) {
    log.error("explorer txlist exception", { ms: Date.now() - started, err: safeErr(e) });
    return { ok: false, reason: "EXPLORER_ERROR", items: [] };
  }
}
