const log = {
  info:  (...a) => console.log(...a),
  warn:  (...a) => console.warn(...a),
  error: (...a) => console.error(...a),
};

import { safeErr } from "../lib/safeErr.js";

const CG = "https://api.coingecko.com/api/v3";

function clampStr(s, max = 120) {
  return String(s || "").trim().slice(0, max);
}

export async function getPriceBySymbol({ symbol, currency = "usd" }) {
  const q = clampStr(symbol).toLowerCase();
  if (!q) return { ok: false, reason: "EMPTY" };

  // Approach: search -> take best match -> simple/price
  const started = Date.now();
  log.info("coingecko search start", { q });

  try {
    const r1 = await fetch(CG + "/search?query=" + encodeURIComponent(q), { headers: { "User-Agent": "EVMScannerBot/1.0" } });
    const j1 = await r1.json().catch(() => null);
    if (!r1.ok || !j1) {
      log.warn("coingecko search fail", { status: r1.status, ms: Date.now() - started });
      return { ok: false, reason: "SEARCH_FAIL" };
    }

    const coins = Array.isArray(j1.coins) ? j1.coins : [];
    const coin = coins[0];
    if (!coin?.id) return { ok: false, reason: "NOT_FOUND" };

    log.info("coingecko price start", { id: coin.id });
    const r2 = await fetch(
      CG + "/simple/price?ids=" + encodeURIComponent(coin.id) + "&vs_currencies=" + encodeURIComponent(currency) + "&include_24hr_change=true",
      { headers: { "User-Agent": "EVMScannerBot/1.0" } }
    );
    const j2 = await r2.json().catch(() => null);
    if (!r2.ok || !j2) {
      log.warn("coingecko price fail", { status: r2.status });
      return { ok: false, reason: "PRICE_FAIL" };
    }

    const p = j2?.[coin.id]?.[currency];
    const ch = j2?.[coin.id]?.[currency + "_24h_change"];
    log.info("coingecko price ok", { ms: Date.now() - started });

    return { ok: true, id: coin.id, symbol: coin.symbol, name: coin.name, price: p, change24h: ch };
  } catch (e) {
    log.error("coingecko exception", { err: safeErr(e), ms: Date.now() - started });
    return { ok: false, reason: "ERROR" };
  }
}

export async function getPriceByTokenAddress({ platformId, address, currency = "usd" }) {
  const started = Date.now();
  const a = clampStr(address, 80).toLowerCase();
  if (!platformId || !a) return { ok: false, reason: "EMPTY" };

  log.info("coingecko token_price start", { platformId });

  try {
    const url =
      CG +
      "/simple/token_price/" +
      encodeURIComponent(platformId) +
      "?contract_addresses=" +
      encodeURIComponent(a) +
      "&vs_currencies=" +
      encodeURIComponent(currency) +
      "&include_24hr_change=true";

    const r = await fetch(url, { headers: { "User-Agent": "EVMScannerBot/1.0" } });
    const j = await r.json().catch(() => null);

    if (!r.ok || !j) {
      log.warn("coingecko token_price fail", { status: r.status, ms: Date.now() - started });
      return { ok: false, reason: "TOKEN_PRICE_FAIL" };
    }

    const entry = j?.[a];
    if (!entry) return { ok: false, reason: "NOT_FOUND" };

    const p = entry?.[currency];
    const ch = entry?.[currency + "_24h_change"];
    log.info("coingecko token_price ok", { ms: Date.now() - started });

    return { ok: true, price: p, change24h: ch };
  } catch (e) {
    log.error("coingecko token_price exception", { err: safeErr(e), ms: Date.now() - started });
    return { ok: false, reason: "ERROR" };
  }
}
