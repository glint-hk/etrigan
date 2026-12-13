const { Router} = require("express")
const { signToken, verifyToken } = require("../utils/jwt")
const { createSession, revokeSession } = require("../utils/sessions")

const { db } = require("../db/db")
const authMiddleware = require("../middleware/authmiddleware")
const { setMediaCookie, clearMediaCookie } = require("../middleware/mediaAuth")
const serializer = require("../serializers/serializer")

const { OAuth2Client } = require('google-auth-library')
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID)
const AuthRouter = Router({ caseSensitive: false })

// Only institute Google Workspace accounts may sign in
const ALLOWED_DOMAIN = 'iiml.ac.in'

const userQuery = () => db.table('user_login')
    .select('user_login.*', 'people.type', 'people.firstname', 'people.middlename', 'people.lastname')
    .innerJoin('people', 'user_login.peopleid', '=', 'people.peopleid')

// Google sign-in is the only way to log in
AuthRouter.post("/auth/google", async(req, res, next) => {
    let Authtoken  = req.body.token
    if (!Authtoken || typeof Authtoken !== 'string') {
        res.status(400).send({'success': false, 'data': null, 'error': 'Missing Google credential'})
        return
    }

    let payload;
    try {
        const ticket = await client.verifyIdToken({
            idToken: Authtoken,
            audience: process.env.GOOGLE_CLIENT_ID,
        });
        payload = ticket.getPayload();
    } catch (err) {
        console.log('Google token verification failed:', err.message);
        res.status(401).send({'success': false, 'data': null, 'error': 'Google sign-in could not be verified, please try again'})
        return
    }

    const email = (payload.email || '').trim().toLowerCase()
    // `hd` is only present for Google Workspace accounts, so a personal Gmail account
    // can never pass this check even if its address looked similar.
    if (!payload.email_verified || payload.hd !== ALLOWED_DOMAIN || !email.endsWith('@' + ALLOWED_DOMAIN)) {
        res.status(403).send({'success': false, 'data': null, 'error': `Please sign in with your @${ALLOWED_DOMAIN} Google account`})
        return
    }

    try {
        let existingUser = await userQuery().where('user_login.institute_email', email).first()
        if (!existingUser) {
            res.status(400).send({'success': false, 'data': null, 'error': 'Could not find user with entered credentials'})
            return
        }

        // Each sign-in gets its own server-side session, so logging out on one device
        // ends only that device's session
        const sid = await createSession(existingUser.peopleid, req.headers['user-agent'])
        let token = signToken({ peopleId: existingUser.peopleid, email: existingUser.institute_email, sid });

        let currentTimeStamp = new Date();
        await db.table('user_login').where('peopleId', existingUser.peopleid).update({
            auth_token: null, // tokens aren't stored; the session table tracks what's valid
            last_login: currentTimeStamp,
            login_type:'oauth',
        })
        existingUser.auth_token = token
        existingUser.last_login = currentTimeStamp
        existingUser.login_type ='oauth'
        existingUser.googleprofilepic = payload.picture
        existingUser.googleName = payload.name
        let userDetails = serializer.userDetailsSerializer(existingUser);
        setMediaCookie(res, existingUser.peopleid, sid)
        res.status(200).send({'success': true, 'data': userDetails, 'error': null})
    }
    catch (err) {
        console.log(err, err.message);
        res.status(500).send({'success': false, 'data': null, 'error': 'Something unexpected has occurred, Please try again !'})
    }
})

AuthRouter.get("/me", authMiddleware.verifyUser, async(req, res, next) => {
    let userId = res.locals.peopleid
    try {
        let existingUser = await userQuery().where('user_login.peopleid', userId).first()
        if (existingUser) {
            existingUser.auth_token = res.locals.token // the caller's own token, not one stored in the DB
            let userDetails = serializer.userDetailsSerializer(existingUser);
            // The app calls /me on every load, which (re)issues the photo cookie
            setMediaCookie(res, existingUser.peopleid, res.locals.sid)
            res.status(200).send({'success': true, 'data': userDetails, 'error': null})
            return
        }
        else {
            res.status(400).send({'success': false, 'data': null, 'error': "Could not find user with entered credentials"})
            return
        }
    } catch (err) {
        console.log(err, err.message);
        res.status(500).send({'success': false, 'data': null, 'error': "Something unexpected occurred, please try again"})
        return
    }
});

// Ends the session on the server, so the token stops working even if it was copied,
// and clears the photo cookie
AuthRouter.post("/logout", async (req, res) => {
    clearMediaCookie(res)
    let decoded = null
    try {
        const token = (req.headers.authorization || '').split(' ')[1]
        // Only a correctly signed token can end its session. An expired or invalid one
        // can't be used anyway, so there's nothing to revoke.
        decoded = token ? verifyToken(token) : null
    } catch (e) { decoded = null }
    if (decoded && decoded.sid) {
        try {
            await revokeSession(decoded.sid)
        } catch (err) {
            console.log('logout: could not revoke session:', err.message)
            res.status(500).send({'success': false, 'data': null, 'error': 'Could not sign out on the server, please try again'})
            return
        }
    }
    res.status(200).send({'success': true, 'data': null, 'error': null})
});

module.exports = AuthRouter;
