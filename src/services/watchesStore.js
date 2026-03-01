const log = {
  info:  (...a) => console.log(...a),
  warn:  (...a) => console.warn(...a),
  error: (...a) => console.error(...a),
};

import { getDb } from "../lib/db.js";
import { safeErr } from "../lib/safeErr.js";

const mem = new Map();

function key(platform, userId) {
  return platform + ":" + String(userId || "");
}

export function supportedWatchRules() {
  return ["tx_count_change"];
}

export async function listWatches({ mongoUri, platform, userId }) {
  const k = key(platform, userId);
  const db = await getDb(mongoUri);
  if (!db) return mem.get(k) || [];

  try {
    return await db
      .collection("watches")
      .find({ platform, userId: String(userId) })
      .sort({ createdAt: -1 })
      .toArray();
  } catch (e) {
    log.error("db watches find failed", { col: "watches", op: "find", err: safeErr(e) });
    return mem.get(k) || [];
  }
}

export async function addWatch({ mongoUri, platform, userId, chatId, address, chain, rule }) {
  const k = key(platform, userId);
  const db = await getDb(mongoUri);
  const doc = {
    platform,
    userId: String(userId),
    chatId: String(chatId || ""),
    address: String(address).toLowerCase(),
    chain,
    rule,
    lastSeen: { latestBlock: null, lastTxCount: null },
  };

  if (!db) {
    const arr = mem.get(k) || [];
    const exists = arr.find((w) => w.address === doc.address && w.chain === chain);
    if (!exists) arr.unshift({ ...doc, createdAt: new Date(), updatedAt: new Date() });
    mem.set(k, arr);
    return { ok: false, persisted: false };
  }

  try {
    await db.collection("watches").updateOne(
      { platform, userId: String(userId), address: doc.address, chain },
      {
        $setOnInsert: { createdAt: new Date() },
        $set: { ...doc, updatedAt: new Date() },
      },
      { upsert: true }
    );
    return { ok: true, persisted: true };
  } catch (e) {
    log.error("db watches updateOne failed", { col: "watches", op: "updateOne", err: safeErr(e) });
    const arr = mem.get(k) || [];
    const exists = arr.find((w) => w.address === doc.address && w.chain === chain);
    if (!exists) arr.unshift({ ...doc, updatedAt: new Date() });
    mem.set(k, arr);
    return { ok: false, persisted: false };
  }
}

export async function removeWatch({ mongoUri, platform, userId, address }) {
  const k = key(platform, userId);
  const a = String(address || "").toLowerCase();
  const db = await getDb(mongoUri);

  if (!db) {
    const arr = (mem.get(k) || []).filter((w) => w.address !== a);
    mem.set(k, arr);
    return { ok: false, persisted: false, deletedCount: 0 };
  }

  try {
    const r = await db.collection("watches").deleteMany({ platform, userId: String(userId), address: a });
    return { ok: true, persisted: true, deletedCount: r.deletedCount || 0 }; 
  } catch (e) {
    log.error("db watches deleteMany failed", { col: "watches", op: "deleteMany", err: safeErr(e) });
    const arr = (mem.get(k) || []).filter((w) => w.address !== a);
    mem.set(k, arr);
    return { ok: false, persisted: false, deletedCount: 0 };
  }
}

export async function updateWatchLastSeen({ mongoUri, platform, userId, watchId, patch }) {
  const db = await getDb(mongoUri);
  if (!db) return;

  const safePatch = { ...(patch || {}) };
  delete safePatch._id;
  delete safePatch.createdAt;

  try {
    await db.collection("watches").updateOne(
      { _id: watchId },
      {
        $set: { ...safePatch, updatedAt: new Date() },
      }
    );
  } catch (e) {
    log.error("db watches updateOne failed", { col: "watches", op: "updateOne", err: safeErr(e) });
  }
}
