import { useRef, useState } from "react";
import { toast } from "react-toastify";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
    faArrowRotateLeft, faCheck, faCircleCheck, faDownload, faFileImage, faFilePdf, faInbox, faPaperPlane,
    faPaperclip, faRotateLeft, faTrash, faUpload, faUserCheck,
} from "@fortawesome/free-solid-svg-icons";
import { deleteEADAttachment, downloadEADAttachment, uploadEADAttachment } from "../../apis";
import {
    ATTACHMENT_ACCEPT, ATTACHMENT_KINDS, ATTACHMENT_MAX_MB, EAD_ACTION_LABELS, EAD_STAGES, EAD_STATUS_LABELS,
    SA_VISIT_TEXT, SA_VISIT_TITLE, SUBMITTED_STATUSES, formatBytes, formatDay, formatTimestamp, stagesDone, statusText,
} from "./eadUtils";

// Reminder for the applicant while a submitted form is in the approval chain;
// once the SA Office ticks "Met the applicant", it says so instead.
export function SAVisitNote({ form }) {
    const metAt = form.sa?.met_at;
    if (metAt && form.status !== "draft") {
        return (
            <div className="ead-visit done" role="note">
                <FontAwesomeIcon icon={faCircleCheck} />
                <div><strong>Met by the SA Office on {formatDay(metAt)}</strong></div>
            </div>
        );
    }
    if (!SUBMITTED_STATUSES.includes(form.status)) return null;
    return (
        <div className="ead-visit" role="note">
            <FontAwesomeIcon icon={faUserCheck} />
            <div>
                <strong>{SA_VISIT_TITLE}</strong>
                <span>{SA_VISIT_TEXT}</span>
            </div>
        </div>
    );
}

// SA Office record shown to everyone who can see the form
export function SARecordSummary({ form }) {
    const sa = form.sa || {};
    if (!sa.received_at && !sa.iom_no) return null;
    return (
        <p className="small ead-sa-summary">
            {sa.received_at && <>Received by the SA Office on <strong>{formatTimestamp(sa.received_at)}</strong></>}
            {sa.iom_no && <>{sa.received_at ? " · " : ""}IOM no. <strong>{sa.iom_no}</strong>{sa.iom_date ? <> dated <strong>{formatDay(sa.iom_date)}</strong></> : null}</>}
        </p>
    );
}

export function StatusChip({ form }) {
    return <span className={`ead-state ${form.status}`} title={statusText(form)}>{EAD_STATUS_LABELS[form.status] || form.status}</span>;
}

// Submitted → Secretary → Treasurer → SA Office
export function EADProgress({ form }) {
    const done = stagesDone(form.status);
    const rejected = form.status === "rejected";
    return (
        <ol className={`ead-progress${rejected ? " is-rejected" : ""}`} aria-label={statusText(form)}>
            {EAD_STAGES.map((s, i) => {
                const state = i < done ? "done" : i === done && !rejected && form.status !== "draft" && form.status !== "received" ? "current" : "todo";
                return (
                    <li key={s.key} className={state}>
                        <span className="dot">{state === "done" ? <FontAwesomeIcon icon={faCheck} /> : i + 1}</span>
                        <span className="label">{s.key === "secretary" && form.secretary_position ? form.secretary_position.replace(" Secretary", " Secy.") : s.label}</span>
                    </li>
                );
            })}
        </ol>
    );
}

const ICONS = { submitted: faPaperPlane, approved: faCheck, rejected: faRotateLeft, received: faInbox, withdrawn: faArrowRotateLeft };

// Every step, newest last, with comments
export function EADTimeline({ history }) {
    if (!history?.length) return <p className="muted">No activity yet.</p>;
    return (
        <ol className="ead-timeline">
            {history.map((a) => (
                <li key={a.id} className={a.action}>
                    <span className="icon"><FontAwesomeIcon icon={ICONS[a.action] || faCheck} /></span>
                    <div>
                        <p className="what">
                            <strong>{EAD_ACTION_LABELS[a.action] || a.action}</strong>
                            {" by "}
                            {a.step === "student" ? (a.actor_name || "the applicant") : (
                                <>
                                    {a.actor_position}
                                    {a.actor_name && a.actor_name !== a.actor_position ? ` (${a.actor_name})` : ""}
                                    {a.on_behalf_of ? <em> on behalf of the {a.on_behalf_of}</em> : null}
                                </>
                            )}
                        </p>
                        <p className="when muted small">{formatTimestamp(a.created_at)}</p>
                        {a.comment && <p className="comment">“{a.comment}”</p>}
                    </div>
                </li>
            ))}
        </ol>
    );
}

// Attachments: download for everyone who can see the form; upload/remove for the owner while editable.
// onChange(list) is called after an upload or a removal.
export function EADAttachments({ formId, attachments, editable, userAuthData, onChange, required }) {
    const [kind, setKind] = useState(required || "quote");
    const [busy, setBusy] = useState(false);
    const fileRef = useRef(null);
    const list = attachments || [];

    const onUpload = async (e) => {
        const file = e.target.files?.[0];
        e.target.value = "";
        if (!file) return;
        if (file.size > ATTACHMENT_MAX_MB * 1048576) {
            toast.error(`Files can be at most ${ATTACHMENT_MAX_MB} MB`);
            return;
        }
        setBusy(true);
        const res = await uploadEADAttachment(formId, file, kind, userAuthData);
        setBusy(false);
        if (!res?.success) {
            toast.error(res?.error || "Could not upload the file");
            return;
        }
        toast.success(`Attached ${res.data.name}`);
        onChange?.([...list, res.data]);
    };

    const onRemove = async (a) => {
        if (!window.confirm(`Remove "${a.name}"?`)) return;
        const res = await deleteEADAttachment(formId, a.id, userAuthData);
        if (!res?.success) {
            toast.error(res?.error || "Could not remove the file");
            return;
        }
        onChange?.(list.filter((x) => x.id !== a.id));
    };

    const onDownload = async (a) => {
        const res = await downloadEADAttachment(a, userAuthData);
        if (!res.success) toast.error(res.error);
    };

    return (
        <div className="ead-attachments">
            {list.length === 0 ? (
                <p className="muted small">{editable ? "No files attached yet." : "No files attached."}</p>
            ) : (
                <ul>
                    {list.map((a) => (
                        <li key={a.id}>
                            <FontAwesomeIcon icon={a.mime === "application/pdf" ? faFilePdf : faFileImage} />
                            <span className="att-kind">{a.kind_label || ATTACHMENT_KINDS[a.kind]}</span>
                            <button type="button" className="link att-name" onClick={() => onDownload(a)} title="Download">{a.name}</button>
                            <span className="muted small">{formatBytes(a.size)}</span>
                            <button type="button" className="link" onClick={() => onDownload(a)} aria-label={`Download ${a.name}`}><FontAwesomeIcon icon={faDownload} /></button>
                            {editable && <button type="button" className="link danger" onClick={() => onRemove(a)} aria-label={`Remove ${a.name}`}><FontAwesomeIcon icon={faTrash} /></button>}
                        </li>
                    ))}
                </ul>
            )}
            {editable && (
                <div className="ead-attach-add">
                    <select className="basic" value={kind} onChange={(e) => setKind(e.target.value)} aria-label="What is this file?">
                        {Object.entries(ATTACHMENT_KINDS).map(([k, label]) => <option key={k} value={k}>{label}</option>)}
                    </select>
                    <input ref={fileRef} type="file" accept={ATTACHMENT_ACCEPT} hidden onChange={onUpload} />
                    <button type="button" className="ead-btn" disabled={busy} onClick={() => fileRef.current?.click()}>
                        <FontAwesomeIcon icon={busy ? faPaperclip : faUpload} /> {busy ? "Uploading…" : "Attach a file"}
                    </button>
                    <span className="muted small">PDF, JPG or PNG, up to {ATTACHMENT_MAX_MB} MB each</span>
                </div>
            )}
        </div>
    );
}
