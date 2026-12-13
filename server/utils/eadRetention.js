const { db } = require("../db/db")
const { storedNamesOf, unlinkQuietly } = require("./eadAttachments")

// EAD forms are kept for 2 years after their last activity (last edit or approval step),
// then deleted together with their approval history (ead_action rows cascade).
// The server runs the clean-up shortly after it starts and then once a day.
const RETENTION_YEARS = Number(process.env.EAD_RETENTION_YEARS) > 0 ? Number(process.env.EAD_RETENTION_YEARS) : 2
const FIRST_RUN_DELAY_MS = 60 * 1000
const INTERVAL_MS = 24 * 60 * 60 * 1000

const cutoffDate = (now = new Date()) => {
    const d = new Date(now)
    d.setFullYear(d.getFullYear() - RETENTION_YEARS)
    return d
}

// Returns what was (or, with dryRun, would be) deleted
const purgeOldEads = async ({ dryRun = false, now = new Date() } = {}) => {
    const cutoff = cutoffDate(now)
    const old = await db.table("ead_form").where("updated_at", "<", cutoff).select("id", "form_type", "event_name", "status", "updated_at")
    if (!dryRun && old.length) {
        // Attachment rows go with the forms (cascade); their files are removed here.
        // Clears the link from reimbursements first, so deleting an old approval form never fails.
        const ids = old.map((f) => f.id)
        const files = await storedNamesOf(ids)
        await db.table("ead_form").whereIn("approval_form_id", ids).update({ approval_form_id: null })
        await db.table("ead_form").whereIn("id", ids).where("updated_at", "<", cutoff).delete()
        files.forEach(unlinkQuietly)
    }
    return { cutoff, count: old.length, forms: old }
}

let timer = null
const runAndLog = async () => {
    try {
        const { count, cutoff } = await purgeOldEads()
        if (count) console.log(`EAD retention: deleted ${count} form(s) with no activity since ${cutoff.toISOString().slice(0, 10)}`)
    } catch (err) {
        console.log("EAD retention clean-up failed:", err.message)
    }
}

const scheduleEadRetention = () => {
    if (timer || process.env.EAD_RETENTION === "off") return
    setTimeout(runAndLog, FIRST_RUN_DELAY_MS).unref()
    timer = setInterval(runAndLog, INTERVAL_MS)
    timer.unref()
}

module.exports = { purgeOldEads, scheduleEadRetention, cutoffDate, RETENTION_YEARS }
