import { ethCall } from "./rpcClient.js";

// Minimal ABI selectors
const SEL_NAME = "0x06fdde03";
const SEL_SYMBOL = "0x95d89b41";
const SEL_DECIMALS = "0x313ce567";
const SEL_TOTAL_SUPPLY = "0x18160ddd";

function hexToBigInt(hex) {
  const h = String(hex || "0x0");
  return BigInt(h);
}

function decodeUint(hex) {
  return hexToBigInt(hex);
}

function decodeString(hex) {
  const h = String(hex || "");
  if (!h.startsWith("0x") || h.length < 2 + 64) return "";
  try {
    // ABI: offset(32) + len(32) + data
    const lenHex = "0x" + h.slice(2 + 64, 2 + 64 + 64);
    const len = Number(hexToBigInt(lenHex));
    const dataStart = 2 + 64 + 64;
    const dataHex = h.slice(dataStart, dataStart + len * 2);
    const buf = Buffer.from(dataHex, "hex");
    const s = buf.toString("utf8").replace(/\0/g, "").trim();
    return s;
  } catch {
    return "";
  }
}

export async function tryReadErc20Meta(rpcUrl, address) {
  const out = { name: "", symbol: "", decimals: null, totalSupply: null };

  try {
    const r = await ethCall(rpcUrl, address, SEL_NAME);
    out.name = decodeString(r);
  } catch {}

  try {
    const r = await ethCall(rpcUrl, address, SEL_SYMBOL);
    out.symbol = decodeString(r);
  } catch {}

  try {
    const r = await ethCall(rpcUrl, address, SEL_DECIMALS);
    out.decimals = Number(decodeUint(r));
  } catch {}

  try {
    const r = await ethCall(rpcUrl, address, SEL_TOTAL_SUPPLY);
    out.totalSupply = decodeUint(r).toString();
  } catch {}

  return out;
}
