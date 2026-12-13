const { Router } = require("express")
const fs = require("fs")
const multer = require("multer")

const { db } = require("../db/db")
const authMiddleware = require("../middleware/authmiddleware")
const { formatName } = require("../utils/utils")
const wf = require("../utils/eadWorkflow")
const { notifyTransition } = require("../utils/eadNotify")
const { buildEadDocx, docxFileName } = require("../utils/eadDocx")
const att = require("../utils/eadAttachments")

const EADRouter = Router({ caseSensitive: false })

const FORM_TYPES = ['approval', 'reimbursement']
const MAX_ROWS = 50
const { STATUS } = wf

// ---------- sanitising helpers: only whitelisted fields are ever stored ----------

const str = (v, max = 500) => (v === undefined || v === null ? '' : String(v)).trim().slice(0, max)
const longStr = (v) => str(v, 5000)

const amount = (v) => {
    if (v === '' || v === undefined || v === null) return ''
    const n = Number(v)
    if (!Number.isFinite(n) || n < 0 || n > 1e10) return ''
    return Math.round(n * 100) / 100
}

const sum = (rows, key) => rows.reduce((acc, r) => acc + (typeof r[key] === 'number' ? r[key] : 0), 0)

const rows = (list, mapRow) => (Array.isArray(list) ? list : [])
    .slice(0, MAX_ROWS)
    .map(mapRow)

// YYYY-MM-DD, or null
const isoDate = (v) => {
    const s = str(v, 10)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return null
    const d = new Date(`${s}T00:00:00Z`)
    return Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== s ? null : s
}
// mysql2 returns DATE columns as a local-midnight Date
const dateOut = (d) => {
    if (!d) return null
    if (typeof d === 'string') return d.slice(0, 10)
    const pad = (n) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

// Secretary and Treasurer names are not typed by the student: they come from the approvals
const sanitizeApproval = (d) => {
    const items = rows(d.items, (r = {}) => ({
        nature: str(r.nature),
        estimated: amount(r.estimated),
        advance: amount(r.advance),
        spc: r.spc === 'Yes' ? 'Yes' : r.spc === 'No' ? 'No' : '',
    }))
    return {
        date: str(d.date, 20),
        description: longStr(d.description),
        schedule: longStr(d.schedule),
        participation: longStr(d.participation),
        non_financial: longStr(d.non_financial),
        items,
        prizes: longStr(d.prizes),
        budget_head: str(d.budget_head),
        advance_required: !!d.advance_required,
        applicant_name: str(d.applicant_name),
        applicant_pgpid: str(d.applicant_pgpid, 32),
        applicant_mobile: str(d.applicant_mobile, 20),
        bank: {
            holder: str(d.bank?.holder),
            bank_name: str(d.bank?.bank_name),
            account_no: str(d.bank?.account_no, 40),
            ifsc: str(d.bank?.ifsc, 20).toUpperCase(),
        },
        _totals: { estimated: sum(items, 'estimated'), advance: sum(items, 'advance') },
    }
}

const sanitizeReimbursement = (d) => {
    const items = rows(d.items, (r = {}) => ({
        nature: str(r.nature),
        vendor: str(r.vendor),
        bill_no: str(r.bill_no, 64),
        bill_date: str(r.bill_date, 20),
        amount: amount(r.amount),
    }))
    const neft = rows(d.neft, (r = {}) => ({
        in_favour: str(r.in_favour),
        account_details: str(r.account_details),
        amount: amount(r.amount),
    }))
    return {
        date: str(d.date, 20),
        event_date: str(d.event_date, 100),
        items,
        approved_amount: amount(d.approved_amount),
        neft,
        applicant_name: str(d.applicant_name),
        applicant_pgpid: str(d.applicant_pgpid, 32),
        _totals: { amount: sum(items, 'amount'), neft: sum(neft, 'amount') },
    }
}

const parseBody = async (body) => {
    const formType = body?.form_type
    if (!FORM_TYPES.includes(formType)) return { error: 'Invalid form type' }
    const eventName = str(body.event_name, 255)
    if (!eventName) return { error: 'Event name is required' }
    const data = formType === 'approval' ? sanitizeApproval(body.data || {}) : sanitizeReimbursement(body.data || {})
    const total = formType === 'approval' ? data._totals.estimated : data._totals.amount
    const approvalId = formType === 'reimbursement' && body.approval_form_id ? parseInt(body.approval_form_id, 10) : null

    // The CCA decides which secretary the form goes to, so it must be one of Etrigan's CCAs
    const committee = str(body.committee_name, 255)
    const team = committee ? await db.table('team').whereRaw('LOWER(teamname) = ?', [committee.toLowerCase()]).first() : null
    if (team && !(await wf.filesEad(team.teamid))) return { error: `${team.teamname} doesn't file EADs` }
    return {
        row: {
            form_type: formType,
            committee_name: team ? team.teamname : committee,
            teamid: team ? team.teamid : null,
            event_name: eventName,
            total_amount: total,
            approval_form_id: Number.isInteger(approvalId) ? approvalId : null,
            data: JSON.stringify(data),
        },
    }
}

// A reimbursement can only settle the student's own approval form, and only once the SA Office
// has received it. The approved amount is then taken from that form, not typed by the student.
const applyApprovalLink = async (row, peopleid, selfId = null) => {
    if (!row.approval_form_id) return null
    const linked = row.approval_form_id === selfId ? null : await db.table('ead_form')
        .where({ id: row.approval_form_id, peopleid, form_type: 'approval', status: STATUS.RECEIVED }).first()
    if (!linked) return 'You can only link an approval form of yours that the SA Office has received'
    const data = JSON.parse(row.data)
    data.approved_amount = Number(linked.total_amount)
    row.data = JSON.stringify(data)
    return null
}

const parseData = (f) => {
    try { return JSON.parse(f.data) } catch (e) { return {} }
}

const serialize = (f, withData = true) => {
    const out = {
        id: f.id,
        form_type: f.form_type,
        committee_name: f.committee_name,
        teamid: f.teamid,
        event_name: f.event_name,
        total_amount: Number(f.total_amount),
        status: f.status,
        waiting_for: wf.assignedPosition(f),
        secretary_position: f.secretary_position,
        approval_form_id: f.approval_form_id,
        submitted_at: f.submitted_at,
        stage_since: f.stage_since || null,
        created_at: f.created_at,
        updated_at: f.updated_at,
        editable: wf.EDITABLE_STATUSES.includes(f.status),
        withdrawable: wf.PENDING_STATUSES.includes(f.status),
        sa: {
            met_at: f.sa_met_at || null,
            received_at: f.sa_received_at || null,
            iom_no: f.sa_iom_no || null,
            iom_date: dateOut(f.sa_iom_date),
        },
    }
    if (withData) out.data = parseData(f)
    return out
}

const serializeAction = (a) => ({
    id: a.id,
    step: a.step,
    action: a.action,
    actor_name: a.actor_name,
    actor_email: a.step === 'student' ? null : a.actor_email,
    actor_position: a.actor_position,
    on_behalf_of: a.on_behalf_of,
    comment: a.comment,
    created_at: a.created_at,
})

const actionsOf = (formId) => db.table('ead_action').where('form_id', formId).orderBy('id', 'asc')
const attachmentsOf = (formId) => db.table('ead_attachment').where('form_id', formId).orderBy('id', 'asc')

const findOwnForm = (id, peopleid) => db.table('ead_form').where({ id: parseInt(id, 10) || 0, peopleid }).first()
const findForm = (id) => db.table('ead_form').where({ id: parseInt(id, 10) || 0 }).first()

const fail = (res, err) => {
    console.log(err)
    res.status(500).send({ 'success': false, 'data': null, 'error': 'Something unexpected has occurred, Please try again !' })
}
const bad = (res, status, error) => res.status(status).send({ 'success': false, 'data': null, 'error': error })

// Current holder of a council position (from the Student Council list), for the printed form
const holderName = async (position, office) => {
    if (!position) return ''
    const rep = await db.table('representatives')
        .where({ rep_type: 'Student Council', rep_position: position })
        .join('people', 'people.peopleid', 'representatives.studentid')
        .select('people.firstname', 'people.middlename', 'people.lastname').first()
    if (rep) return formatName(rep.firstname, rep.middlename, rep.lastname)
    if (office?.holder_name) return office.holder_name
    const row = await db.table('ead_office').where({ role: 'council', position, active: true }).whereNotNull('holder_name').first()
    return row?.holder_name || ''
}

const docxPeople = async (form, actions) => {
    const cycle = wf.currentCycle(actions)
    const sec = cycle.find((a) => a.step === 'secretary' && a.action === 'approved')
    const tre = cycle.find((a) => a.step === 'treasurer' && a.action === 'approved')
    const secretaryPosition = sec?.on_behalf_of || sec?.actor_position || form.secretary_position || null
    return {
        secretaryPosition,
        secretaryName: sec ? (sec.actor_name || '') : await holderName(secretaryPosition),
        treasurerName: tre ? (tre.actor_name || '') : await holderName(wf.TREASURER),
    }
}

const sendDocx = async (res, form, actions) => {
    const full = serialize(form)
    const attachments = (await attachmentsOf(form.id)).map(att.serializeAttachment)
    const buffer = await buildEadDocx(full, actions, await docxPeople(form, actions), { attachments })
    const name = docxFileName(full)
    res.set('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document')
    res.set('Content-Disposition', `attachment; filename="ead-${form.id}.docx"; filename*=UTF-8''${encodeURIComponent(name)}`)
    res.set('Cache-Control', 'private, no-store')
    res.set('X-Content-Type-Options', 'nosniff')
    res.send(buffer)
}

// Office accounts see every submitted form (the SA Office read-only until the council has
// approved it, so it can note that it met the applicant). Drafts stay private.
const officeCanSee = (form, office) => !!(form && office && form.status !== STATUS.DRAFT)

// Office accounts (council role mailboxes, SA Office) only
const requireOffice = async (req, res, next) => {
    try {
        const office = await wf.getOffice(res.locals.email)
        if (!office) return bad(res, 403, 'Only Student Council and SA Office accounts can open the EAD inbox')
        res.locals.office = office
        next()
    } catch (err) { fail(res, err) }
}

// EADs are filed by students only (not office, faculty or staff accounts)
const requireStudent = async (req, res, next) => {
    try {
        const person = await db.table('people').where('peopleid', res.locals.peopleid).select('type').first()
        if (!person || person.type !== 'student') return bad(res, 403, 'Only students can file EAD forms')
        next()
    } catch (err) { fail(res, err) }
}

// Uploads are held in memory, checked, then written under a random name
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: att.MAX_BYTES, files: 1, fields: 5, fieldSize: 1024 },
}).single('file')

// ======================= student routes =======================

// Details used to pre-fill a new form: the user's name/ID/mobile and the teams they belong to
EADRouter.get("/prefill", authMiddleware.verifyUser, async (req, res) => {
    const peopleid = res.locals.peopleid
    try {
        const person = await db.table('people').where('peopleid', peopleid)
            .select('peopleid', 'firstname', 'middlename', 'lastname', 'mobile_number').first()
        // CCAs that don't file EADs (the placement teams) aren't offered at all
        const noEad = db.table('cca_secretary').where('position', wf.NO_EAD).select('teamid')
        const myTeams = await db.table('team_student').where('team_student.studentid', peopleid)
            .innerJoin('team', 'team.teamid', 'team_student.teamid').whereNotIn('team.teamid', noEad)
            .select('team.teamid', 'team.teamname')
        const allTeams = await db.table('team')
            .leftJoin('cca_secretary', 'cca_secretary.teamid', 'team.teamid')
            .whereNotIn('team.teamid', noEad)
            .select('team.teamid', 'team.teamname', 'team.teamtype', 'cca_secretary.position as secretary_position')
            .orderBy('team.teamname')
        res.status(200).send({
            'success': true, 'error': null, 'data': {
                name: person ? formatName(person.firstname, person.middlename, person.lastname) : '',
                peopleid,
                mobile: person?.mobile_number || '',
                my_teams: myTeams,
                all_teams: allTeams.map((t) => ({ ...t, secretary_position: t.secretary_position || wf.PRESIDENT })),
                attachment_kinds: att.KINDS,
            },
        })
    } catch (err) { fail(res, err) }
})

// Tells the app whether this account is an approver, so it can show the inbox
EADRouter.get("/role", authMiddleware.verifyUser, async (req, res) => {
    try {
        const office = await wf.getOffice(res.locals.email)
        res.status(200).send({ 'success': true, 'error': null, 'data': office ? { role: office.role, position: office.position } : null })
    } catch (err) { fail(res, err) }
})

EADRouter.get("/forms", authMiddleware.verifyUser, async (req, res) => {
    try {
        const forms = await db.table('ead_form').where('peopleid', res.locals.peopleid).orderBy('updated_at', 'desc')
        // Last comment from a rejection, shown on the list so the student sees what to fix
        const ids = forms.map((f) => f.id)
        const rejections = ids.length ? await db.table('ead_action').whereIn('form_id', ids).where('action', 'rejected').orderBy('id', 'desc') : []
        const lastRejection = {}
        for (const r of rejections) if (!lastRejection[r.form_id]) lastRejection[r.form_id] = r
        const counts = ids.length ? await db.table('ead_attachment').whereIn('form_id', ids).select('form_id').count('* as n').groupBy('form_id') : []
        const attachmentCount = Object.fromEntries(counts.map((c) => [c.form_id, Number(c.n)]))
        res.status(200).send({
            'success': true, 'error': null,
            'data': forms.map((f) => ({
                ...serialize(f, false),
                attachment_count: attachmentCount[f.id] || 0,
                last_rejection: f.status === STATUS.REJECTED && lastRejection[f.id] ? serializeAction(lastRejection[f.id]) : null,
            })),
        })
    } catch (err) { fail(res, err) }
})

EADRouter.get("/forms/:id", authMiddleware.verifyUser, async (req, res) => {
    try {
        const form = await findOwnForm(req.params.id, res.locals.peopleid)
        if (!form) return bad(res, 404, 'Form not found')
        const [actions, attachments] = await Promise.all([actionsOf(form.id), attachmentsOf(form.id)])
        res.status(200).send({
            'success': true, 'error': null,
            'data': { ...serialize(form), history: actions.map(serializeAction), attachments: attachments.map(att.serializeAttachment) },
        })
    } catch (err) { fail(res, err) }
})

EADRouter.post("/forms", authMiddleware.verifyUser, requireStudent, async (req, res) => {
    const peopleid = res.locals.peopleid
    try {
        const { row, error } = await parseBody(req.body)
        if (error) return bad(res, 400, error)
        const linkError = await applyApprovalLink(row, peopleid)
        if (linkError) return bad(res, 400, linkError)
        const [id] = await db.table('ead_form').insert({ ...row, peopleid, status: STATUS.DRAFT })
        const form = await findOwnForm(id, peopleid)
        res.status(200).send({ 'success': true, 'data': serialize(form), 'error': null })
    } catch (err) { fail(res, err) }
})

EADRouter.put("/forms/:id", authMiddleware.verifyUser, requireStudent, async (req, res) => {
    const peopleid = res.locals.peopleid
    try {
        const { row, error } = await parseBody(req.body)
        if (error) return bad(res, 400, error)
        const existing = await findOwnForm(req.params.id, peopleid)
        if (!existing) return bad(res, 404, 'Form not found')
        if (!wf.EDITABLE_STATUSES.includes(existing.status)) return bad(res, 409, 'This form has been submitted for approval and can no longer be edited')
        if (existing.form_type !== row.form_type) return bad(res, 400, 'Form type cannot be changed')
        const linkError = await applyApprovalLink(row, peopleid, existing.id)
        if (linkError) return bad(res, 400, linkError)
        // Only while it is still editable, so a concurrent submission can't be overwritten
        const updated = await db.table('ead_form').where({ id: existing.id }).whereIn('status', wf.EDITABLE_STATUSES).update({ ...row, updated_at: new Date() })
        if (!updated) return bad(res, 409, 'This form has been submitted for approval and can no longer be edited')
        const form = await findOwnForm(existing.id, peopleid)
        res.status(200).send({ 'success': true, 'data': serialize(form), 'error': null })
    } catch (err) { fail(res, err) }
})

// Student sends the form for approval (first time, again after it was returned, or after withdrawing it)
EADRouter.post("/forms/:id/submit", authMiddleware.verifyUser, requireStudent, async (req, res) => {
    const peopleid = res.locals.peopleid
    try {
        const form = await findOwnForm(req.params.id, peopleid)
        if (!form) return bad(res, 404, 'Form not found')
        if (!wf.EDITABLE_STATUSES.includes(form.status)) return bad(res, 409, 'This form has already been submitted')
        if (!form.teamid) return bad(res, 400, 'Choose your CCA from the list before submitting, so the form reaches the right secretary')
        if (!(await wf.filesEad(form.teamid))) return bad(res, 400, `${form.committee_name} doesn't file EADs`)
        if (!(Number(form.total_amount) > 0)) return bad(res, 400, 'Add at least one amount before submitting')
        if (form.form_type === 'reimbursement') {
            const bills = await db.table('ead_attachment').where({ form_id: form.id, kind: 'bill' }).first()
            if (!bills) return bad(res, 400, 'Upload the bills (as PDF or photos) before submitting the reimbursement')
        }

        const position = await wf.secretaryPositionFor(form.teamid)
        const person = await db.table('people').where('peopleid', peopleid).first()
        const now = new Date()
        const ok = await db.transaction(async (trx) => {
            const n = await trx('ead_form').where({ id: form.id }).whereIn('status', wf.EDITABLE_STATUSES)
                .update({ status: STATUS.PENDING_SECRETARY, secretary_position: position, submitted_at: now, updated_at: now, stage_since: now, reminded_at: null })
            if (!n) return false
            await trx('ead_action').insert({
                form_id: form.id, step: 'student', action: 'submitted',
                actor_peopleid: peopleid, actor_email: res.locals.email,
                actor_name: person ? formatName(person.firstname, person.middlename, person.lastname) : null,
                actor_position: 'Applicant', data_hash: wf.dataHash(form), created_at: now,
            })
            return true
        })
        if (!ok) return bad(res, 409, 'This form has already been submitted')
        const updated = await findForm(form.id)
        notifyTransition(updated, { action: 'submitted' })
        res.status(200).send({ 'success': true, 'data': serialize(updated), 'error': null })
    } catch (err) { fail(res, err) }
})

// Student takes a submitted form back (e.g. sent by mistake). It returns to draft; the history stays.
EADRouter.post("/forms/:id/withdraw", authMiddleware.verifyUser, requireStudent, async (req, res) => {
    const peopleid = res.locals.peopleid
    try {
        const form = await findOwnForm(req.params.id, peopleid)
        if (!form) return bad(res, 404, 'Form not found')
        if (!wf.PENDING_STATUSES.includes(form.status)) {
            return bad(res, 409, form.status === STATUS.RECEIVED ? 'The SA Office has already received this form, so it can\'t be withdrawn' : 'Only forms that are being reviewed can be withdrawn')
        }
        const reason = wf.cleanComment(req.body?.reason)
        const person = await db.table('people').where('peopleid', peopleid).first()
        const now = new Date()
        const ok = await db.transaction(async (trx) => {
            const n = await trx('ead_form').where({ id: form.id, status: form.status })
                .update({ status: STATUS.DRAFT, updated_at: now, stage_since: null, reminded_at: null })
            if (!n) return false
            await trx('ead_action').insert({
                form_id: form.id, step: 'student', action: 'withdrawn',
                actor_peopleid: peopleid, actor_email: res.locals.email,
                actor_name: person ? formatName(person.firstname, person.middlename, person.lastname) : null,
                actor_position: 'Applicant', comment: reason || null, data_hash: wf.dataHash(form), created_at: now,
            })
            return true
        })
        if (!ok) return bad(res, 409, 'The form has just been acted on. Reload to see its current status.')
        const updated = await findForm(form.id)
        notifyTransition(updated, { action: 'withdrawn', prevStatus: form.status, prevPosition: wf.assignedPosition(form), comment: reason })
        res.status(200).send({ 'success': true, 'data': serialize(updated), 'error': null })
    } catch (err) { fail(res, err) }
})

EADRouter.delete("/forms/:id", authMiddleware.verifyUser, async (req, res) => {
    try {
        const existing = await findOwnForm(req.params.id, res.locals.peopleid)
        if (!existing) return bad(res, 404, 'Form not found')
        if (!wf.EDITABLE_STATUSES.includes(existing.status)) return bad(res, 409, 'Forms that are with the Student Council or SA Office can\'t be deleted')
        const files = await att.storedNamesOf([existing.id])
        await db.table('ead_form').where('id', existing.id).delete()
        files.forEach(att.unlinkQuietly)
        res.status(200).send({ 'success': true, 'data': { id: existing.id }, 'error': null })
    } catch (err) { fail(res, err) }
})

// ---------- attachments ----------

EADRouter.post("/forms/:id/attachments", authMiddleware.verifyUser, requireStudent, (req, res) => {
    upload(req, res, async (uploadErr) => {
        if (uploadErr) {
            const msg = uploadErr.code === 'LIMIT_FILE_SIZE' ? `Files can be at most ${att.MAX_BYTES / 1024 / 1024} MB` : 'Could not read the uploaded file'
            return bad(res, 400, msg)
        }
        try {
            const form = await findOwnForm(req.params.id, res.locals.peopleid)
            if (!form) return bad(res, 404, 'Form not found')
            if (!wf.EDITABLE_STATUSES.includes(form.status)) return bad(res, 409, 'Attachments can only be changed while the form is a draft or has been returned')
            if (!req.file) return bad(res, 400, 'Choose a file to upload')
            const kind = Object.keys(att.KINDS).includes(req.body?.kind) ? req.body.kind : null
            if (!kind) return bad(res, 400, 'Choose what the file is (quotation, bill, certificate…)')
            const type = att.sniff(req.file.buffer)
            if (!type) return bad(res, 400, 'Only PDF, JPG and PNG files can be attached')
            const [{ n }] = await db.table('ead_attachment').where('form_id', form.id).count('* as n')
            if (Number(n) >= att.MAX_PER_FORM) return bad(res, 400, `A form can have at most ${att.MAX_PER_FORM} attachments`)

            const stored = att.saveFile(req.file.buffer, type)
            let id
            try {
                [id] = await db.table('ead_attachment').insert({
                    form_id: form.id, kind, original_name: att.cleanName(req.file.originalname),
                    stored_name: stored, mime: type.mime, size: req.file.size, uploaded_by: res.locals.peopleid, created_at: new Date(),
                })
            } catch (e) { att.unlinkQuietly(stored); throw e }
            await db.table('ead_form').where('id', form.id).update({ updated_at: new Date() })
            const row = await db.table('ead_attachment').where('id', id).first()
            res.status(200).send({ 'success': true, 'error': null, 'data': att.serializeAttachment(row) })
        } catch (err) { fail(res, err) }
    })
})

EADRouter.delete("/forms/:id/attachments/:aid", authMiddleware.verifyUser, requireStudent, async (req, res) => {
    try {
        const form = await findOwnForm(req.params.id, res.locals.peopleid)
        if (!form) return bad(res, 404, 'Form not found')
        if (!wf.EDITABLE_STATUSES.includes(form.status)) return bad(res, 409, 'Attachments can only be changed while the form is a draft or has been returned')
        const row = await db.table('ead_attachment').where({ id: parseInt(req.params.aid, 10) || 0, form_id: form.id }).first()
        if (!row) return bad(res, 404, 'Attachment not found')
        await db.table('ead_attachment').where('id', row.id).delete()
        att.unlinkQuietly(row.stored_name)
        res.status(200).send({ 'success': true, 'error': null, 'data': { id: row.id } })
    } catch (err) { fail(res, err) }
})

// The owner, or any office account that can see the form
EADRouter.get("/attachments/:aid", authMiddleware.verifyUser, async (req, res) => {
    try {
        const row = await db.table('ead_attachment').where('id', parseInt(req.params.aid, 10) || 0).first()
        const form = row ? await findForm(row.form_id) : null
        let allowed = !!form && form.peopleid === res.locals.peopleid
        if (form && !allowed) allowed = officeCanSee(form, await wf.getOffice(res.locals.email))
        const file = allowed ? att.filePath(row.stored_name) : null
        if (!file || !fs.existsSync(file)) return bad(res, 404, 'Attachment not found')
        res.set('Content-Type', row.mime)
        res.set('Content-Disposition', `attachment; filename="ead-attachment-${row.id}"; filename*=UTF-8''${encodeURIComponent(row.original_name)}`)
        res.set('Cache-Control', 'private, no-store')
        res.set('X-Content-Type-Options', 'nosniff')
        res.sendFile(file)
    } catch (err) { fail(res, err) }
})

// Word file filled in from the institute template (owner, or any office account)
EADRouter.get("/forms/:id/docx", authMiddleware.verifyUser, async (req, res) => {
    try {
        let form = await findOwnForm(req.params.id, res.locals.peopleid)
        if (!form) {
            const office = await wf.getOffice(res.locals.email)
            const candidate = office ? await findForm(req.params.id) : null
            if (officeCanSee(candidate, office)) form = candidate
        }
        if (!form) return bad(res, 404, 'Form not found')
        await sendDocx(res, form, await actionsOf(form.id))
    } catch (err) { fail(res, err) }
})

// ======================= approver routes =======================

const reviewSummary = (f, office) => ({
    ...serialize(f, false),
    assigned_to_me: wf.isAssignedTo(f, office),
})

// Forms for the signed-in council / SA Office account
EADRouter.get("/inbox", authMiddleware.verifyUser, requireOffice, async (req, res) => {
    const office = res.locals.office
    try {
        const base = () => db.table('ead_form')
            .join('people', 'people.peopleid', 'ead_form.peopleid')
            .select('ead_form.*', 'people.firstname', 'people.middlename', 'people.lastname')
        const lists = {}
        if (office.role === 'council') {
            lists.pending = await base().whereIn('ead_form.status', [STATUS.PENDING_SECRETARY, STATUS.PENDING_TREASURER]).orderBy('ead_form.submitted_at', 'asc')
            const actedOn = db.table('ead_action').where('actor_email', office.email).select('form_id')
            lists.done = await base().whereIn('ead_form.id', actedOn).orderBy('ead_form.updated_at', 'desc').limit(100)
        } else {
            lists.pending = await base().where('ead_form.status', STATUS.PENDING_SA).orderBy('ead_form.stage_since', 'asc')
            // Still with the council: read-only, so the SA Office can note that it met the applicant
            lists.in_progress = await base().whereIn('ead_form.status', [STATUS.PENDING_SECRETARY, STATUS.PENDING_TREASURER]).orderBy('ead_form.submitted_at', 'asc')
            lists.done = await base().where('ead_form.status', STATUS.RECEIVED).orderBy('ead_form.updated_at', 'desc').limit(100)
            const returnedBySa = db.table('ead_action').where({ step: 'sa_office', action: 'rejected' }).select('form_id')
            lists.returned = await base().whereIn('ead_form.id', returnedBySa).whereNot('ead_form.status', STATUS.RECEIVED)
                .orderBy('ead_form.updated_at', 'desc').limit(100)
        }
        const withApplicant = (f) => ({ ...reviewSummary(f, office), applicant: formatName(f.firstname, f.middlename, f.lastname), applicant_id: f.peopleid })
        const pendingIds = new Set(lists.pending.map((f) => f.id))
        const data = { office: { role: office.role, position: office.position, email: office.email } }
        for (const [key, list] of Object.entries(lists)) {
            data[key] = (key === 'pending' ? list : list.filter((f) => !pendingIds.has(f.id))).map(withApplicant)
        }
        res.status(200).send({ 'success': true, 'error': null, data })
    } catch (err) { fail(res, err) }
})

EADRouter.get("/review/:id", authMiddleware.verifyUser, requireOffice, async (req, res) => {
    const office = res.locals.office
    try {
        const form = await findForm(req.params.id)
        if (!officeCanSee(form, office)) return bad(res, 404, 'Form not found')
        const [actions, attachments] = await Promise.all([actionsOf(form.id), attachmentsOf(form.id)])
        const applicant = await db.table('people').where('peopleid', form.peopleid).first()
        const { can, reason } = wf.allowedActions(form, office, actions)
        const isSa = office.role === 'sa_office'
        res.status(200).send({
            'success': true, 'error': null, 'data': {
                ...serialize(form),
                applicant: applicant ? formatName(applicant.firstname, applicant.middlename, applicant.lastname) : form.peopleid,
                applicant_id: form.peopleid,
                applicant_mobile: applicant?.mobile_number || null,
                history: actions.map(serializeAction),
                attachments: attachments.map(att.serializeAttachment),
                office: { role: office.role, position: office.position, email: office.email },
                assigned_to_me: wf.isAssignedTo(form, office),
                can, reason,
                // SA Office record: met tick on any submitted form, IOM details once it has reached them
                sa_record: isSa ? {
                    can_mark_met: true,
                    can_edit_iom: [STATUS.PENDING_SA, STATUS.RECEIVED].includes(form.status),
                    met_by: form.sa_met_by || null,
                    record_by: form.sa_record_by || null,
                } : null,
            },
        })
    } catch (err) { fail(res, err) }
})

// SA Office notes: met the applicant (tick), IOM no. and date
EADRouter.post("/review/:id/sa-record", authMiddleware.verifyUser, requireOffice, async (req, res) => {
    const office = res.locals.office
    try {
        if (office.role !== 'sa_office') return bad(res, 403, 'Only the SA Office can keep this record')
        const form = await findForm(req.params.id)
        if (!officeCanSee(form, office)) return bad(res, 404, 'Form not found')
        const body = req.body || {}
        const update = {}
        if (body.met !== undefined) {
            update.sa_met_at = body.met ? (form.sa_met_at || new Date()) : null
            update.sa_met_by = body.met ? (form.sa_met_by || office.email) : null
        }
        if (body.iom_no !== undefined || body.iom_date !== undefined) {
            if (![STATUS.PENDING_SA, STATUS.RECEIVED].includes(form.status)) return bad(res, 409, 'IOM details can be added once the council has approved the form')
            if (body.iom_no !== undefined) update.sa_iom_no = str(body.iom_no, 64) || null
            if (body.iom_date !== undefined) {
                if (body.iom_date && !isoDate(body.iom_date)) return bad(res, 400, 'IOM date is not a valid date')
                update.sa_iom_date = isoDate(body.iom_date)
            }
            update.sa_record_by = office.email
        }
        if (!Object.keys(update).length) return bad(res, 400, 'Nothing to save')
        await db.table('ead_form').where('id', form.id).update({ ...update, updated_at: new Date() })
        res.status(200).send({ 'success': true, 'error': null, 'data': serialize(await findForm(form.id), false) })
    } catch (err) { fail(res, err) }
})

// approve | reject | receive. A comment is optional, except when rejecting.
// receive may also carry the IOM no. and date.
EADRouter.post("/review/:id/:decision", authMiddleware.verifyUser, requireOffice, async (req, res) => {
    const office = res.locals.office
    const decision = req.params.decision
    if (!['approve', 'reject', 'receive'].includes(decision)) return bad(res, 404, 'Unknown action')
    const comment = wf.cleanComment(req.body?.comment)
    if (decision === 'reject' && comment.length < 3) return bad(res, 400, 'Please write a comment explaining why the form is being returned')
    if (decision === 'receive' && req.body?.iom_date && !isoDate(req.body.iom_date)) return bad(res, 400, 'IOM date is not a valid date')
    try {
        const form = await findForm(req.params.id)
        if (!form) return bad(res, 404, 'Form not found')
        const actions = await actionsOf(form.id)
        const { can, reason } = wf.allowedActions(form, office, actions)
        if (!can.includes(decision)) return bad(res, 403, reason || 'You can\'t do that on this form now')

        const stepInfo = wf.STEPS[form.status]
        const assigned = wf.assignedPosition(form)
        const onBehalf = stepInfo.role === 'council' && office.position !== assigned ? assigned : null
        const newStatus = decision === 'reject' ? STATUS.REJECTED : stepInfo.next
        const now = new Date()
        // The person's name for the printed form: the office holder, else the position
        const actorName = office.role === 'council'
            ? (await holderName(office.position, office)) || office.position
            : office.holder_name || office.position

        const formUpdate = {
            status: newStatus, updated_at: now, reminded_at: null,
            stage_since: wf.PENDING_STATUSES.includes(newStatus) ? now : null,
        }
        if (decision === 'receive') {
            formUpdate.sa_received_at = now
            const iomNo = str(req.body?.iom_no, 64)
            const iomDate = isoDate(req.body?.iom_date)
            if (iomNo) formUpdate.sa_iom_no = iomNo
            if (iomDate) formUpdate.sa_iom_date = iomDate
            if (iomNo || iomDate) formUpdate.sa_record_by = office.email
        }

        const ok = await db.transaction(async (trx) => {
            // Only if nobody else acted on it in the meantime
            const n = await trx('ead_form').where({ id: form.id, status: form.status }).update(formUpdate)
            if (!n) return false
            await trx('ead_action').insert({
                form_id: form.id,
                step: stepInfo.step,
                action: decision === 'approve' ? 'approved' : decision === 'reject' ? 'rejected' : 'received',
                actor_peopleid: res.locals.peopleid,
                actor_email: office.email,
                actor_name: actorName,
                actor_position: office.position,
                on_behalf_of: onBehalf,
                comment: comment || null,
                data_hash: wf.dataHash(form),
                created_at: now,
            })
            return true
        })
        if (!ok) return bad(res, 409, 'Someone else has just acted on this form. Reload to see its current status.')

        const updated = await findForm(form.id)
        notifyTransition(updated, {
            action: decision === 'approve' ? 'approved' : decision === 'reject' ? 'rejected' : 'received',
            office, onBehalf, comment, newStatus,
        })
        res.status(200).send({ 'success': true, 'data': serialize(updated, false), 'error': null })
    } catch (err) { fail(res, err) }
})

module.exports = EADRouter
