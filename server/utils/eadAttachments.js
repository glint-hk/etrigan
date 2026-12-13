const fs = require("fs")
const path = require("path")
const crypto = require("crypto")
const { db } = require("../db/db")

// EAD attachments (quotes, bills, certificate of genuineness, EOI) live outside the web folders
// and are only served through the EAD routes, to the form's owner and the approvers.
// The path works from both server/utils (dev) and dist/utils (built).
const ATTACH_DIR = path.resolve(process.env.EAD_ATTACHMENT_DIR || path.join(__dirname, "../../private/ead-attachments"))

const KINDS = {
    quote: "Quotation",
    bill: "Bill / invoice",
    certificate: "Certificate of genuineness",
    eoi: "EOI / participant list",
    other: "Other",
}
const MAX_BYTES = 10 * 1024 * 1024
const MAX_PER_FORM = 20

// Only PDFs and photos/scans, recognised by their first bytes (not by the name or the browser's word)
const SNIFF = [
    { mime: "application/pdf", ext: ".pdf", test: (b) => b.slice(0, 5).toString("latin1") === "%PDF-" },
    { mime: "image/jpeg", ext: ".jpg", test: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
    { mime: "image/png", ext: ".png", test: (b) => b.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
]
const sniff = (buffer) => (buffer && buffer.length > 8 ? SNIFF.find((s) => s.test(buffer)) || null : null)

const ensureDir = () => fs.mkdirSync(ATTACH_DIR, { recursive: true })

const cleanName = (name) => String(name || "file").replace(/[\\/:*?"<>|\r\n\u0000-\u001f]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 200) || "file"

// Writes the file and returns what to store in ead_attachment
const saveFile = (buffer, type) => {
    ensureDir()
    const stored = crypto.randomBytes(18).toString("hex") + type.ext
    fs.writeFileSync(path.join(ATTACH_DIR, stored), buffer, { flag: "wx" })
    return stored
}

const filePath = (stored) => {
    const p = path.join(ATTACH_DIR, path.basename(String(stored)))
    return path.dirname(p) === ATTACH_DIR ? p : null
}

const unlinkQuietly = (stored) => {
    const p = filePath(stored)
    if (!p) return
    fs.unlink(p, (err) => { if (err && err.code !== "ENOENT") console.log("EAD attachment not removed:", stored, err.message) })
}

// Call before deleting forms: the rows go with the form (cascade), the files have to be removed by hand
const storedNamesOf = async (formIds) => (formIds.length
    ? (await db.table("ead_attachment").whereIn("form_id", formIds).select("stored_name")).map((r) => r.stored_name)
    : [])

const serializeAttachment = (a) => ({
    id: a.id,
    kind: a.kind,
    kind_label: KINDS[a.kind] || a.kind,
    name: a.original_name,
    mime: a.mime,
    size: a.size,
    created_at: a.created_at,
})

module.exports = { ATTACH_DIR, KINDS, MAX_BYTES, MAX_PER_FORM, sniff, cleanName, saveFile, filePath, unlinkQuietly, storedNamesOf, serializeAttachment }
