const log = {
  info:  (...a) => console.log(...a),
  warn:  (...a) => console.warn(...a),
  error: (...a) => console.error(...a),
};

import { getDb } from "../lib/db.js";
import { safeErr } from "../lib/safeErr.js";

const memUsers = new Map();

function key(platform, userId) {
  return platform + ":" + String(userId || "");
}

export async function getUserSettings({ mongoUri, platform, userId }) {
  const k = key(platform, userId);

  const db = await getDb(mongoUri);
  if (!db) return memUsers.get(k) || null;

  try {
    return await db.collection("users").findOne({ platform, userId: String(userId) });
  } catch (e) {
    log.error("db users findOne failed", { col: "users", op: "findOne", err: safeErr(e) });
    return memUsers.get(k) || null;
  }
}

export async function upsertUserSettings({ mongoUri, platform, userId, patch }) {
  const k = key(platform, userId);

  const safePatch = { ...(patch || {}) };
  delete safePatch._id;
  delete safePatch.createdAt;

  const db = await getDb(mongoUri);
  if (!db) {
    const prev = memUsers.get(k) || { platform, userId: String(userId), createdAt: new Date() };
    const next = { ...prev, ...safePatch, updatedAt: new Date() };
    memUsers.set(k, next);
    return { ok: false, persisted: false, doc: next };
  }

  try {
    await db.collection("users").updateOne(
      { platform, userId: String(userId) },
      {
        $setOnInsert: { createdAt: new Date() },
        $set: { ...safePatch, updatedAt: new Date(), platform, userId: String(userId) },
      },
      { upsert: true }
    );

    const doc = await db.collection("users").findOne({ platform, userId: String(userId) });
    return { ok: true, persisted: true, doc };
  } catch (e) {
    log.error("db users updateOne failed", { col: "users", op: "updateOne", err: safeErr(e) });
    const prev = memUsers.get(k) || { platform, userId: String(userId), };
    const next = { ...prev, ...safePatch, updatedAt: new Date() };
    memUsers.set(k, next);
    return { ok: false, persisted: false, doc: next };
  }
}
