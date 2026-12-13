const { signMediaToken, verifyMediaToken, verifyToken } = require("../utils/jwt")
const { isSessionActive } = require("../utils/sessions")

// Student photos (images/personal, images/pcomm) must only be visible to logged-in users.
// <img> tags can't send the Authorization header, so login sets an httpOnly cookie that the
// browser attaches to image requests automatically.
const COOKIE_NAME = "etrigan_media"
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000

// Folders under /serve/images that stay public (team logos, event banners) plus default avatars
const PUBLIC_DIRS = ["cca", "carousal"]
const PUBLIC_FILES = ["default.jpg", "default_team.jpg", "default-team.jpg"]

const cookieOptions = {
    httpOnly: true,
    secure: true, // browsers also accept Secure cookies on http://localhost during development
    sameSite: "lax",
    path: "/",
}

// The cookie is tied to the login session, so it stops working when that session logs out
const setMediaCookie = (res, peopleId, sid) => {
    res.cookie(COOKIE_NAME, signMediaToken(peopleId, sid), { ...cookieOptions, maxAge: MAX_AGE_MS })
}

const clearMediaCookie = (res) => {
    res.clearCookie(COOKIE_NAME, cookieOptions)
}

const readCookie = (req, name) => {
    const header = req.headers.cookie
    if (!header) return null
    for (const part of header.split(";")) {
        const i = part.indexOf("=")
        if (i > -1 && part.slice(0, i).trim() === name) {
            try { return decodeURIComponent(part.slice(i + 1).trim()) } catch (e) { return null }
        }
    }
    return null
}

const isPublicImage = (reqPath) => {
    let p
    try { p = decodeURIComponent(reqPath) } catch (e) { return false }
    p = p.replace(/\\/g, "/").replace(/^\/+/, "")
    if (p.includes("..")) return false
    const [first, ...rest] = p.split("/")
    if (rest.length === 0) return PUBLIC_FILES.includes(first)
    return PUBLIC_DIRS.includes(first)
}

// Mounted in front of express.static for /serve/images
const requireMediaAccess = async (req, res, next) => {
    if (isPublicImage(req.path)) return next()

    const allow = async (decoded) => {
        try {
            return await isSessionActive(decoded.sid, decoded.peopleId)
        } catch (e) {
            console.log("media session check failed:", e.message)
            return false
        }
    }

    const cookieToken = readCookie(req, COOKIE_NAME)
    if (cookieToken) {
        let decoded = null
        try { decoded = verifyMediaToken(cookieToken) } catch (e) { /* fall through */ }
        if (decoded && await allow(decoded)) {
            res.set("Cache-Control", "private, max-age=3600")
            return next()
        }
    }
    // Also accept the normal login header (e.g. fetch() calls in development)
    const header = req.headers.authorization
    if (header) {
        let decoded = null
        try { decoded = verifyToken(header.split(" ")[1]) } catch (e) { /* fall through */ }
        if (decoded && await allow(decoded)) {
            res.set("Cache-Control", "private, max-age=3600")
            return next()
        }
    }
    res.status(401).set("Cache-Control", "no-store").send({ 'success': false, 'data': null, 'error': 'Login required' })
}

module.exports = { setMediaCookie, clearMediaCookie, requireMediaAccess, isPublicImage }
