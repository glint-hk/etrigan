import { useContext, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheck, faCircleExclamation, faFileWord, faInbox, faPrint, faRotateLeft } from "@fortawesome/free-solid-svg-icons";
import AuthContext from "../../context/AuthContext";
import { decideEAD, downloadEADDocx, fetchEADReview, saveEADSaRecord } from "../../apis";
import { EAD_TYPE_LABELS, formatDay, formatINR, formatTimestamp, statusText } from "./eadUtils";
import { EADAttachments, EADProgress, EADTimeline, SARecordSummary, StatusChip } from "./EADParts";
import { ApprovalSheet, ReimbursementSheet } from "./EADPrint";
import "./EAD.scss";

const MIN_REJECT_COMMENT = 3;

// SA Office only: met the applicant (tick) and the IOM details
function SARecordPanel({ form, userAuthData, onSaved }) {
    const rec = form.sa_record;
    const [iomNo, setIomNo] = useState(form.sa?.iom_no || "");
    const [iomDate, setIomDate] = useState(form.sa?.iom_date || "");
    const [busy, setBusy] = useState(false);

    const save = async (record, okText) => {
        setBusy(true);
        const res = await saveEADSaRecord(form.id, record, userAuthData);
        setBusy(false);
        if (!res?.success) {
            toast.error(res?.error || "Could not save");
            return;
        }
        toast.success(okText);
        onSaved();
    };

    const iomChanged = (iomNo || "") !== (form.sa?.iom_no || "") || (iomDate || "") !== (form.sa?.iom_date || "");

    return (
        <div className="ead-sa-record">
            <h2>SA Office record</h2>
            <label className="ead-check">
                <input type="checkbox" checked={!!form.sa?.met_at} disabled={busy}
                    onChange={(e) => save({ met: e.target.checked }, e.target.checked ? "Noted: met the applicant" : "Tick removed")} />
                Met the applicant in person
                {form.sa?.met_at && <span className="muted small"> · {formatDay(form.sa.met_at)}{rec.met_by ? ` (${rec.met_by})` : ""}</span>}
            </label>
            {form.sa?.received_at && <p className="small">Received on <strong>{formatTimestamp(form.sa.received_at)}</strong></p>}
            {rec.can_edit_iom ? (
                <div className="ead-iom">
                    <div className="form-element">
                        <label htmlFor="iom-no">IOM no.</label>
                        <input id="iom-no" className="basic" value={iomNo} maxLength={64} onChange={(e) => setIomNo(e.target.value)} />
                    </div>
                    <div className="form-element">
                        <label htmlFor="iom-date">IOM date</label>
                        <input id="iom-date" className="basic" type="date" value={iomDate} onChange={(e) => setIomDate(e.target.value)} />
                    </div>
                    <button type="button" className="ead-btn" disabled={busy || !iomChanged} onClick={() => save({ iom_no: iomNo, iom_date: iomDate }, "IOM details saved")}>Save IOM</button>
                    {rec.record_by && <p className="muted small full">Last updated by {rec.record_by}</p>}
                </div>
            ) : (
                <p className="muted small">IOM details can be added once the council has approved the form.</p>
            )}
        </div>
    );
}

export default function EADReview() {
    const userAuthData = useContext(AuthContext);
    const { id } = useParams();
    const [form, setForm] = useState(null);
    const [error, setError] = useState(null);
    const [comment, setComment] = useState("");
    const [iomNo, setIomNo] = useState("");
    const [iomDate, setIomDate] = useState("");
    const [mode, setMode] = useState(null); // null | "approve" | "reject" | "receive"
    const [busy, setBusy] = useState(false);

    const load = async () => {
        const res = await fetchEADReview(id, userAuthData);
        if (res?.success) setForm(res.data);
        else setError(res?.error || "Form not found");
    };

    useEffect(() => {
        load();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    if (error) {
        return (
            <div className="error-container card">
                <p className="icon"><FontAwesomeIcon icon={faCircleExclamation} /></p>
                <h1>Oops!</h1>
                <p className="error-message">{error}</p>
                <Link className="cta-btn" to="/ead/inbox">Back to the inbox</Link>
            </div>
        );
    }
    if (!form) return <div className="loading-container card"><div className="box"></div></div>;

    const isSA = form.office.role === "sa_office";
    const onBehalf = !isSA && form.can.length > 0 && !form.assigned_to_me ? form.waiting_for : null;
    const rejectTooShort = mode === "reject" && comment.trim().length < MIN_REJECT_COMMENT;

    const closeDecision = () => { setMode(null); setComment(""); setIomNo(""); setIomDate(""); };

    const onConfirm = async () => {
        if (rejectTooShort) {
            toast.error("Please write why the form is being returned");
            return;
        }
        setBusy(true);
        const extra = mode === "receive" ? { iom_no: iomNo.trim(), iom_date: iomDate } : {};
        const res = await decideEAD(form.id, mode, comment.trim(), userAuthData, extra);
        setBusy(false);
        if (!res?.success) {
            toast.error(res?.error || "Could not save your decision");
            load();
            return;
        }
        toast.success(mode === "approve" ? "Approved" : mode === "receive" ? "Marked as received" : "Returned to the student");
        closeDecision();
        load();
    };

    const onDocx = async () => {
        const r = await downloadEADDocx(form.id, userAuthData);
        if (!r.success) toast.error(r.error);
    };

    return (
        <div id="ead" className="middle-panel ead-print-page">
            <div className="card ead-review-panel no-print">
                <p className="muted small"><Link to="/ead/inbox"><FontAwesomeIcon icon={faInbox} /> EAD inbox</Link> · {form.office.position}</p>
                <div className="ead-review-head">
                    <div>
                        <div className="ead-list-top">
                            <span className={`ead-chip ${form.form_type}`}>{EAD_TYPE_LABELS[form.form_type]}</span>
                            <StatusChip form={form} />
                        </div>
                        <h1>{form.event_name}</h1>
                        <p className="muted">
                            {form.committee_name} · {form.applicant} ({form.applicant_id}){form.applicant_mobile ? ` · ${form.applicant_mobile}` : ""} · Rs. {formatINR(form.total_amount)}
                        </p>
                    </div>
                    <div className="ead-actions">
                        <button type="button" className="ead-btn" onClick={onDocx}><FontAwesomeIcon icon={faFileWord} /> Download Word</button>
                        <button type="button" className="ead-btn" onClick={() => window.print()}><FontAwesomeIcon icon={faPrint} /> Print</button>
                    </div>
                </div>

                <EADProgress form={form} />
                <p className="small ead-where">{statusText(form)}</p>
                <SARecordSummary form={form} />

                {form.can.length > 0 ? (
                    <div className="ead-decision">
                        {onBehalf && (
                            <p className="ead-behalf">
                                This form is waiting for the <strong>{onBehalf}</strong>. If you act on it, it will be recorded as done by
                                the {form.office.position} on their behalf.
                            </p>
                        )}
                        {!mode ? (
                            <div className="ead-actions">
                                {form.can.includes("approve") && <button type="button" className="ead-btn approve" onClick={() => setMode("approve")}><FontAwesomeIcon icon={faCheck} /> Approve</button>}
                                {form.can.includes("receive") && <button type="button" className="ead-btn approve" onClick={() => setMode("receive")}><FontAwesomeIcon icon={faInbox} /> Mark as received</button>}
                                {form.can.includes("reject") && <button type="button" className="ead-btn reject" onClick={() => setMode("reject")}><FontAwesomeIcon icon={faRotateLeft} /> {isSA ? "Return to student" : "Reject"}</button>}
                            </div>
                        ) : (
                            <div className={`ead-decision-box ${mode}`}>
                                {mode === "receive" && (
                                    <div className="ead-iom">
                                        <div className="form-element">
                                            <label htmlFor="rcv-iom-no">IOM no. <span className="muted">(optional, can be added later)</span></label>
                                            <input id="rcv-iom-no" className="basic" value={iomNo} maxLength={64} onChange={(e) => setIomNo(e.target.value)} />
                                        </div>
                                        <div className="form-element">
                                            <label htmlFor="rcv-iom-date">IOM date</label>
                                            <input id="rcv-iom-date" className="basic" type="date" value={iomDate} onChange={(e) => setIomDate(e.target.value)} />
                                        </div>
                                    </div>
                                )}
                                <label htmlFor="ead-comment">
                                    {mode === "reject" ? <>Why is it being returned? <span className="req">(required)</span></> : <>Comment <span className="muted">(optional)</span></>}
                                </label>
                                <textarea
                                    id="ead-comment"
                                    className="basic"
                                    rows={3}
                                    maxLength={2000}
                                    value={comment}
                                    onChange={(e) => setComment(e.target.value)}
                                    placeholder={mode === "reject" ? "e.g. Please split the venue cost and attach the vendor quote" : "Anything the student or the next approver should know"}
                                    autoFocus={mode !== "receive"}
                                />
                                {mode === "reject" && <p className="ead-hint">The student sees this comment, edits the form and resubmits it. Approval then starts again from the secretary.</p>}
                                {mode === "approve" && <p className="ead-hint">Your approval is recorded with your account, date and time, and printed in the signature box of the form.</p>}
                                {mode === "receive" && <p className="ead-hint">The received date and time are recorded automatically and printed on the form.</p>}
                                <div className="ead-actions">
                                    <button type="button" className="ead-btn" onClick={closeDecision} disabled={busy}>Cancel</button>
                                    <button type="button" className={`ead-btn ${mode === "reject" ? "reject" : "approve"}`} onClick={onConfirm} disabled={busy || rejectTooShort}>
                                        {busy ? "Saving…" : mode === "approve" ? "Confirm approval" : mode === "receive" ? "Confirm received" : "Return to student"}
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                ) : (
                    form.reason && <p className="muted small ead-noaction">{form.reason}</p>
                )}

                {isSA && form.sa_record && <SARecordPanel key={`${form.sa?.iom_no}|${form.sa?.iom_date}`} form={form} userAuthData={userAuthData} onSaved={load} />}

                <h2>Attachments</h2>
                <EADAttachments formId={form.id} attachments={form.attachments} editable={false} userAuthData={userAuthData} />

                <h2>History</h2>
                <EADTimeline history={form.history} />
            </div>

            <div className="card ead-paper">
                {form.form_type === "approval" ? <ApprovalSheet form={form} /> : <ReimbursementSheet form={form} />}
            </div>
        </div>
    );
}
