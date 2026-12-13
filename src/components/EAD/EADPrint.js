import { useContext, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCircleExclamation, faFileWord, faPen, faPrint } from "@fortawesome/free-solid-svg-icons";
import AuthContext from "../../context/AuthContext";
import { downloadEADDocx, fetchEADForm } from "../../apis";
import { toast } from "react-toastify";
import { amountInWords, formatDate, formatDay, formatINR, formatTimestamp, statusText, sumBy } from "./eadUtils";
import { EADAttachments, EADProgress, EADTimeline, SARecordSummary, SAVisitNote } from "./EADParts";
import "./EAD.scss";

const Blank = ({ value, width = "10em" }) =>
    value ? <strong>{value}</strong> : <span className="blank" style={{ minWidth: width }}>&nbsp;</span>;

const money = (v) => (v === "" || v === null || v === undefined ? "" : formatINR(v));

const MultiLine = ({ text }) =>
    text ? String(text).split("\n").map((line, i) => <span key={i}>{line}<br /></span>) : null;

// Pads a table to a minimum number of rows so the printout has space for handwritten additions
const padRows = (rows, min) => [...rows, ...Array(Math.max(0, min - rows.length)).fill(null)];

// Approvals of the current round (after the last submission)
export const signersOf = (form) => {
    const history = form.history || [];
    let start = 0;
    history.forEach((a, i) => { if (a.action === "submitted") start = i; });
    const cycle = history.slice(start);
    const secretary = cycle.find((a) => a.step === "secretary" && a.action === "approved");
    return {
        submitted: cycle.find((a) => a.action === "submitted"),
        secretary,
        treasurer: cycle.find((a) => a.step === "treasurer" && a.action === "approved"),
        secretaryPosition: secretary?.on_behalf_of || secretary?.actor_position || form.secretary_position || null,
    };
};

// Digital approval in place of a handwritten signature
const Stamp = ({ a, verb = "Approved" }) => a ? (
    <div className="sign-stamp">
        <span>{verb} digitally on Etrigan</span>
        <span>{formatTimestamp(a.created_at)}</span>
        {a.actor_email && <span>{a.actor_email}{a.on_behalf_of ? ` for the ${a.on_behalf_of}` : ""}</span>}
    </div>
) : <div className="sign-line" />;

export function ApprovalSheet({ form }) {
    const sig = signersOf(form);
    const d = form.data;
    const items = (d.items || []).filter((r) => r.nature || r.estimated !== "" || r.advance !== "");
    const estimated = sumBy(items, "estimated");
    const advance = sumBy(items, "advance");

    return (
        <>
            <div className="sheet">
                <h1 className="sheet-title">Event / Activity – Approval Cum Advance Application</h1>
                <div className="sheet-to">
                    <div>To,<br />Chairperson,<br />Student Affairs,<br />IIM Lucknow</div>
                    <div>Date: <Blank value={formatDate(d.date)} width="7em" /></div>
                </div>
                <p><strong>Sub:</strong> Request for Event/Activity Cum Advance Approval for <Blank value={form.event_name} /></p>
                <p>Dear Sir/Madam,</p>
                <p>We request you to kindly approve the event, expenses, and advance amount as detailed in the form.</p>

                <p><strong>Committee:</strong> <Blank value={form.committee_name} /></p>
                <p><strong>Event Name:</strong> <Blank value={form.event_name} /></p>

                <h2>Details of the event</h2>
                <p><strong>Brief Description:</strong> <MultiLine text={d.description} /></p>
                <p><strong>Dates, time, and duration:</strong> <MultiLine text={d.schedule} /></p>
                <p><strong>Participation:</strong> <MultiLine text={d.participation} /></p>

                <h2>Requirements / requests</h2>
                <p><strong>Non-financial:</strong> {d.non_financial}</p>
                <p><strong>Estimated Purchases/Expenditures*:</strong> Rs. {formatINR(estimated)}{estimated > 0 ? ` (${amountInWords(estimated)})` : ""}</p>

                <table className="sheet-table">
                    <thead>
                        <tr><th>Sr. No.</th><th>Nature of Expense</th><th>Estimated Amt (Rs.)</th><th>Advance Amt (Rs.)</th><th>SPC Applicable (Yes/No)</th></tr>
                    </thead>
                    <tbody>
                        {padRows(items, 5).map((r, i) => (
                            <tr key={i}>
                                <td>{r ? i + 1 : ""}</td>
                                <td>{r?.nature}</td>
                                <td className="num">{r ? money(r.estimated) : ""}</td>
                                <td className="num">{r ? money(r.advance) : ""}</td>
                                <td>{r?.spc}</td>
                            </tr>
                        ))}
                        <tr className="total">
                            <td></td><td>Total Amount</td><td className="num">{formatINR(estimated)}</td><td className="num">{formatINR(advance)}</td><td></td>
                        </tr>
                    </tbody>
                </table>
                <p className="sheet-note">
                    * The expense estimates are provided solely as a guideline and should not be construed as fixed limits for any specific category.
                    Actual expenditures may vary, as long as the total spending remains within the overall approved budget. Excess expenditure if any,
                    will be borne by the CCA and the same will not be reimbursed by the Institute.
                </p>

                <p><strong>Details of prize to be awarded:</strong> {d.prizes}</p>
                <p><strong>Budget Head:</strong> {d.budget_head}</p>
                <p><strong>Advance Amount:</strong> {d.advance_required && advance > 0 ? `Rs. ${formatINR(advance)} (${amountInWords(advance)})` : "NA"}</p>
                <p>This application has been submitted after reading the fund rules and we confirm that it is in compliance with the rules.</p>

                <div className="sheet-signs three">
                    <div>
                        <p>Regards</p>
                        <Stamp a={sig.submitted} verb="Submitted" />
                        <p>{d.applicant_name}</p>
                        <p>{form.committee_name}</p>
                        <p>{[d.applicant_pgpid, d.applicant_mobile].filter(Boolean).join(", ")}</p>
                    </div>
                    <div>
                        <p>Forwarded for consideration</p>
                        <Stamp a={sig.secretary} />
                        <p>{sig.secretary?.actor_name || ""}</p>
                        <p>{sig.secretaryPosition || "Secretary-in-charge"}, Student Council</p>
                    </div>
                    <div>
                        <p>&nbsp;</p>
                        <Stamp a={sig.treasurer} />
                        <p>{sig.treasurer?.actor_name || ""}</p>
                        <p>Treasurer, Student Council</p>
                    </div>
                </div>

                <p className="sheet-label">Comments & Approval:</p>
                <div className="sheet-signs two">
                    <div><div className="sign-line tall" /><p>Student Affairs Office</p></div>
                    <div><div className="sign-line tall" /><p>Chairperson, Student Affairs</p></div>
                </div>
            </div>

            <div className="sheet page-break">
                <h2>Annexures</h2>
                <p><strong>Account details for issuing Cheque/NEFT</strong> (only if advance is required):</p>
                <table className="sheet-table">
                    <thead>
                        <tr><th>Account Holder Name (include PGP ID for students)</th><th>Bank Name</th><th>Bank Account No.</th><th>IFSC</th></tr>
                    </thead>
                    <tbody>
                        <tr className="tall-row">
                            <td>{d.advance_required ? d.bank?.holder : ""}</td>
                            <td>{d.advance_required ? d.bank?.bank_name : ""}</td>
                            <td>{d.advance_required ? d.bank?.account_no : ""}</td>
                            <td>{d.advance_required ? d.bank?.ifsc : ""}</td>
                        </tr>
                    </tbody>
                </table>

                <div className="sheet-office">
                    <p><strong>For use by SA Office</strong></p>
                    <p>Received on date {form.sa?.received_at ? <strong>{formatDay(form.sa.received_at)}</strong> : "………………………………"} Time {form.sa?.received_at ? <strong>{new Date(form.sa.received_at).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}</strong> : "…………………"}</p>
                    <p>IOM No. {form.sa?.iom_no ? <strong>{form.sa.iom_no}</strong> : "………………………………"} Dated {form.sa?.iom_date ? <strong>{formatDay(form.sa.iom_date)}</strong> : "………………………"} Signature of SA staff ………………………………</p>
                </div>
            </div>
        </>
    );
}

export function ReimbursementSheet({ form }) {
    const sig = signersOf(form);
    const d = form.data;
    const items = (d.items || []).filter((r) => r.nature || r.vendor || r.bill_no || r.amount !== "");
    const neft = (d.neft || []).filter((r) => r.in_favour || r.account_details || r.amount !== "");
    const total = sumBy(items, "amount");

    return (
        <div className="sheet">
            <h1 className="sheet-title">Reimbursement of Bills</h1>
            <div className="sheet-to">
                <div>To,<br />The Chairperson<br />Student Affairs<br />IIM Lucknow</div>
                <div>Date: <Blank value={formatDate(d.date)} width="7em" /></div>
            </div>
            <p className="center"><strong>Sub:</strong> Reimbursement of Bills for: <Blank value={form.event_name} /></p>
            <p>Dear Sir/Madam,</p>
            <p>
                The details of the bills needed to be reimbursed for the event <Blank value={form.event_name} /> held
                on <Blank value={d.event_date} width="8em" />
                {form.committee_name ? <> by <strong>{form.committee_name}</strong></> : null}.
            </p>

            <table className="sheet-table">
                <thead>
                    <tr><th>Sr. No.</th><th>Nature of expense</th><th>Vendor's Name</th><th>Ref / Bill Number</th><th>Bill date</th><th>Actual Expense (Rs.)</th></tr>
                </thead>
                <tbody>
                    {padRows(items, 6).map((r, i) => (
                        <tr key={i}>
                            <td>{r ? i + 1 : ""}</td>
                            <td>{r?.nature}</td>
                            <td>{r?.vendor}</td>
                            <td>{r?.bill_no}</td>
                            <td>{r ? formatDate(r.bill_date) : ""}</td>
                            <td className="num">{r ? money(r.amount) : ""}</td>
                        </tr>
                    ))}
                    <tr className="total"><td></td><td colSpan={4}>Total</td><td className="num">{formatINR(total)}</td></tr>
                </tbody>
            </table>
            {total > 0 && <p className="sheet-note">Total in words: {amountInWords(total)}</p>}

            <p><strong>Amount approved for Event/Activity from the Budget:</strong> {d.approved_amount !== "" ? `Rs. ${formatINR(d.approved_amount)}` : <Blank value="" />}</p>

            <p>Kindly issue NEFT as follows:</p>
            <table className="sheet-table">
                <thead>
                    <tr><th>S. No.</th><th>In favour of</th><th>Account Details / Account Number / Account Holder Name / IFSC</th><th>Amount (Rs.)</th></tr>
                </thead>
                <tbody>
                    {padRows(neft, 1).map((r, i) => (
                        <tr key={i} className="tall-row">
                            <td>{i + 1}</td>
                            <td>{r?.in_favour}</td>
                            <td>{r?.account_details}</td>
                            <td className="num">{r ? money(r.amount) : ""}</td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <p>The bills and certificate of genuineness are attached herewith.</p>

            <div className="sheet-signs three">
                <div>
                    <p>Regards</p>
                    <Stamp a={sig.submitted} verb="Submitted" />
                    <p>{d.applicant_name}</p>
                    <p>Committee Member / POC</p>
                    <p>{d.applicant_pgpid}</p>
                </div>
                <div>
                    <p>Forwarded for consideration</p>
                    <Stamp a={sig.secretary} />
                    <p>{sig.secretary?.actor_name || ""}</p>
                    <p>{sig.secretaryPosition || "Secretary"}, Student Council</p>
                </div>
                <div>
                    <p>Forwarded for consideration</p>
                    <Stamp a={sig.treasurer} />
                    <p>{sig.treasurer?.actor_name || ""}</p>
                    <p>Treasurer, Student Council</p>
                </div>
            </div>

            <p className="sheet-label">Comments & Approval:</p>
            <div className="sheet-signs three">
                <div><div className="sign-line tall" /><p>Student Affairs Office</p></div>
                <div><div className="sign-line tall" /><p>Chairperson, Student Affairs</p></div>
                <div><div className="sign-line tall" /><p>Dean (Programmes)</p></div>
            </div>
        </div>
    );
}

export default function EADPrint() {
    const userAuthData = useContext(AuthContext);
    const { id } = useParams();
    const [form, setForm] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        (async () => {
            const res = await fetchEADForm(id, userAuthData);
            if (res?.success) setForm(res.data);
            else setError(res?.error || "Form not found");
        })();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    useEffect(() => {
        if (!form) return;
        const previous = document.title;
        // The browser uses the document title as the default PDF file name
        document.title = `${form.form_type === "approval" ? "EAD Approval" : "EAD Reimbursement"} - ${form.event_name}`;
        return () => { document.title = previous; };
    }, [form]);

    if (error) {
        return (
            <div className="error-container card">
                <p className="icon"><FontAwesomeIcon icon={faCircleExclamation} /></p>
                <h1>Oops!</h1>
                <p className="error-message">{error}</p>
                <Link className="cta-btn" to="/ead">Back to EAD forms</Link>
            </div>
        );
    }
    if (!form) {
        return <div className="loading-container card"><div className="box"></div></div>;
    }

    return (
        <div id="ead" className="middle-panel ead-print-page">
            <div className="card ead-print-toolbar no-print">
                <Link to="/ead" className="muted">← EAD Forms</Link>
                <div className="ead-actions">
                    {form.editable && <Link className="ead-btn" to={`/ead/${form.id}/edit`}><FontAwesomeIcon icon={faPen} /> Edit</Link>}
                    <button type="button" className="ead-btn" onClick={async () => { const r = await downloadEADDocx(form.id, userAuthData); if (!r.success) toast.error(r.error); }}>
                        <FontAwesomeIcon icon={faFileWord} /> Download Word
                    </button>
                    <button type="button" className="ead-btn primary" onClick={() => window.print()}>
                        <FontAwesomeIcon icon={faPrint} /> Print / Save as PDF
                    </button>
                </div>
                {form.form_type === "approval" && (
                    <p className="muted small full">Print double-sided: the annexure goes on the back of the form.</p>
                )}
            </div>
            {form.status !== "draft" && (
                <div className="card ead-status-card no-print">
                    <EADProgress form={form} />
                    <p className="small ead-where">{statusText(form)}</p>
                    <SAVisitNote form={form} />
                    <SARecordSummary form={form} />
                    <EADTimeline history={form.history} />
                </div>
            )}
            {(form.attachments?.length > 0 || !form.editable) && (
                <div className="card ead-status-card no-print">
                    <h2 className="ead-section-title">Attachments</h2>
                    <EADAttachments formId={form.id} attachments={form.attachments} editable={false} userAuthData={userAuthData} />
                    {form.editable && <p className="muted small">To add or remove files, <Link to={`/ead/${form.id}/edit`}>edit the form</Link>.</p>}
                </div>
            )}
            <div className="card ead-paper">
                {form.form_type === "approval" ? <ApprovalSheet form={form} /> : <ReimbursementSheet form={form} />}
            </div>
        </div>
    );
}
