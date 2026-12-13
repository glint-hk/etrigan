const jwt = require("jsonwebtoken")
require("dotenv").config()

const JWT_SECRET = process.env.JWT_SECRET

// Refuse to start rather than fall back to a guessable key: anyone who knows the
// signing key can mint a login token for any user.
if (!JWT_SECRET || JWT_SECRET.length < 32) {
    throw new Error("JWT_SECRET is missing or too short (min 32 chars). Set it in .env, e.g. the output of: node -e \"console.log(require('crypto').randomBytes(48).toString('hex'))\"")
}

const ALGORITHM = "HS256"
const SESSION_TTL = "7d"
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000
const MEDIA_SCOPE = "media"

// Every token names its server-side session (sid); the middleware also checks that the
// session is still active, so a token stops working when its user logs out.
const signToken = (payload) => jwt.sign(payload, JWT_SECRET, { expiresIn: SESSION_TTL, algorithm: ALGORITHM })

// Login tokens must never be media tokens (and vice versa), so each checks the scope
const verifyToken = (token) => {
    const decoded = jwt.verify(token, JWT_SECRET, { algorithms: [ALGORITHM] })
    if (decoded.scope === MEDIA_SCOPE) throw new jwt.JsonWebTokenError("media token used as login token")
    if (!decoded.sid) throw new jwt.JsonWebTokenError("token has no session")
    return decoded
}

// A narrow token kept in an httpOnly cookie, used only to load protected images
const signMediaToken = (peopleId, sid) => jwt.sign({ peopleId, sid, scope: MEDIA_SCOPE }, JWT_SECRET, { expiresIn: SESSION_TTL, algorithm: ALGORITHM })

const verifyMediaToken = (token) => {
    const decoded = jwt.verify(token, JWT_SECRET, { algorithms: [ALGORITHM] })
    if (decoded.scope !== MEDIA_SCOPE || !decoded.peopleId || !decoded.sid) throw new jwt.JsonWebTokenError("not a media token")
    return decoded
}

module.exports = { signToken, verifyToken, signMediaToken, verifyMediaToken, SESSION_TTL_MS }
