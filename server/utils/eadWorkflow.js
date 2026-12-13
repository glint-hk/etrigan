const crypto = require("crypto")
const { db } = require("../db/db")

// ---------- the approval chain ----------
//
//   draft ──submit──▶ pending_secretary ──approve──▶ pending_treasurer ──approve──▶ pending_sa ──receive──▶ received
//                         │ reject                       │ reject                      │ return
//                         ▼                              ▼                             ▼
//                      rejected  (student edits and resubmits; approval restarts from the secretary)
//
// Secretary and Treasurer steps are done by council role mailboxes. If the assigned person
// isn't available, any council mailbox (including the shared council@ one) can act instead;
// the action is then recorded "on behalf of" the assigned position. One account can't approve
// both council steps of the same form, and the shared council@ mailbox (which several people
// can open) can't approve as Treasurer, so nobody can push a form through both steps alone.
// Until the SA Office receives it, the student can withdraw a submitted form (back to draft).

const STATUS = {
    DRAFT: 'draft',
    PENDING_SECRETARY: 'pending_secretary',
    PENDING_TREASURER: 'pending_treasurer',
    PENDING_SA: 'pending_sa',
    RECEIVED: 'received',
    REJECTED: 'rejected',
}

const EDITABLE_STATUSES = [STATUS.DRAFT, STATUS.REJECTED]
// Waiting somewhere in the chain: the student may withdraw it, reminders apply
const PENDING_STATUSES = [STATUS.PENDING_SECRETARY, STATUS.PENDING_TREASURER, STATUS.PENDING_SA]

const TREASURER = 'Treasurer'
const PRESIDENT = 'President'
const COUNCIL_MAILBOX = 'Student Council' // the shared council@ mailbox
const SECRETARY_POSITIONS = [
    'Academic Secretary',
    'Cultural Secretary',
    'Events Secretary',
    'Infrastructure & IT Secretary',
    'Mess Secretary',
    'Sports Secretary',
]
// Stored in cca_secretary for CCAs that don't file EADs (the placement teams)
const NO_EAD = 'No EAD'
// Positions a CCA's EADs can be routed to (the President covers CCAs without a mapping)
const ROUTABLE_POSITIONS = [...SECRETARY_POSITIONS, PRESIDENT]
const COUNCIL_POSITIONS = [PRESIDENT, TREASURER, ...SECRETARY_POSITIONS, COUNCIL_MAILBOX]

// Which status each step handles, and where approval sends the form next
const STEPS = {
    [STATUS.PENDING_SECRETARY]: { step: 'secretary', role: 'council', next: STATUS.PENDING_TREASURER },
    [STATUS.PENDING_TREASURER]: { step: 'treasurer', role: 'council', next: STATUS.PENDING_SA },
    [STATUS.PENDING_SA]: { step: 'sa_office', role: 'sa_office', next: STATUS.RECEIVED },
}

const MAX_COMMENT = 2000

// The position a pending form is waiting for
const assignedPosition = (form) => {
    if (form.status === STATUS.PENDING_SECRETARY) return form.secretary_position || PRESIDENT
    if (form.status === STATUS.PENDING_TREASURER) return TREASURER
    if (form.status === STATUS.PENDING_SA) return 'SA Office'
    return null
}

const getOffice = (email) => db.table('ead_office')
    .where({ email: String(email || '').toLowerCase(), active: true })
    .first()

const filesEad = async (teamid) => {
    if (!teamid) return true
    const row = await db.table('cca_secretary').where('teamid', teamid).first()
    return !(row && row.position === NO_EAD)
}

const secretaryPositionFor = async (teamid) => {
    if (!teamid) return PRESIDENT
    const row = await db.table('cca_secretary').where('teamid', teamid).first()
    return row && ROUTABLE_POSITIONS.includes(row.position) ? row.position : PRESIDENT
}

// Fingerprint of what the student submitted, stored with each approval
const dataHash = (form) => crypto.createHash('sha256')
    .update(JSON.stringify([form.form_type, form.committee_name, form.event_name, String(form.total_amount), form.data]))
    .digest('hex')

// Actions taken since the form was last (re)submitted: those are the ones that count
const currentCycle = (actions) => {
    let start = 0
    actions.forEach((a, i) => { if (a.action === 'submitted') start = i })
    return actions.slice(start)
}

// What an office account may do with a form right now, and why not if it can't
const allowedActions = (form, office, actions) => {
    const none = { can: [], reason: null }
    if (!office) return none
    const stepInfo = STEPS[form.status]
    if (!stepInfo) return { can: [], reason: 'No action is pending on this form' }
    if (stepInfo.role !== office.role) {
        return { can: [], reason: stepInfo.role === 'council' ? 'Waiting for the Student Council' : 'Waiting for the SA Office' }
    }
    if (stepInfo.step === 'treasurer') {
        if (office.position === COUNCIL_MAILBOX) {
            return { can: [], reason: 'The shared council@ mailbox can\'t approve as Treasurer. The Treasurer, or another council member\'s own mailbox, has to.' }
        }
        const cycle = currentCycle(actions)
        const secretaryApproval = cycle.find((a) => a.step === 'secretary' && a.action === 'approved')
        if (secretaryApproval && secretaryApproval.actor_email === office.email) {
            return { can: [], reason: 'You approved the secretary step of this form, so someone else has to approve it as Treasurer' }
        }
    }
    if (stepInfo.step === 'sa_office') return { can: ['receive', 'reject'], reason: null }
    return { can: ['approve', 'reject'], reason: null }
}

// Whether the office account is the one the form is waiting for (vs. acting on someone's behalf)
const isAssignedTo = (form, office) => {
    if (!office) return false
    if (form.status === STATUS.PENDING_SA) return office.role === 'sa_office'
    return office.role === 'council' && office.position === assignedPosition(form)
}

const cleanComment = (value) => {
    if (value === undefined || value === null) return ''
    return String(value).trim().slice(0, MAX_COMMENT)
}

module.exports = {
    STATUS,
    NO_EAD,
    filesEad,
    EDITABLE_STATUSES,
    PENDING_STATUSES,
    STEPS,
    TREASURER,
    PRESIDENT,
    COUNCIL_MAILBOX,
    SECRETARY_POSITIONS,
    ROUTABLE_POSITIONS,
    COUNCIL_POSITIONS,
    MAX_COMMENT,
    assignedPosition,
    getOffice,
    secretaryPositionFor,
    dataHash,
    currentCycle,
    allowedActions,
    isAssignedTo,
    cleanComment,
}
