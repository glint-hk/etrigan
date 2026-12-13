import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRotateLeft, faCircleExclamation, faFileCirclePlus, faFileWord, faPaperclip, faPaperPlane, faPen, faPrint, faReceipt, faTrash } from "@fortawesome/free-solid-svg-icons";
import AuthContext from "../../context/AuthContext";
import { deleteEADForm, downloadEADDocx, fetchEADForms, submitEADForm, withdrawEADForm } from "../../apis";
import { EAD_TYPE_LABELS, SA_VISIT_TEXT, formatINR, formatTimestamp, statusText } from "./eadUtils";
import { EADProgress, SARecordSummary, SAVisitNote, StatusChip } from "./EADParts";
import "./EAD.scss";

export default function EADList() {
    const userAuthData = useContext(AuthContext);
    const [forms, setForms] = useState(null);
    const [error, setError] = useState(null);
    const [busy, setBusy] = useState(null);

    const load = async () => {
        const res = await fetchEADForms(userAuthData);
        if (res?.success) {
            setForms(res.data);
            setError(null);
        } else {
            setError(res?.error || "Failed to fetch your forms");
        }
    };

    useEffect(() => {
        load();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const onSubmitForApproval = async (form) => {
        const again = form.status === "rejected";
        if (!window.confirm(`${again ? "Resubmit" : "Submit"} "${form.event_name}" for approval?\n\nIt goes to the secretary in charge of ${form.committee_name || "your CCA"}, then the Treasurer, then the SA Office. You can't edit it while it's being reviewed.\n\n${SA_VISIT_TEXT}`)) return;
        setBusy(form.id);
        const res = await submitEADForm(form.id, userAuthData);
        setBusy(null);
        if (res?.success) {
            toast.success(`Sent to the ${res.data.waiting_for}. Please visit the SA Office in person so they know you.`, { autoClose: 8000 });
            load();
        } else {
            toast.error(res?.error || "Could not submit the form");
        }
    };

    const onWithdraw = async (form) => {
        const reason = window.prompt(
            `Withdraw "${form.event_name}"?\n\nIt comes back to you as a draft. You can edit it and submit it again; approval then starts from the secretary.\n\nReason (optional, shown to the approver):`,
            ""
        );
        if (reason === null) return;
        setBusy(`wd-${form.id}`);
        const res = await withdrawEADForm(form.id, reason, userAuthData);
        setBusy(null);
        if (res?.success) {
            toast.success("Withdrawn: the form is a draft again");
            load();
        } else {
            toast.error(res?.error || "Could not withdraw the form");
            load();
        }
    };

    const onDocx = async (form) => {
        setBusy(`docx-${form.id}`);
        const res = await downloadEADDocx(form.id, userAuthData);
        setBusy(null);
        if (!res.success) toast.error(res.error);
    };

    const onDelete = async (form) => {
        if (!window.confirm(`Delete "${form.event_name}" (${EAD_TYPE_LABELS[form.form_type]})? This cannot be undone.`)) return;
        const res = await deleteEADForm(form.id, userAuthData);
        if (res?.success) {
            setForms((prev) => prev.filter((f) => f.id !== form.id));
            toast.success("Form deleted");
        } else {
            toast.error(res?.error || "Could not delete the form");
        }
    };

    if (error) {
        return (
            <div className="error-container card">
                <p className="icon"><FontAwesomeIcon icon={faCircleExclamation} /></p>
                <h1>Oops!</h1>
                <p className="error-message">{error}</p>
                <Link className="cta-btn" to="/">Go back to home</Link>
            </div>
        );
    }

    if (!forms) {
        return <div className="loading-container card"><div className="box"></div></div>;
    }

    const eventNameById = Object.fromEntries(forms.map((f) => [f.id, f.event_name]));

    return (
        <div id="ead" className="middle-panel">
            <div className="card">
                <div className="ead-header">
                    <div>
                        <h1>EAD Forms</h1>
                        <p className="muted">
                            Fill in the form and submit it here. It goes to the secretary in charge of your CCA, then the Treasurer,
                            then the SA Office, and you get an email at each step. Forms are kept for 2 years after their last activity.
                        </p>
                    </div>
                    <div className="ead-actions">
                        <Link className="ead-btn primary" to="/ead/new/approval">
                            <FontAwesomeIcon icon={faFileCirclePlus} /> New Approval Form
                        </Link>
                        <Link className="ead-btn" to="/ead/new/reimbursement">
                            <FontAwesomeIcon icon={faReceipt} /> New Reimbursement
                        </Link>
                    </div>
                </div>

                {forms.length === 0 ? (
                    <div className="ead-empty">
                        <p>You haven't created any EAD forms yet.</p>
                        <p className="muted">Start with an Event/Activity Approval form. Once the SA Office has received it, you can turn it into a Reimbursement form in one click after the event.</p>
                    </div>
                ) : (
                    <div className="ead-list">
                        {forms.map((f) => (
                            <div className={`ead-list-item status-${f.status}`} key={f.id}>
                                <div className="ead-list-main">
                                    <div className="ead-list-top">
                                        <span className={`ead-chip ${f.form_type}`}>{f.form_type === "approval" ? "Approval" : "Reimbursement"}</span>
                                        <StatusChip form={f} />
                                    </div>
                                    <h3>{f.event_name}</h3>
                                    <p className="muted">
                                        {f.committee_name ? `${f.committee_name} · ` : ""}
                                        Rs. {formatINR(f.total_amount)} · Updated {formatTimestamp(f.updated_at)}
                                        {f.attachment_count > 0 && <> · <FontAwesomeIcon icon={faPaperclip} /> {f.attachment_count}</>}
                                    </p>
                                    {f.approval_form_id && eventNameById[f.approval_form_id] && (
                                        <p className="muted small">Settles approval: {eventNameById[f.approval_form_id]}</p>
                                    )}
                                    {f.status !== "draft" && <EADProgress form={f} />}
                                    {f.status !== "draft" && f.status !== "rejected" && <p className="small ead-where">{statusText(f)}</p>}
                                    <SAVisitNote form={f} />
                                    <SARecordSummary form={f} />
                                    {f.last_rejection && (
                                        <div className="ead-returned">
                                            <strong>Returned by the {f.last_rejection.actor_position}{f.last_rejection.on_behalf_of ? ` (for the ${f.last_rejection.on_behalf_of})` : ""}:</strong>
                                            <span>“{f.last_rejection.comment}”</span>
                                            <span className="muted small">Edit the form and submit it again.</span>
                                        </div>
                                    )}
                                </div>
                                <div className="ead-list-side">
                                    {f.editable && (
                                        <button type="button" className="ead-btn primary" disabled={busy === f.id} onClick={() => onSubmitForApproval(f)}>
                                            <FontAwesomeIcon icon={faPaperPlane} /> {busy === f.id ? "Sending…" : f.status === "rejected" ? "Resubmit" : "Submit for approval"}
                                        </button>
                                    )}
                                    {f.withdrawable && (
                                        <button type="button" className="ead-btn" disabled={busy === `wd-${f.id}`} onClick={() => onWithdraw(f)}
                                            title="Take the form back, e.g. if it was submitted by mistake">
                                            <FontAwesomeIcon icon={faArrowRotateLeft} /> {busy === `wd-${f.id}` ? "Withdrawing…" : "Withdraw"}
                                        </button>
                                    )}
                                    <div className="ead-icon-actions">
                                        {f.editable && <Link to={`/ead/${f.id}/edit`} title="Edit"><FontAwesomeIcon icon={faPen} /> Edit</Link>}
                                        <Link to={`/ead/${f.id}/print`} title="View and print"><FontAwesomeIcon icon={faPrint} /> {f.editable ? "Preview" : "View"}</Link>
                                        <button type="button" className="link" disabled={busy === `docx-${f.id}`} onClick={() => onDocx(f)} title="Download as Word (.docx)">
                                            <FontAwesomeIcon icon={faFileWord} /> Word
                                        </button>
                                        {f.form_type === "approval" && f.status === "received" && (
                                            <Link to={`/ead/new/reimbursement?from=${f.id}`} title="Create reimbursement from this approval">
                                                <FontAwesomeIcon icon={faReceipt} /> Reimburse
                                            </Link>
                                        )}
                                        {f.editable && (
                                            <button type="button" className="danger" onClick={() => onDelete(f)} title="Delete">
                                                <FontAwesomeIcon icon={faTrash} />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
