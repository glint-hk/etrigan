const crypto = require("crypto")
const { db } = require("../db/db")
const { SESSION_TTL_MS } = require("./jwt")

// Every request checks its session, so results are cached briefly to avoid a DB query per
// request and per image. Logout clears the cache entry at once (the server runs as a single
// process), so a revoked session stops working immediately.
const CACHE_TTL_MS = 30 * 1000
const CACHE_MAX_ENTRIES = 5000
const cache = new Map() // sid -> { active, peopleId, checkedAt }

const remember = (sid, entry) => {
    if (cache.size >= CACHE_MAX_ENTRIES) cache.clear()
    cache.set(sid, { ...entry, checkedAt: Date.now() })
}

const createSession = async (peopleId, userAgent) => {
    const sid = crypto.randomBytes(24).toString("base64url")
    const now = new Date()
    await db.table("user_session").insert({
        sid,
        peopleid: peopleId,
        created_at: now,
        expires_at: new Date(now.getTime() + SESSION_TTL_MS),
        user_agent: userAgent ? String(userAgent).slice(0, 255) : null,
    })
    // Housekeeping: drop sessions that ended more than a day ago
    db.table("user_session")
        .where("expires_at", "<", new Date(now.getTime() - 24 * 60 * 60 * 1000))
        .delete()
        .catch((err) => console.log("session cleanup failed:", err.message))
    return sid
}

// True only if the session exists, belongs to this person, hasn't expired and wasn't revoked
const isSessionActive = async (sid, peopleId) => {
    if (!sid || typeof sid !== "string") return false
    const cached = cache.get(sid)
    if (cached && Date.now() - cached.checkedAt < CACHE_TTL_MS) {
        return cached.active && cached.peopleId === peopleId
    }
    const row = await db.table("user_session").where("sid", sid).first()
    const active = !!row && !row.revoked_at && new Date(row.expires_at) > new Date()
    remember(sid, { active, peopleId: row ? row.peopleid : null })
    return active && row.peopleid === peopleId
}

const revokeSession = async (sid) => {
    if (!sid || typeof sid !== "string") return
    cache.delete(sid)
    await db.table("user_session").where("sid", sid).whereNull("revoked_at").update({ revoked_at: new Date() })
    remember(sid, { active: false, peopleId: null })
}

module.exports = { createSession, isSessionActive, revokeSession }
