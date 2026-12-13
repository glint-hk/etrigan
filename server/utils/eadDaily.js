const { sendReminders, sendCouncilSummary } = require("./eadNotify")

// Once a day at EAD_DAILY_HOUR (server time, default 9 = 9 am): reminder emails for EADs that
// have waited too long at one step, and the summary for the shared council@ mailbox.
// EAD_DAILY=off disables both. Reminders remember when they were sent, so a restart doesn't repeat them.
const HOUR = Number.isInteger(Number(process.env.EAD_DAILY_HOUR)) && Number(process.env.EAD_DAILY_HOUR) >= 0 && Number(process.env.EAD_DAILY_HOUR) < 24
    ? Number(process.env.EAD_DAILY_HOUR) : 9
const DAY_MS = 24 * 60 * 60 * 1000

const runDailyEmails = async ({ dryRun = false } = {}) => {
    const out = {}
    try { out.reminders = await sendReminders({ dryRun }) } catch (err) { console.log("EAD reminders failed:", err.message) }
    try { out.summary = await sendCouncilSummary({ dryRun }) } catch (err) { console.log("EAD council summary failed:", err.message) }
    const n = out.reminders?.reduce((s, r) => s + r.forms.length, 0) || 0
    if (!dryRun && (n || out.summary?.sent)) console.log(`EAD daily emails: reminders for ${n} form(s); council summary ${out.summary?.sent ? "sent" : "not needed"}`)
    return out
}

const msUntilNextRun = (now = new Date()) => {
    const next = new Date(now)
    next.setHours(HOUR, 0, 0, 0)
    if (next <= now) next.setDate(next.getDate() + 1)
    return next - now
}

let started = false
const scheduleEadDaily = () => {
    if (started || process.env.EAD_DAILY === "off") return
    started = true
    setTimeout(() => {
        runDailyEmails()
        setInterval(runDailyEmails, DAY_MS).unref()
    }, msUntilNextRun()).unref()
}

module.exports = { runDailyEmails, scheduleEadDaily, msUntilNextRun, HOUR }
