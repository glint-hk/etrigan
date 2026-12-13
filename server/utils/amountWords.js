// Indian-format amounts ("Rupees One Lakh Twenty Thousand Only"), same as the client's eadUtils
const ONES = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten",
    "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"]
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"]

const belowHundred = (n) => (n < 20 ? ONES[n] : `${TENS[Math.floor(n / 10)]}${n % 10 ? " " + ONES[n % 10] : ""}`)
const belowThousand = (n) => {
    const h = Math.floor(n / 100)
    const r = n % 100
    return [h ? `${ONES[h]} Hundred` : "", r ? belowHundred(r) : ""].filter(Boolean).join(" ")
}
const integerToWords = (n) => {
    if (n === 0) return "Zero"
    const parts = []
    const crore = Math.floor(n / 10000000); n %= 10000000
    const lakh = Math.floor(n / 100000); n %= 100000
    const thousand = Math.floor(n / 1000); n %= 1000
    if (crore) parts.push(`${integerToWords(crore)} Crore`)
    if (lakh) parts.push(`${belowHundred(lakh)} Lakh`)
    if (thousand) parts.push(`${belowHundred(thousand)} Thousand`)
    if (n) parts.push(belowThousand(n))
    return parts.join(" ")
}

const toNumber = (v) => {
    const n = Number(v)
    return Number.isFinite(n) ? n : 0
}

const amountInWords = (v) => {
    const value = Math.round(toNumber(v) * 100) / 100
    if (value <= 0) return ""
    const rupees = Math.floor(value)
    const paise = Math.round((value - rupees) * 100)
    let words = `Rupees ${integerToWords(rupees)}`
    if (paise) words += ` and ${belowHundred(paise)} Paise`
    return `${words} Only`
}

const formatINR = (v) => toNumber(v).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })

module.exports = { amountInWords, formatINR, toNumber }
