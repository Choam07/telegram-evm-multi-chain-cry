export function isEvmAddress(s) {
  const t = String(s || "").trim();
  return /^0x[a-fA-F0-9]{40}$/.test(t);
}

export function isTxHash(s) {
  const t = String(s || "").trim();
  return /^0x[a-fA-F0-9]{64}$/.test(t);
}

export function shortHex(s, head = 6, tail = 4) {
  const t = String(s || "");
  if (t.length <= head + tail + 2) return t;
  return t.slice(0, head + 2) + "…" + t.slice(-tail);
}
