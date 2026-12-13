const nodemailer = require("nodemailer")
require("dotenv").config()

// Sends through the institute Google Workspace account in .env (MAIL_USER / MAIL_PASSWORD,
// an app password). Set MAIL_MODE=log to print emails to the server log instead of sending
// them (useful for testing); MAIL_MODE=off disables email entirely.
const MAIL_MODE = (process.env.MAIL_MODE || 'send').toLowerCase()
const APP_URL = (process.env.APP_URL || 'https://teamsynapse.app/etrigan').replace(/\/+$/, '')
// MAIL_FROM sets the sender shown to recipients, e.g. "Etrigan EAD <ead@example.com>".
// Gmail only keeps a different address if it is a verified "Send mail as" alias of MAIL_USER;
// otherwise it shows MAIL_USER (with this display name).
const FROM = process.env.MAIL_FROM || `"Etrigan" <${process.env.MAIL_USER}>`
const REPLY_TO = process.env.MAIL_REPLY_TO || undefined

let transporter = null
const getTransporter = () => {
    if (!transporter) {
        const port = Number(process.env.MAIL_PORT) || 465
        transporter = nodemailer.createTransport({
            host: process.env.MAIL_HOST || 'smtp.gmail.com',
            port,
            secure: process.env.MAIL_SECURE ? process.env.MAIL_SECURE === 'true' : port === 465,
            // Google shows app passwords in groups of four; the spaces aren't part of it
            auth: { user: process.env.MAIL_USER, pass: String(process.env.MAIL_PASSWORD || '').replace(/\s+/g, '') },
        })
    }
    return transporter
}

const escapeHtml = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

const unique = (list) => [...new Set((list || []).filter(Boolean).map((e) => String(e).trim().toLowerCase()))]

// Never throws: a failed email must not undo or block a workflow step
const sendMail = async ({ to, cc, subject, text, html }) => {
    const toList = unique(to)
    const ccList = unique(cc).filter((e) => !toList.includes(e))
    if (!toList.length) return { sent: false, reason: 'no recipients' }
    if (MAIL_MODE === 'off') return { sent: false, reason: 'mail disabled' }
    if (MAIL_MODE === 'log' || !process.env.MAIL_USER) {
        console.log(`[mail:${MAIL_MODE === 'log' ? 'log' : 'not configured'}] to=${toList.join(',')} cc=${ccList.join(',')} subject="${subject}"`)
        return { sent: false, reason: 'logged only' }
    }
    try {
        await getTransporter().sendMail({
            from: FROM,
            replyTo: REPLY_TO,
            to: toList.join(', '),
            cc: ccList.length ? ccList.join(', ') : undefined,
            subject,
            text,
            html,
        })
        return { sent: true }
    } catch (err) {
        console.log('mail failed:', subject, '->', toList.join(','), err.message)
        return { sent: false, reason: err.message }
    }
}

// A plain, readable email: heading, a few lines, one button
const layout = ({ heading, lines, buttonText, buttonUrl, footer }) => {
    const htmlLines = lines.map((l) => `<p style="margin:0 0 12px;line-height:1.5">${l.html ?? escapeHtml(l)}</p>`).join('')
    const html = `<!doctype html><html><body style="margin:0;padding:24px;background:#f6f6f6;font-family:Arial,Helvetica,sans-serif;color:#222">
<div style="max-width:560px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden;border:1px solid #e5e5e5">
<div style="height:6px;background:#C02E2E"></div>
<div style="padding:24px 28px">
<p style="margin:0 0 4px;font-size:13px;color:#C02E2E;font-weight:bold;letter-spacing:.5px">ETRIGAN · EAD</p>
<h1 style="margin:0 0 16px;font-size:20px">${escapeHtml(heading)}</h1>
${htmlLines}
${buttonUrl ? `<p style="margin:20px 0 8px"><a href="${escapeHtml(buttonUrl)}" style="display:inline-block;background:#C02E2E;color:#fff;text-decoration:none;padding:11px 20px;border-radius:8px;font-weight:bold">${escapeHtml(buttonText)}</a></p>` : ''}
<p style="margin:20px 0 0;font-size:12px;color:#888">${escapeHtml(footer || 'Sent automatically by Etrigan, the IIM Lucknow student portal. Sign in with your @iiml.ac.in Google account to open it.')}</p>
</div></div></body></html>`
    const text = [heading, '', ...lines.map((l) => l.text ?? l), '', buttonUrl ? `${buttonText}: ${buttonUrl}` : '', '', footer || 'Sent automatically by Etrigan.'].join('\n')
    return { html, text }
}

module.exports = { sendMail, layout, escapeHtml, APP_URL }
