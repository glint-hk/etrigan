const { verifyToken } = require("../utils/jwt")
const { isSessionActive } = require("../utils/sessions")

const verifyUser = async (req, res, next) => {
    let token;
    try{
        token = req.headers.authorization.split(' ')[1];
    } catch (err) {
        res.status(403).send({'success': false, 'data': null, 'err': 'Authorization header not found'})
        return
    }
    if(!token) {
        res.status(403).send({'success': false, 'data': null, 'err': 'Token was not provided'})
        return
    }
    let decodedToken
    try {
        decodedToken = verifyToken(token);
    } catch (err) {
        console.log(err.name, err.message);
        res.status(403).send({'success': false, 'data': null, 'err': 'Unauthorized request'})
        return
    }
    if (!decodedToken.peopleId || !decodedToken.email) {
        res.status(403).send({'success': false, 'data': null, 'err': 'Unauthorized request'})
        return
    }
    try {
        // A valid signature isn't enough: the session must not have been logged out
        if (!(await isSessionActive(decodedToken.sid, decodedToken.peopleId))) {
            res.status(403).send({'success': false, 'data': null, 'err': 'Session has ended, please sign in again'})
            return
        }
    } catch (err) {
        console.log('session check failed:', err.message);
        res.status(500).send({'success': false, 'data': null, 'err': 'Something unexpected occurred, please try again'})
        return
    }
    res.locals.peopleid = decodedToken.peopleId
    res.locals.email = decodedToken.email
    res.locals.sid = decodedToken.sid
    res.locals.token = token
    return next();
};

module.exports = {verifyUser}
