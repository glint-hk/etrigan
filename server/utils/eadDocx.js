// Fills the institute's own EAD Word templates, so the SA Office receives a document that
// looks exactly like the original .docx with the student's details typed in, plus the
// council's digital approvals in the signature boxes.
//
// Word stores text as runs inside paragraphs (<w:p><w:r><w:t>…</w:t></w:r></w:p>), so the
// helpers below rewrite whole paragraphs or table cells and keep the template's formatting.
const fs = require("fs")
const path = require("path")
const JSZip = require("jszip")
const { amountInWords, formatINR, toNumber } = require("./amountWords")

const TEMPLATE_DIR = process.env.EAD_TEMPLATE_DIR || path.join(__dirname, "../../private/downloads")
const TEMPLATES = {
    approval: "EAD_Approval_ Form_2026.docx",
    reimbursement: "REIMBURSEMENT_EAD.docx",
}

// ---------- XML helpers ----------

const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]))
// Word rejects control characters in text
const clean = (s) => String(s ?? "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")

const PARA_RE = /<w:p(?: [^>]*?)?\/>|<w:p(?: [^>]*)?>[\s\S]*?<\/w:p>/g
const RUN_RE = /<w:r(?: [^>]*)?>[\s\S]*?<\/w:r>/g
const TABLE_RE = /<w:tbl>[\s\S]*?<\/w:tbl>/g
const ROW_RE = /<w:tr(?: [^>]*)?>[\s\S]*?<\/w:tr>/g
const CELL_RE = /<w:tc(?: [^>]*)?>[\s\S]*?<\/w:tc>/g

const paraText = (p) => [...p.matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>/g)].map((m) => m[1]).join("")

// Run formatting to reuse: the first run's, else the paragraph mark's
const baseRPr = (p) => {
    const run = p.match(RUN_RE)
    const fromRun = run && run[0].match(/<w:rPr>[\s\S]*?<\/w:rPr>/)
    if (fromRun) return fromRun[0]
    const pPr = p.match(/<w:pPr>[\s\S]*?<\/w:pPr>/)
    const fromMark = pPr && pPr[0].match(/<w:rPr>[\s\S]*?<\/w:rPr>/)
    return fromMark ? fromMark[0] : ""
}

const styleRPr = (rPr, { bold = null, small = false, italic = false, color = null } = {}) => {
    let r = rPr || "<w:rPr></w:rPr>"
    // Typed-in values use plain text: no placeholder highlighting, colour or italics
    r = r.replace(/<w:highlight [^>]*\/>|<w:color [^>]*\/>|<w:i\/>|<w:iCs\/>|<w:u [^>]*\/>|<w:shd [^>]*\/>/g, "")
    if (bold === false) r = r.replace(/<w:b\/>|<w:bCs\/>|<w:b w:val="[^"]*"\/>|<w:bCs w:val="[^"]*"\/>/g, "")
    if (bold === true && !/<w:b\/>/.test(r)) r = r.replace("<w:rPr>", "<w:rPr><w:b/>")
    if (italic) r = r.replace("</w:rPr>", "<w:i/></w:rPr>")
    if (color) r = r.replace("</w:rPr>", `<w:color w:val="${color}"/></w:rPr>`)
    if (small) r = r.replace(/<w:sz w:val="\d+"\/>/g, "").replace(/<w:szCs w:val="\d+"\/>/g, "").replace("</w:rPr>", '<w:sz w:val="16"/><w:szCs w:val="16"/></w:rPr>')
    return r
}

// One or more runs for a value; "\n" becomes a line break
const runs = (text, rPr) => clean(text).split("\n")
    .map((line, i) => `<w:r>${rPr}${i ? "<w:br/>" : ""}<w:t xml:space="preserve">${esc(line)}</w:t></w:r>`)
    .join("")

const openTag = (p) => p.match(/^<w:p(?: [^>]*?)?\/?>/)[0].replace(/\/>$/, ">")
const pPrOf = (p) => (p.match(/<w:pPr>[\s\S]*?<\/w:pPr>/) || [""])[0]

// Replace a paragraph's text, keeping its paragraph formatting and first run's font
const setParagraph = (p, text, opts = {}) =>
    `${openTag(p)}${pPrOf(p)}${runs(text, styleRPr(baseRPr(p), opts))}</w:p>`

// "Label: value" with the label in the template's (bold) style and the value in plain text
const setLabelValue = (p, label, value) => {
    const rPr = baseRPr(p)
    return `${openTag(p)}${pPrOf(p)}${runs(label, styleRPr(rPr, { bold: true }))}${value ? runs(value, styleRPr(rPr, { bold: false })) : ""}</w:p>`
}

// Add a value at the end of a paragraph
const appendToParagraph = (p, value) => {
    if (!value) return p
    const r = runs(value, styleRPr(baseRPr(p), { bold: false }))
    if (/\/>$/.test(p) && !/<\/w:p>$/.test(p)) return `${openTag(p)}${r}</w:p>`
    return p.replace(/<\/w:p>$/, `${r}</w:p>`)
}

// Replace the first match of `find` (text or RegExp) inside a paragraph; it must sit within one run
const replaceInParagraph = (p, find, replacement) => {
    let done = false
    const test = (t) => (find instanceof RegExp ? new RegExp(find.source).test(t) : t.includes(find))
    return p.replace(/(<w:t(?: [^>]*)?>)([^<]*)(<\/w:t>)/g, (m, a, t, b) => {
        if (done || !test(t)) return m
        done = true
        const value = esc(clean(replacement))
        return `<w:t xml:space="preserve">${find instanceof RegExp ? t.replace(new RegExp(find.source), () => value) : t.replace(find, () => value)}${b}`
    })
}

// Dotted blanks in the templates ("………………..") vary in length
const DOTS = /[…\.]{3,}/

const mapParagraphs = (xml, fn) => xml.replace(PARA_RE, (p) => fn(p, paraText(p)))

// Small grey "approved on Etrigan" note added to a signature box
const stampParagraph = (likeP, text) => {
    if (!text) return ""
    return `<w:p>${pPrOf(likeP).replace(/<w:jc [^>]*\/>/, "")}${runs(text, styleRPr(baseRPr(likeP), { bold: false, small: true, italic: true, color: "1F6F43" }))}</w:p>`
}

// ---------- table helpers ----------

const splitTables = (xml) => {
    const parts = []
    let last = 0
    for (const m of xml.matchAll(TABLE_RE)) {
        parts.push(xml.slice(last, m.index), m[0])
        last = m.index + m[0].length
    }
    parts.push(xml.slice(last))
    return parts // even indexes: text between tables, odd: tables
}
const joinTables = (parts) => parts.join("")
const tableAt = (parts, n) => 2 * n + 1

const rowsOf = (table) => [...table.matchAll(ROW_RE)].map((m) => m[0])
const cellsOf = (row) => [...row.matchAll(CELL_RE)].map((m) => m[0])

const withRows = (table, rows) => {
    const first = table.search(ROW_RE)
    const lastRow = [...table.matchAll(ROW_RE)].pop()
    const end = lastRow.index + lastRow[0].length
    return table.slice(0, first) + rows.join("") + table.slice(end)
}

const withCells = (row, cells) => {
    const list = [...row.matchAll(CELL_RE)]
    let out = row.slice(0, list[0].index)
    list.forEach((m, i) => {
        out += cells[i]
        const next = list[i + 1]
        out += row.slice(m.index + m[0].length, next ? next.index : undefined)
    })
    return out
}

// Put text in a cell's first paragraph and drop its other paragraphs
const setCell = (cell, text, opts) => {
    const paras = [...cell.matchAll(PARA_RE)]
    if (!paras.length) return cell
    const first = paras[0]
    const lastP = paras[paras.length - 1]
    return cell.slice(0, first.index) + setParagraph(first[0], text, opts) + cell.slice(lastP.index + lastP[0].length)
}

const setRowCells = (row, values) => withCells(row, cellsOf(row).map((c, i) => (values[i] === undefined ? c : setCell(c, values[i]))))

// Word complains about duplicate paragraph ids, so cloned rows get none
const stripIds = (xml) => xml.replace(/ w14:(paraId|textId)="[^"]*"/g, "")

// Fill `count` data rows starting at `startRow`, cloning the last template row when more are needed
const fillRows = (table, startRow, templateCount, items, toCells) => {
    const rows = rowsOf(table)
    const dataRows = rows.slice(startRow, startRow + templateCount)
    const filled = []
    const n = Math.max(items.length, templateCount)
    for (let i = 0; i < n; i++) {
        const base = i < dataRows.length ? dataRows[i] : stripIds(dataRows[dataRows.length - 1])
        filled.push(i < items.length ? setRowCells(base, toCells(items[i], i)) : setRowCells(base, toCells(null, i)))
    }
    return withRows(table, [...rows.slice(0, startRow), ...filled, ...rows.slice(startRow + templateCount)])
}

// ---------- formatting ----------

const IST = { timeZone: "Asia/Kolkata" }
const formatDate = (iso) => {
    if (!iso) return ""
    const [y, m, d] = String(iso).split("-")
    return y && m && d ? `${d}/${m}/${y}` : String(iso)
}
const formatStamp = (ts) => new Date(ts).toLocaleString("en-IN", { ...IST, day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: true })
const money = (v) => (v === "" || v === null || v === undefined ? "" : formatINR(v))
const rsWithWords = (v) => (toNumber(v) > 0 ? `Rs. ${formatINR(v)} (${amountInWords(v)})` : "")

const approvalStamp = (a, verb = "Approved") => {
    if (!a) return ""
    const behalf = a.on_behalf_of ? ` on behalf of the ${a.on_behalf_of}` : ""
    return `${verb} digitally on Etrigan\n${formatStamp(a.created_at)}\nby ${a.actor_email}${behalf}`
}

// Last approvals of the current cycle
const signatures = (actions) => {
    let start = 0
    actions.forEach((a, i) => { if (a.action === "submitted") start = i })
    const cycle = actions.slice(start)
    return {
        submitted: cycle.find((a) => a.action === "submitted"),
        secretary: cycle.find((a) => a.step === "secretary" && a.action === "approved"),
        treasurer: cycle.find((a) => a.step === "treasurer" && a.action === "approved"),
        received: cycle.find((a) => a.step === "sa_office" && a.action === "received"),
    }
}

// Approval trail appended at the end of the document (also lists comments)
const trailParagraphs = (likeP, form, actions, extras = {}) => {
    if (!actions.length) return ""
    const label = { submitted: "Submitted", approved: "Approved", rejected: "Returned", received: "Received", withdrawn: "Withdrawn" }
    const step = { student: "Applicant", secretary: "Secretary", treasurer: "Treasurer", sa_office: "SA Office" }
    const lines = [`Etrigan approval record (EAD #${form.id})`]
    for (const a of actions) {
        const who = a.step === "student" ? (a.actor_name || a.actor_peopleid) : `${a.actor_position}${a.on_behalf_of ? ` (on behalf of ${a.on_behalf_of})` : ""} <${a.actor_email}>`
        lines.push(`${formatStamp(a.created_at)} · ${step[a.step]} · ${label[a.action] || a.action} by ${who}${a.comment ? ` · “${a.comment}”` : ""}`)
    }
    const sa = form.sa || {}
    const saBits = [
        sa.met_at ? `met the applicant on ${formatStamp(sa.met_at)}` : null,
        sa.received_at ? `received on ${formatStamp(sa.received_at)}` : null,
        sa.iom_no ? `IOM no. ${sa.iom_no}${sa.iom_date ? ` dated ${formatDate(sa.iom_date)}` : ""}` : null,
    ].filter(Boolean)
    if (saBits.length) lines.push(`SA Office: ${saBits.join(" · ")}`)
    const files = extras.attachments || []
    if (files.length) lines.push(`Attachments on Etrigan (${files.length}): ${files.map((f) => `${f.kind_label} – ${f.name}`).join("; ")}`)
    return lines.map((l, i) => `<w:p>${runs(l, styleRPr(baseRPr(likeP), { bold: i === 0, small: true, color: i === 0 ? null : "444444" }))}</w:p>`).join("")
}

const insertBeforeSectPr = (xml, extra) => {
    const i = xml.lastIndexOf("<w:sectPr")
    return i < 0 ? xml.replace("</w:body>", `${extra}</w:body>`) : xml.slice(0, i) + extra + xml.slice(i)
}

// ---------- the two forms ----------

const fillApproval = (xml, form, sig, people, actions, extras) => {
    const d = form.data || {}
    const items = (d.items || []).filter((r) => r.nature || r.estimated !== "" || r.advance !== "")
    const estimated = items.reduce((s, r) => s + toNumber(r.estimated), 0)
    const advance = items.reduce((s, r) => s + toNumber(r.advance), 0)
    let likeP = ""

    xml = mapParagraphs(xml, (p, t) => {
        if (t.startsWith("To,") && t.includes("Date:")) return appendToParagraph(p, ` ${formatDate(d.date)}`)
        if (t.includes("Cum Advance Approval for &lt;Event Name&gt;")) return replaceInParagraph(p, "&lt;Event Name&gt;", form.event_name)
        if (t === "Committee:") { likeP = p; return appendToParagraph(p, ` ${form.committee_name}`) }
        if (t.startsWith("Event Name:")) return setLabelValue(p, "Event Name: ", form.event_name)
        if (t === "Brief Description:") return setLabelValue(p, "Brief Description: ", d.description)
        if (t.startsWith("Dates, time, and duration:")) return setLabelValue(p, "Dates, time, and duration: ", d.schedule)
        if (t.startsWith("Participation:")) return setLabelValue(p, "Participation: ", d.participation)
        if (t.startsWith("Non-financial:")) return setLabelValue(p, "Non-financial: ", d.non_financial)
        if (t.startsWith("Estimated Purchases/Expenditures")) return setLabelValue(p, "Estimated Purchases/Expenditures*: ", rsWithWords(estimated))
        if (t.startsWith("Details of prize to be awarded")) return setLabelValue(p, "Details of prize to be awarded: ", d.prizes)
        if (t.startsWith("Budget Head:")) return setLabelValue(p, "Budget Head: ", d.budget_head)
        if (t.startsWith("Advance Amount:")) return setLabelValue(p, "Advance Amount: ", d.advance_required && advance > 0 ? rsWithWords(advance) : "NA")
        const receivedAt = form.sa?.received_at || sig.received?.created_at
        if (t.startsWith("Received on date") && receivedAt) {
            const at = new Date(receivedAt)
            return setParagraph(p, `Received on date ${at.toLocaleDateString("en-IN", IST)}   Time ${at.toLocaleTimeString("en-IN", { ...IST, hour: "2-digit", minute: "2-digit" })}${sig.received ? `   (on Etrigan, by ${sig.received.actor_email})` : ""}`)
        }
        if (t.startsWith("IOM No") && form.sa?.iom_no) {
            return setParagraph(p, `IOM No. ${form.sa.iom_no}   Dated ${form.sa.iom_date ? formatDate(form.sa.iom_date) : "………………"}   Signature of SA staff………………………………`)
        }
        return p
    })

    const parts = splitTables(xml)
    // Table 0: estimated expenses (5 template rows, then the total row)
    parts[tableAt(parts, 0)] = (() => {
        let t = fillRows(parts[tableAt(parts, 0)], 1, 5, items, (r, i) => (r ? [String(i + 1), r.nature, money(r.estimated), money(r.advance), r.spc] : ["", "", "", "", ""]))
        const rows = rowsOf(t)
        const total = rows.length - 1
        rows[total] = setRowCells(rows[total], [undefined, undefined, formatINR(estimated), formatINR(advance), undefined])
        return withRows(t, rows)
    })()

    // Table 1: signatures — header, two blank rows (signature space), names, positions, IDs
    parts[tableAt(parts, 1)] = (() => {
        const t = parts[tableAt(parts, 1)]
        const rows = rowsOf(t)
        const stampRow = cellsOf(rows[2])
        const stamps = [approvalStamp(sig.submitted, "Submitted"), approvalStamp(sig.secretary), approvalStamp(sig.treasurer)]
        rows[2] = withCells(rows[2], stampRow.map((c, i) => (stamps[i] ? setCell(c, stamps[i], { bold: false, small: true, italic: true, color: "1F6F43" }) : c)))
        rows[3] = setRowCells(rows[3], [d.applicant_name || "", people.secretaryName || "", people.treasurerName || ""])
        rows[4] = setRowCells(rows[4], [form.committee_name || "", people.secretaryPosition || "Secretary-in-charge", undefined])
        rows[5] = setRowCells(rows[5], [[d.applicant_pgpid, d.applicant_mobile].filter(Boolean).join(", "), undefined, undefined])
        return withRows(t, rows)
    })()

    // Table 3: bank details for the advance (annexure)
    if (d.advance_required) {
        parts[tableAt(parts, 3)] = (() => {
            const t = parts[tableAt(parts, 3)]
            const rows = rowsOf(t)
            rows[1] = setRowCells(rows[1], [d.bank?.holder || "", d.bank?.bank_name || "", d.bank?.account_no || "", d.bank?.ifsc || ""])
            return withRows(t, rows)
        })()
    }

    xml = joinTables(parts)
    return insertBeforeSectPr(xml, trailParagraphs(likeP, form, actions, extras))
}

const fillReimbursement = (xml, form, sig, people, actions, extras) => {
    const d = form.data || {}
    const items = (d.items || []).filter((r) => r.nature || r.vendor || r.bill_no || r.amount !== "")
    const neft = (d.neft || []).filter((r) => r.in_favour || r.account_details || r.amount !== "")
    const total = items.reduce((s, r) => s + toNumber(r.amount), 0)
    let likeP = ""

    xml = mapParagraphs(xml, (p, t) => {
        if (t === "Date:") { likeP = p; return appendToParagraph(p, ` ${formatDate(d.date)}`) }
        if (t.includes("Reimbursement of Bills for :")) return replaceInParagraph(p, DOTS, form.event_name)
        if (t.includes("needed to be reimbursed for the event")) {
            const out = replaceInParagraph(p, DOTS, `${form.event_name}${form.committee_name ? ` (${form.committee_name})` : ""} `)
            return d.event_date ? replaceInParagraph(out, /held on […\.]+/, `held on ${d.event_date}`) : out
        }
        if (t.startsWith("Amount approved") && d.approved_amount !== "" && d.approved_amount !== undefined) {
            return replaceInParagraph(p, DOTS, `Rs. ${formatINR(d.approved_amount)}`)
        }
        return p
    })

    const parts = splitTables(xml)
    // Table 0: bills (4 template rows: Sr, nature, vendor, bill no., bill date, amount), then the total row
    parts[tableAt(parts, 0)] = (() => {
        let t = fillRows(parts[tableAt(parts, 0)], 1, 4, items, (r, i) => (r ? [String(i + 1), r.nature, r.vendor, r.bill_no, formatDate(r.bill_date), money(r.amount)] : ["", "", "", "", "", ""]))
        const rows = rowsOf(t)
        const last = rows.length - 1
        rows[last] = setRowCells(rows[last], [undefined, undefined, undefined, formatINR(total)])
        return withRows(t, rows)
    })()

    // Table 1: NEFT payees
    parts[tableAt(parts, 1)] = fillRows(parts[tableAt(parts, 1)], 1, 1, neft, (r, i) => (r
        ? [String(i + 1), [r.in_favour, r.account_details].filter(Boolean).join("\n"), money(r.amount)]
        : ["1", "", ""]))

    // Table 2: signatures (applicant, secretary, treasurer), each with its digital stamp on top
    parts[tableAt(parts, 2)] = (() => {
        const t = parts[tableAt(parts, 2)]
        const rows = rowsOf(t)
        const cells = cellsOf(rows[1]).map((cell, i) => {
            let c = mapParagraphs(cell, (p, text) => {
                if (i === 0 && text.includes("Committee") && text.includes("POC")) return setParagraph(p, `${d.applicant_name || "______________"}, Committee Member / POC`)
                if (i === 0 && text === "PGP ID") return setParagraph(p, `PGP ID: ${d.applicant_pgpid || ""}`)
                if (i === 1 && /^_+$/.test(text)) return setParagraph(p, people.secretaryName || "________________________")
                if (i === 1 && text === "Secretary") return setParagraph(p, people.secretaryPosition || "Secretary")
                if (i === 2 && text.includes("Treasurer")) return setParagraph(p, `${people.treasurerName || "____________"}\nTreasurer`)
                return p
            })
            const stamp = [approvalStamp(sig.submitted, "Submitted"), approvalStamp(sig.secretary), approvalStamp(sig.treasurer)][i]
            if (stamp) {
                const firstP = c.match(PARA_RE)
                if (firstP) c = c.replace(firstP[0], stampParagraph(firstP[0], stamp) + firstP[0])
            }
            return c
        })
        rows[1] = withCells(rows[1], cells)
        return withRows(t, rows)
    })()

    xml = joinTables(parts)
    return insertBeforeSectPr(xml, trailParagraphs(likeP, form, actions, extras))
}

// form: serialized EAD form (with data); actions: ead_action rows (oldest first);
// people: { secretaryName, secretaryPosition, treasurerName }
const buildEadDocx = async (form, actions, people, extras = {}) => {
    const file = path.join(TEMPLATE_DIR, TEMPLATES[form.form_type])
    const zip = await JSZip.loadAsync(fs.readFileSync(file))
    const docPath = "word/document.xml"
    let xml = await zip.file(docPath).async("string")
    const sig = signatures(actions)
    xml = form.form_type === "approval"
        ? fillApproval(xml, form, sig, people, actions, extras)
        : fillReimbursement(xml, form, sig, people, actions, extras)
    zip.file(docPath, xml)
    return zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" })
}

const docxFileName = (form) => {
    const kind = form.form_type === "approval" ? "EAD Approval" : "EAD Reimbursement"
    const safe = `${kind} - ${form.committee_name || "CCA"} - ${form.event_name}`.replace(/[\\/:*?"<>|\r\n]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 120)
    return `${safe}.docx`
}

module.exports = { buildEadDocx, docxFileName, TEMPLATE_DIR, TEMPLATES }
