const { Router } = require("express")
const fs = require("fs")
const path = require("path")

const authMiddleware = require("../middleware/authmiddleware")

// Institute documents (contact sheets, directories, bank/GST details, forms…).
// They live outside the public web folder so they can only be fetched by a logged-in user.
// The path works from both server/routes (dev) and dist/routes (built).
const DOWNLOADS_DIR = path.resolve(process.env.DOWNLOADS_DIR || path.join(__dirname, "../../private/downloads"))

const DownloadsRouter = Router({ caseSensitive: true })

const listFiles = () => {
    try {
        return fs.readdirSync(DOWNLOADS_DIR, { withFileTypes: true }).filter((d) => d.isFile()).map((d) => d.name)
    } catch (err) {
        console.log("Downloads folder not readable:", DOWNLOADS_DIR, err.message)
        return []
    }
}

DownloadsRouter.get("/file/:name", authMiddleware.verifyUser, (req, res) => {
    const requested = req.params.name
    // Only exact file names from the folder are served: no paths, no "..", no hidden files
    if (!requested || requested !== path.basename(requested) || requested.startsWith(".") || !listFiles().includes(requested)) {
        res.status(404).send({ 'success': false, 'data': null, 'error': 'File not found' })
        return
    }

    const filePath = path.join(DOWNLOADS_DIR, requested)
    if (path.dirname(filePath) !== DOWNLOADS_DIR) {
        res.status(404).send({ 'success': false, 'data': null, 'error': 'File not found' })
        return
    }

    res.set("Cache-Control", "private, no-store")
    res.set("X-Content-Type-Options", "nosniff")
    console.log(`download: ${res.locals.peopleid} -> ${requested}`)
    res.download(filePath, requested, (err) => {
        if (err && !res.headersSent) {
            console.log(err)
            res.status(500).send({ 'success': false, 'data': null, 'error': 'Could not download the file' })
        }
    })
})

module.exports = DownloadsRouter
