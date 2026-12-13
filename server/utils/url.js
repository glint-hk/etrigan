// Profile links (LinkedIn, personal page) are shown to every user as clickable links,
// so only plain https:// web addresses may be stored. Anything with another scheme
// (javascript:, data:, vbscript:, file: ...) is rejected.
const MAX_URL_LENGTH = 500

// Returns '' for an empty value, the normalised https URL for a valid one, or null if invalid.
// "www.linkedin.com/in/x" is accepted and stored as "https://www.linkedin.com/in/x";
// "http://..." is upgraded to https.
const normalizeProfileUrl = (value) => {
    if (value === undefined || value === null) return ''
    if (typeof value !== 'string') return null
    const raw = value.trim()
    if (raw === '') return ''
    if (raw.length > MAX_URL_LENGTH) return null

    let url
    try {
        // URL parsing strips the tabs/newlines browsers also ignore, so "java\tscript:" is caught here
        url = new URL(raw)
    } catch (e) {
        try { url = new URL('https://' + raw) } catch (e2) { return null }
    }
    if (url.protocol === 'http:') url.protocol = 'https:'
    if (url.protocol !== 'https:') return null
    if (!url.hostname.includes('.') || url.username || url.password) return null
    return url.href
}

module.exports = { normalizeProfileUrl, MAX_URL_LENGTH }
