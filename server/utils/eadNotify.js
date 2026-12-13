const { db } = require("../db/db")
const { sendMail, layout, escapeHtml, APP_URL } = require("./mailer")
const { formatINR } = require("./amountWords")
const { STATUS, TREASURER, PRESIDENT, COUNCIL_MAILBOX, PENDING_STATUSES, assignedPosition } = require("./eadWorkflow")

const TYPE = { approval: "EAD Approval", reimbursement: "EAD Reimbursement" }

const officeEmails = async (where) => (await db.table("ead_office").where({ active: true, ...where }).select("email")).map((r) => r.email)
const councilEmails = (position) => officeEmails({ role: "council", position })
const saEmails = () => officeEmails({ role: "sa_office" })

// The mailbox(es) for a position; falls back to the President, then the shared council@ mailbox
const mailboxesFor = async (position) => {
    if (position === "SA Office") return saEmails()
    for (const p of [position, PRESIDENT, COUNCIL_MAILBOX]) {
        const list = await councilEmails(p)
        if (list.length) return list
    }
    return []
}

const studentOf = async (form) => db.table("people").where("peopleid", form.peopleid)
    .select("firstname", "middlename", "lastname", "institute_email").first()

const nameOf = (p) => (p ? [p.firstname, p.middlename, p.lastname].filter(Boolean).join(" ").replace(/\s+/g, " ").trim() : "")

const summaryLines = (form, student) => [
    `${TYPE[form.form_type]} #${form.id}: ${form.event_name}`,
    `CCA: ${form.committee_name || "—"} · Amount: Rs. ${formatINR(form.total_amount)}`,
    ...(student ? [`Submitted by ${nameOf(student)} (${form.peopleid})`] : []),
]

const reviewUrl = (form) => `${APP_URL}/ead/review/${form.id}`
const studentUrl = () => `${APP_URL}/ead`
const inboxUrl = () => `${APP_URL}/ead/inbox`

const SA_VISIT = "Please visit the SA Office in person once, so they know you by face. If they have any queries about your EAD, they can ask you there and then."

// To the mailbox the form is now waiting for. council@ is no longer copied on each form:
// it gets one daily summary instead (see sendDailyEmails).
const notifyApprovers = async (form, position) => {
    const student = await studentOf(form)
    const to = await mailboxesFor(position)
    const { html, text } = layout({
        heading: `EAD waiting for your approval (${position})`,
        lines: [...summaryLines(form, student), "Open it in Etrigan to approve or reject it. A comment is required when rejecting."],
        buttonText: "Review in Etrigan",
        buttonUrl: reviewUrl(form),
    })
    return sendMail({ to, subject: `EAD for approval: ${form.event_name} (${form.committee_name || "CCA"})`, text, html })
}

const notifySaOffice = async (form) => {
    const student = await studentOf(form)
    const { html, text } = layout({
        heading: "Approved EAD received from the Student Council",
        lines: [...summaryLines(form, student), "It has been approved by the secretary and the Treasurer. You can download the filled-in Word form, the attachments, or print it from Etrigan."],
        buttonText: "Open in Etrigan",
        buttonUrl: reviewUrl(form),
    })
    return sendMail({ to: await saEmails(), subject: `Approved EAD: ${form.event_name} (${form.committee_name || "CCA"})`, text, html })
}

const notifyStudent = async (form, { heading, lines }) => {
    const student = await studentOf(form)
    if (!student?.institute_email) return { sent: false }
    const { html, text } = layout({
        heading,
        lines: [`${TYPE[form.form_type]} #${form.id}: ${form.event_name} (${form.committee_name || "CCA"})`, ...lines],
        buttonText: "Open my EAD forms",
        buttonUrl: studentUrl(),
    })
    return sendMail({ to: [student.institute_email], subject: `${heading}: ${form.event_name}`, text, html })
}

const who = (office, onBehalf) => `${office.position}${onBehalf ? ` (on behalf of the ${onBehalf})` : ""}`
const commentLine = (comment) => ({ text: `Comment: ${comment}`, html: `<strong>Comment:</strong> ${escapeHtml(comment)}` })

// Called after each transition; failures are logged, never thrown
const notifyTransition = async (form, { action, office, onBehalf, comment, newStatus, prevPosition }) => {
    try {
        if (action === "submitted") {
            const position = form.secretary_position || PRESIDENT
            await notifyStudent(form, {
                heading: "Your EAD has been submitted",
                lines: [
                    `It's now with the ${position}, then goes to the Treasurer and the SA Office. You'll get an email at each step.`,
                    { text: `Next step: ${SA_VISIT}`, html: `<strong>Next step:</strong> ${escapeHtml(SA_VISIT)}` },
                ],
            })
            return await notifyApprovers(form, position)
        }
        if (action === "withdrawn") {
            const student = await studentOf(form)
            const { html, text } = layout({
                heading: "EAD withdrawn by the student",
                lines: [...summaryLines(form, student), `It was waiting for the ${prevPosition}. No action is needed; if it is submitted again you'll get a new email.`, ...(comment ? [commentLine(comment)] : [])],
                buttonText: "Open the inbox",
                buttonUrl: inboxUrl(),
            })
            return await sendMail({ to: await mailboxesFor(prevPosition), subject: `EAD withdrawn: ${form.event_name} (${form.committee_name || "CCA"})`, text, html })
        }
        if (action === "rejected") {
            return await notifyStudent(form, {
                heading: "Your EAD was returned for changes",
                lines: [`Returned by the ${who(office, onBehalf)}.`, commentLine(comment), "Edit the form in Etrigan and submit it again; approval restarts from the secretary."],
            })
        }
        if (action === "approved" && newStatus === STATUS.PENDING_TREASURER) {
            await notifyStudent(form, { heading: "Your EAD was approved by the secretary", lines: [`Approved by the ${who(office, onBehalf)}. It's now with the Treasurer.`, ...(comment ? [commentLine(comment)] : [])] })
            return await notifyApprovers(form, TREASURER)
        }
        if (action === "approved" && newStatus === STATUS.PENDING_SA) {
            await notifyStudent(form, { heading: "Your EAD was approved by the Student Council", lines: [`Approved by the ${who(office, onBehalf)}. It has been sent to the SA Office.`, ...(comment ? [commentLine(comment)] : [])] })
            return await notifySaOffice(form)
        }
        if (action === "received") {
            const iom = form.sa_iom_no ? [`IOM no. ${form.sa_iom_no}${form.sa_iom_date ? ` dated ${new Date(form.sa_iom_date).toLocaleDateString("en-IN")}` : ""}.`] : []
            return await notifyStudent(form, { heading: "The SA Office has received your EAD", lines: [`Marked as received by the ${office.position}.`, ...iom, ...(comment ? [commentLine(comment)] : [])] })
        }
    } catch (err) {
        console.log("EAD notification failed:", err.message)
    }
    return null
}

// ---------- daily emails: reminders to approvers, summary for council@ ----------

const DAY_MS = 24 * 60 * 60 * 1000
const REMIND_AFTER_DAYS = Number(process.env.EAD_REMINDER_DAYS) > 0 ? Number(process.env.EAD_REMINDER_DAYS) : 3
const REMIND_EVERY_DAYS = Number(process.env.EAD_REMINDER_REPEAT_DAYS) > 0 ? Number(process.env.EAD_REMINDER_REPEAT_DAYS) : 2

const daysWaiting = (form, now) => Math.floor((now - new Date(form.stage_since || form.updated_at)) / DAY_MS)
const formLine = (f, now) => {
    const days = daysWaiting(f, now)
    const t = `#${f.id} ${f.event_name} (${f.committee_name || "CCA"}) · Rs. ${formatINR(f.total_amount)} · waiting ${days} day${days === 1 ? "" : "s"}`
    return { text: `${t}\n  ${reviewUrl(f)}`, html: `<a href="${escapeHtml(reviewUrl(f))}" style="color:#C02E2E">${escapeHtml(t)}</a>` }
}

// Forms that have waited REMIND_AFTER_DAYS at their step get a reminder, repeated every REMIND_EVERY_DAYS.
// One email per mailbox, listing all its overdue forms.
const sendReminders = async ({ now = new Date(), dryRun = false } = {}) => {
    const due = await db.table("ead_form").whereIn("status", PENDING_STATUSES)
        .where("stage_since", "<=", new Date(now - REMIND_AFTER_DAYS * DAY_MS))
        .where((q) => q.whereNull("reminded_at").orWhere("reminded_at", "<=", new Date(now - REMIND_EVERY_DAYS * DAY_MS + 60 * 60 * 1000)))
        .orderBy("stage_since", "asc")
    const byPosition = {}
    for (const f of due) (byPosition[assignedPosition(f)] ||= []).push(f)
    const sent = []
    for (const [position, forms] of Object.entries(byPosition)) {
        const to = await mailboxesFor(position)
        const { html, text } = layout({
            heading: `${forms.length} EAD${forms.length === 1 ? " is" : "s are"} waiting for the ${position}`,
            lines: [`These have waited ${REMIND_AFTER_DAYS} days or more. Please approve, return or receive them in Etrigan:`, ...forms.map((f) => formLine(f, now))],
            buttonText: "Open the EAD inbox",
            buttonUrl: inboxUrl(),
        })
        sent.push({ position, to, forms: forms.map((f) => f.id) })
        if (dryRun) continue
        await sendMail({ to, subject: `Reminder: ${forms.length} EAD${forms.length === 1 ? "" : "s"} waiting for the ${position}`, text, html })
        await db.table("ead_form").whereIn("id", forms.map((f) => f.id)).update({ reminded_at: now })
    }
    return sent
}

// One email a day to council@ with everything that is with the council, oldest first
const sendCouncilSummary = async ({ now = new Date(), dryRun = false } = {}) => {
    const to = await councilEmails(COUNCIL_MAILBOX)
    const pending = await db.table("ead_form").whereIn("status", [STATUS.PENDING_SECRETARY, STATUS.PENDING_TREASURER]).orderBy("stage_since", "asc")
    const withSa = await db.table("ead_form").where("status", STATUS.PENDING_SA).count("* as n").first()
    const newToday = await db.table("ead_action").where("action", "submitted").where("created_at", ">", new Date(now - DAY_MS)).count("* as n").first()
    if (!to.length || !pending.length) return { to, pending: pending.length, sent: false }
    const groups = {}
    for (const f of pending) (groups[assignedPosition(f)] ||= []).push(f)
    const lines = [`${pending.length} with the council · ${Number(newToday.n)} submitted in the last 24 hours · ${Number(withSa.n)} with the SA Office.`]
    for (const [position, forms] of Object.entries(groups)) {
        lines.push({ text: `\n${position} (${forms.length})`, html: `<strong>${escapeHtml(position)} (${forms.length})</strong>` })
        forms.forEach((f) => lines.push(formLine(f, now)))
    }
    lines.push("If someone is away, any council member's own mailbox can act on their behalf (council@ can't approve as Treasurer).")
    const { html, text } = layout({ heading: "EADs with the Student Council today", lines, buttonText: "Open the EAD inbox", buttonUrl: inboxUrl() })
    if (!dryRun) await sendMail({ to, subject: `EAD summary: ${pending.length} with the council`, text, html })
    return { to, pending: pending.length, sent: !dryRun }
}

module.exports = { notifyTransition, sendReminders, sendCouncilSummary, REMIND_AFTER_DAYS, REMIND_EVERY_DAYS }
