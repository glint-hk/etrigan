// Approval chain: student -> secretary of the CCA -> Treasurer -> SA Office.
// The secretary's and Treasurer's names on the printed form come from their approvals.
export const EAD_STATUS_LABELS = {
    draft: "Draft",
    pending_secretary: "With the secretary",
    pending_treasurer: "With the Treasurer",
    pending_sa: "Approved · with the SA Office",
    received: "Received by the SA Office",
    rejected: "Returned for changes",
};

// Short description of where a form is, e.g. "Waiting for the Infrastructure & IT Secretary"
export const statusText = (form) => {
    if (form.status === "pending_secretary") return `Waiting for the ${form.waiting_for || "secretary"}`;
    if (form.status === "pending_treasurer") return "Waiting for the Treasurer";
    if (form.status === "pending_sa") return "Approved by the Student Council · with the SA Office";
    return EAD_STATUS_LABELS[form.status] || form.status;
};

// Shown to students once a form is submitted (confirm dialog, toast, list, view page, email)
export const SA_VISIT_TITLE = "Please visit the SA Office in person";
export const SA_VISIT_TEXT =
    "After submitting your EAD, drop by the SA Office once so they know you by face. " +
    "If they have any queries about your form, they can ask you there and then.";
export const SUBMITTED_STATUSES = ["pending_secretary", "pending_treasurer", "pending_sa"];

// The four stages shown as a progress bar
export const EAD_STAGES = [
    { key: "submitted", label: "Submitted" },
    { key: "secretary", label: "Secretary" },
    { key: "treasurer", label: "Treasurer" },
    { key: "sa_office", label: "SA Office" },
];

// How many stages are complete for a status (rejected forms show where they stopped)
export const stagesDone = (status) => ({
    draft: 0, rejected: 0, pending_secretary: 1, pending_treasurer: 2, pending_sa: 3, received: 4,
}[status] ?? 0);

export const EAD_ACTION_LABELS = {
    submitted: "Submitted",
    approved: "Approved",
    rejected: "Returned for changes",
    received: "Received",
    withdrawn: "Withdrawn",
};

// What an attachment is (same keys as the server)
export const ATTACHMENT_KINDS = {
    quote: "Quotation",
    bill: "Bill / invoice",
    certificate: "Certificate of genuineness",
    eoi: "EOI / participant list",
    other: "Other",
};
export const ATTACHMENT_ACCEPT = ".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png";
export const ATTACHMENT_MAX_MB = 10;

export const formatBytes = (n) => (n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

export const formatDay = (ts) => (ts ? new Date(ts).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "");

export const formatTimestamp = (ts) =>
    ts ? new Date(ts).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "";

export const EAD_TYPE_LABELS = {
    approval: "Event / Activity Approval",
    reimbursement: "Reimbursement of Bills",
};

export const todayISO = () => {
    const d = new Date();
    const off = d.getTimezoneOffset() * 60000;
    return new Date(d - off).toISOString().slice(0, 10);
};

export const formatDate = (iso) => {
    if (!iso) return "";
    const [y, m, d] = String(iso).split("-");
    return y && m && d ? `${d}/${m}/${y}` : iso;
};

export const toNumber = (v) => {
    const n = Number(v);
    return Number.isFinite(n) ? n : 0;
};

export const sumBy = (rows, key) => (rows || []).reduce((acc, r) => acc + toNumber(r[key]), 0);

export const formatINR = (v) =>
    toNumber(v).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const ONES = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten",
    "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

const belowHundred = (n) => (n < 20 ? ONES[n] : `${TENS[Math.floor(n / 10)]}${n % 10 ? " " + ONES[n % 10] : ""}`);

const belowThousand = (n) => {
    const h = Math.floor(n / 100);
    const r = n % 100;
    return [h ? `${ONES[h]} Hundred` : "", r ? belowHundred(r) : ""].filter(Boolean).join(" ");
};

// Indian numbering: crore, lakh, thousand
const integerToWords = (n) => {
    if (n === 0) return "Zero";
    const parts = [];
    const crore = Math.floor(n / 10000000);
    n %= 10000000;
    const lakh = Math.floor(n / 100000);
    n %= 100000;
    const thousand = Math.floor(n / 1000);
    n %= 1000;
    if (crore) parts.push(`${integerToWords(crore)} Crore`);
    if (lakh) parts.push(`${belowHundred(lakh)} Lakh`);
    if (thousand) parts.push(`${belowHundred(thousand)} Thousand`);
    if (n) parts.push(belowThousand(n));
    return parts.join(" ");
};

export const amountInWords = (v) => {
    const value = Math.round(toNumber(v) * 100) / 100;
    if (value <= 0) return "";
    const rupees = Math.floor(value);
    const paise = Math.round((value - rupees) * 100);
    let words = `Rupees ${integerToWords(rupees)}`;
    if (paise) words += ` and ${belowHundred(paise)} Paise`;
    return `${words} Only`;
};

export const emptyApprovalItem = () => ({ nature: "", estimated: "", advance: "", spc: "" });
export const emptyBillItem = () => ({ nature: "", vendor: "", bill_no: "", bill_date: "", amount: "" });
export const emptyNeftRow = () => ({ in_favour: "", account_details: "", amount: "" });

export const defaultApprovalData = (prefill) => ({
    date: todayISO(),
    description: "",
    schedule: "",
    participation: "",
    non_financial: "",
    items: [emptyApprovalItem(), emptyApprovalItem(), emptyApprovalItem()],
    prizes: "",
    budget_head: "",
    advance_required: false,
    applicant_name: prefill?.name || "",
    applicant_pgpid: prefill?.peopleid || "",
    applicant_mobile: prefill?.mobile || "",
    bank: { holder: "", bank_name: "", account_no: "", ifsc: "" },
});

export const defaultReimbursementData = (prefill) => ({
    date: todayISO(),
    event_date: "",
    items: [emptyBillItem(), emptyBillItem(), emptyBillItem()],
    approved_amount: "",
    neft: [emptyNeftRow()],
    applicant_name: prefill?.name || "",
    applicant_pgpid: prefill?.peopleid || "",
});

// Pre-fill a reimbursement from the approval form it settles
export const reimbursementFromApproval = (approval, prefill) => {
    const a = approval.data || {};
    const base = defaultReimbursementData(prefill);
    const items = (a.items || [])
        .filter((r) => r.nature)
        .map((r) => ({ ...emptyBillItem(), nature: r.nature }));
    const holderDetails = [a.bank?.holder, a.bank?.bank_name, a.bank?.account_no, a.bank?.ifsc].filter(Boolean).join(" / ");
    return {
        committee_name: approval.committee_name,
        event_name: approval.event_name,
        approval_form_id: approval.id,
        data: {
            ...base,
            event_date: a.schedule ? a.schedule.split("\n")[0].slice(0, 100) : "",
            items: items.length ? items : base.items,
            approved_amount: approval.total_amount || "",
            neft: [{ in_favour: a.bank?.holder || "", account_details: holderDetails, amount: "" }],
        },
    };
};
