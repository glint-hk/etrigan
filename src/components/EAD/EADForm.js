import { useContext, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCircleExclamation, faPlus, faXmark } from "@fortawesome/free-solid-svg-icons";
import { EADAttachments } from "./EADParts";
import AuthContext from "../../context/AuthContext";
import { createEADForm, fetchEADForm, fetchEADForms, fetchEADPrefill, submitEADForm, updateEADForm } from "../../apis";
import {
    EAD_TYPE_LABELS, SA_VISIT_TEXT, amountInWords, defaultApprovalData, defaultReimbursementData, emptyApprovalItem,
    emptyBillItem, emptyNeftRow, formatINR, reimbursementFromApproval, sumBy,
} from "./eadUtils";
import "../../common/FormComponents/FormComponent.scss";
import "./EAD.scss";

// Same look as the portal's FormInput, but supports textarea/date/number and arbitrary paths
function Field({ label, value, onChange, type = "text", required, placeholder, hint, rows, maxLength = 500, ...rest }) {
    return (
        <div className="form-element-container">
            <div className="form-element">
                {label && <label>{label} {required ? <span>*</span> : null}</label>}
                {type === "textarea" ? (
                    <textarea
                        className="basic"
                        value={value ?? ""}
                        onChange={(e) => onChange(e.target.value)}
                        placeholder={placeholder}
                        required={required}
                        rows={rows || 3}
                        maxLength={5000}
                        {...rest}
                    />
                ) : (
                    <input
                        className="basic"
                        type={type}
                        value={value ?? ""}
                        onChange={(e) => onChange(e.target.value)}
                        placeholder={placeholder}
                        required={required}
                        maxLength={type === "text" ? maxLength : undefined}
                        onWheel={type === "number" ? (e) => e.currentTarget.blur() : undefined}
                        {...rest}
                    />
                )}
                {hint && <p className="ead-hint">{hint}</p>}
            </div>
        </div>
    );
}

const AmountWords = ({ value }) => {
    const words = amountInWords(value);
    return words ? <p className="ead-words">Rs. {formatINR(value)} ({words})</p> : null;
};

export default function EADForm() {
    const userAuthData = useContext(AuthContext);
    const navigate = useNavigate();
    const { id, type: routeType } = useParams();
    const [searchParams] = useSearchParams();
    const fromApprovalId = searchParams.get("from");
    const isEdit = !!id;

    const [prefill, setPrefill] = useState(null);
    const [approvals, setApprovals] = useState([]);
    const [form, setForm] = useState(null);
    const [committeeChoice, setCommitteeChoice] = useState("");
    const [attachments, setAttachments] = useState([]);
    const [error, setError] = useState(null);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        let cancelled = false;
        (async () => {
            const [pre, list] = await Promise.all([fetchEADPrefill(userAuthData), fetchEADForms(userAuthData)]);
            if (cancelled) return;
            if (!pre?.success) {
                setError(pre?.error || "Failed to load your details");
                return;
            }
            setPrefill(pre.data);
            // Only approvals the SA Office has received can be settled by a reimbursement
            const approvalForms = list?.success ? list.data.filter((f) => f.form_type === "approval" && f.status === "received") : [];
            setApprovals(approvalForms);

            let initial;
            if (isEdit) {
                const res = await fetchEADForm(id, userAuthData);
                if (cancelled) return;
                if (!res?.success) {
                    setError(res?.error || "Form not found");
                    return;
                }
                if (!res.data.editable) {
                    navigate(`/ead/${id}/print`, { replace: true });
                    return;
                }
                initial = res.data;
                setAttachments(res.data.attachments || []);
            } else if (routeType === "reimbursement" && fromApprovalId) {
                const res = await fetchEADForm(fromApprovalId, userAuthData);
                if (cancelled) return;
                initial = res?.success && res.data.form_type === "approval" && res.data.status === "received"
                    ? { form_type: "reimbursement", ...reimbursementFromApproval(res.data, pre.data) }
                    : { form_type: "reimbursement", committee_name: "", event_name: "", approval_form_id: null, data: defaultReimbursementData(pre.data) };
            } else if (routeType === "approval" || routeType === "reimbursement") {
                const myTeam = pre.data.my_teams?.length === 1 ? pre.data.my_teams[0].teamname : "";
                initial = {
                    form_type: routeType,
                    committee_name: myTeam,
                    event_name: "",
                    approval_form_id: null,
                    data: routeType === "approval" ? defaultApprovalData(pre.data) : defaultReimbursementData(pre.data),
                };
            } else {
                setError("Unknown form type");
                return;
            }
            const known = (pre.data.all_teams || []).some((t) => t.teamname === initial.committee_name);
            setCommitteeChoice(known ? initial.committee_name : "");
            setForm(initial);
        })();
        return () => { cancelled = true; };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id, routeType, fromApprovalId]);

    const teamOptions = useMemo(() => {
        if (!prefill) return [];
        const mine = new Set((prefill.my_teams || []).map((t) => t.teamid));
        const all = prefill.all_teams || [];
        return [...all.filter((t) => mine.has(t.teamid)), ...all.filter((t) => !mine.has(t.teamid))].map((t) => ({
            value: t.teamname,
            label: mine.has(t.teamid) ? `${t.teamname} (your team)` : t.teamname,
            secretary: t.secretary_position,
        }));
    }, [prefill]);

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

    const isApproval = form.form_type === "approval";
    const d = form.data;

    const setTop = (key, value) => setForm((f) => ({ ...f, [key]: value }));
    const setData = (key, value) => setForm((f) => ({ ...f, data: { ...f.data, [key]: value } }));
    const setBank = (key, value) => setForm((f) => ({ ...f, data: { ...f.data, bank: { ...f.data.bank, [key]: value } } }));
    const setRow = (listKey, index, key, value) =>
        setForm((f) => ({
            ...f,
            data: { ...f.data, [listKey]: f.data[listKey].map((r, i) => (i === index ? { ...r, [key]: value } : r)) },
        }));
    const addRow = (listKey, factory) => setForm((f) => ({ ...f, data: { ...f.data, [listKey]: [...f.data[listKey], factory()] } }));
    const removeRow = (listKey, index) =>
        setForm((f) => ({ ...f, data: { ...f.data, [listKey]: f.data[listKey].filter((_, i) => i !== index) } }));

    const onCommitteeSelect = (value) => {
        setCommitteeChoice(value);
        setTop("committee_name", value);
    };
    const routedTo = teamOptions.find((t) => t.value === committeeChoice)?.secretary;
    const linkedApproval = !isApproval ? approvals.find((a) => a.id === form.approval_form_id) : null;
    const onLinkApproval = (value) => {
        const a = approvals.find((x) => x.id === Number(value));
        setForm((f) => ({
            ...f,
            approval_form_id: a ? a.id : null,
            // The approved amount comes from the approval form (the server sets it too)
            data: a ? { ...f.data, approved_amount: a.total_amount } : f.data,
        }));
    };
    const billCount = attachments.filter((a) => a.kind === "bill").length;

    const estimatedTotal = sumBy(d.items, "estimated");
    const advanceTotal = sumBy(d.items, "advance");
    const billTotal = sumBy(d.items, "amount");
    const neftTotal = sumBy(d.neft, "amount");

    // then: "list" | "print" | "submit"
    const onSubmit = async (e, then = "list") => {
        e.preventDefault();
        if (!form.event_name.trim()) {
            toast.error("Event name is required");
            return;
        }
        if (then === "submit" && !isApproval && isEdit && billCount === 0) {
            toast.error("Attach the bills before submitting the reimbursement");
            return;
        }
        if (then === "submit" && !committeeChoice) {
            toast.error("Choose your CCA so the form reaches the right secretary");
            return;
        }
        if (then === "submit" && !window.confirm(`Submit this form for approval?\n\nIt goes to the ${routedTo || "secretary"}, then the Treasurer, then the SA Office. You can't edit it while it's being reviewed.\n\n${SA_VISIT_TEXT}`)) return;
        setSaving(true);
        const payload = {
            form_type: form.form_type,
            committee_name: form.committee_name,
            event_name: form.event_name,
            approval_form_id: form.approval_form_id || null,
            data: form.data,
        };
        const res = isEdit ? await updateEADForm(id, payload, userAuthData) : await createEADForm(payload, userAuthData);
        setSaving(false);
        if (!res?.success) {
            toast.error(res?.error || "Could not save the form");
            return;
        }
        if (then === "submit") {
            const sent = await submitEADForm(res.data.id, userAuthData);
            if (!sent?.success) {
                // Saved as a draft: stay on it so the problem (e.g. missing bills) can be fixed
                toast.error(sent?.error || "Saved, but could not submit the form");
                if (!isEdit) navigate(`/ead/${res.data.id}/edit`, { replace: true });
                return;
            }
            toast.success(`Submitted: it's now with the ${sent.data.waiting_for}. Please visit the SA Office in person so they know you.`, { autoClose: 8000 });
            navigate("/ead");
            return;
        }
        if (then === "print") {
            toast.success("Draft saved");
            navigate(`/ead/${res.data.id}/print`);
        } else if (!isEdit) {
            // A new draft stays open, so files can be attached straight away
            toast.success("Draft saved. You can attach files now.");
            navigate(`/ead/${res.data.id}/edit`, { replace: true });
        } else {
            toast.success("Draft saved");
            navigate("/ead");
        }
    };

    return (
        <div id="ead" className="middle-panel">
            <form className="card ead-form" onSubmit={(e) => onSubmit(e)}>
                <div className="ead-header">
                    <div>
                        <p className="muted small"><Link to="/ead">← EAD Forms</Link></p>
                        <h1>{EAD_TYPE_LABELS[form.form_type]}{isApproval ? " cum Advance" : ""}</h1>
                        <p className="muted">To: Chairperson, Student Affairs, IIM Lucknow</p>
                    </div>
                </div>

                <section>
                    <h2>Basic details</h2>
                    <div className="ead-grid">
                        <Field label="Date" type="date" value={d.date} onChange={(v) => setData("date", v)} required />
                        <div className="form-element-container">
                            <div className="form-element">
                                <label>{isApproval ? "Committee / Club / AIG" : "Committee"}</label>
                                <select className="basic" value={committeeChoice} onChange={(e) => onCommitteeSelect(e.target.value)}>
                                    <option value="">Select…</option>
                                    {teamOptions.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                                </select>
                                {routedTo && <p className="ead-hint">This form will go to the <strong>{routedTo}</strong>, then the Treasurer.</p>}
                            </div>
                        </div>
                    </div>
                    <Field label="Event name" value={form.event_name} onChange={(v) => setTop("event_name", v)} required maxLength={255} />
                    {!isApproval && (
                        <>
                            <Field label="Event held on" value={d.event_date} onChange={(v) => setData("event_date", v)} maxLength={100}
                                placeholder="e.g. 14/11/2026" />
                            <div className="form-element-container">
                                <div className="form-element">
                                    <label>Settles approval form (optional)</label>
                                    <select className="basic" value={form.approval_form_id || ""} onChange={(e) => onLinkApproval(e.target.value)}>
                                        <option value="">None</option>
                                        {approvals.map((a) => <option key={a.id} value={a.id}>{a.event_name} (Rs. {formatINR(a.total_amount)})</option>)}
                                    </select>
                                    <p className="ead-hint">Only approval forms the SA Office has received are listed. The approved amount is then taken from that form.</p>
                                </div>
                            </div>
                        </>
                    )}
                </section>

                {isApproval ? (
                    <>
                        <section>
                            <h2>Details of the event</h2>
                            <Field label="Brief description" type="textarea" value={d.description} onChange={(v) => setData("description", v)} />
                            <Field label="Dates, time and duration" type="textarea" rows={2} value={d.schedule} onChange={(v) => setData("schedule", v)}
                                hint="Enter the time only after checking the academic timetable." />
                            <Field label="Participation" type="textarea" rows={2} value={d.participation} onChange={(v) => setData("participation", v)}
                                placeholder="PGP 1, 2 / outside participants – details; expected numbers"
                                hint="Attach the EOI to the printed form if one was taken." />
                        </section>

                        <section>
                            <h2>Requirements / requests</h2>
                            <Field label="Non-financial" value={d.non_financial} onChange={(v) => setData("non_financial", v)}
                                placeholder="Classroom / Samanjasya etc." />

                            <label className="ead-table-label">Estimated purchases / expenditures</label>
                            <div className="ead-table-wrap">
                                <table className="ead-table stackable">
                                    <thead>
                                        <tr><th>#</th><th>Nature of expense</th><th>Estimated amt (Rs.)</th><th>Advance amt (Rs.)</th><th>SPC applicable</th><th></th></tr>
                                    </thead>
                                    <tbody>
                                        {d.items.map((r, i) => (
                                            <tr key={i}>
                                                <td className="row-no">{i + 1}</td>
                                                <td data-label="Nature of expense"><input className="basic" value={r.nature} maxLength={500} onChange={(e) => setRow("items", i, "nature", e.target.value)} /></td>
                                                <td data-label="Estimated amt (Rs.)"><input className="basic" type="number" min="0" step="0.01" value={r.estimated} onWheel={(e) => e.currentTarget.blur()} onChange={(e) => setRow("items", i, "estimated", e.target.value)} /></td>
                                                <td data-label="Advance amt (Rs.)"><input className="basic" type="number" min="0" step="0.01" value={r.advance} onWheel={(e) => e.currentTarget.blur()} onChange={(e) => setRow("items", i, "advance", e.target.value)} /></td>
                                                <td data-label="SPC applicable">
                                                    <select className="basic" value={r.spc} onChange={(e) => setRow("items", i, "spc", e.target.value)}>
                                                        <option value=""></option><option>Yes</option><option>No</option>
                                                    </select>
                                                </td>
                                                <td className="row-remove"><button type="button" className="ead-remove" onClick={() => removeRow("items", i)} aria-label="Remove row"><FontAwesomeIcon icon={faXmark} /></button></td>
                                            </tr>
                                        ))}
                                    </tbody>
                                    <tfoot>
                                        <tr><td className="row-no"></td><td className="total-label">Total</td><td data-label="Estimated total">{formatINR(estimatedTotal)}</td><td data-label="Advance total">{formatINR(advanceTotal)}</td><td className="row-pad"></td><td className="row-pad"></td></tr>
                                    </tfoot>
                                </table>
                            </div>
                            <button type="button" className="ead-add" onClick={() => addRow("items", emptyApprovalItem)}><FontAwesomeIcon icon={faPlus} /> Add row</button>
                            <AmountWords value={estimatedTotal} />
                            <p className="ead-hint">
                                The estimates are only a guideline, not fixed limits for each category. Actual spending may vary as long as the total stays
                                within the approved budget. Any excess spending is borne by the CCA and is not reimbursed by the Institute.
                            </p>

                            <Field label="Details of prize to be awarded" value={d.prizes} onChange={(v) => setData("prizes", v)} placeholder="Amount and number" />
                            <Field label="Budget head" value={d.budget_head} onChange={(v) => setData("budget_head", v)} placeholder="Budget head from the allotted budget" />
                            <label className="ead-check">
                                <input type="checkbox" checked={!!d.advance_required} onChange={(e) => setData("advance_required", e.target.checked)} />
                                An advance is required
                            </label>
                            {d.advance_required && <AmountWords value={advanceTotal} />}
                        </section>

                        {d.advance_required && (
                            <section>
                                <h2>Account details for cheque / NEFT</h2>
                                <div className="ead-grid">
                                    <Field label="Account holder name (include PGP ID for students)" value={d.bank.holder} onChange={(v) => setBank("holder", v)} />
                                    <Field label="Bank name" value={d.bank.bank_name} onChange={(v) => setBank("bank_name", v)} />
                                    <Field label="Bank account no." value={d.bank.account_no} onChange={(v) => setBank("account_no", v)} maxLength={40} />
                                    <Field label="IFSC" value={d.bank.ifsc} onChange={(v) => setBank("ifsc", v.toUpperCase())} maxLength={20} />
                                </div>
                            </section>
                        )}
                    </>
                ) : (
                    <>
                        <section>
                            <h2>Bills to be reimbursed</h2>
                            <div className="ead-table-wrap">
                                <table className="ead-table stackable">
                                    <thead>
                                        <tr><th>#</th><th>Nature of expense</th><th>Vendor's name</th><th>Ref / bill no.</th><th>Bill date</th><th>Actual expense (Rs.)</th><th></th></tr>
                                    </thead>
                                    <tbody>
                                        {d.items.map((r, i) => (
                                            <tr key={i}>
                                                <td className="row-no">{i + 1}</td>
                                                <td data-label="Nature of expense"><input className="basic" value={r.nature} maxLength={500} onChange={(e) => setRow("items", i, "nature", e.target.value)} /></td>
                                                <td data-label="Vendor's name"><input className="basic" value={r.vendor} maxLength={500} onChange={(e) => setRow("items", i, "vendor", e.target.value)} /></td>
                                                <td data-label="Ref / bill no."><input className="basic" value={r.bill_no} maxLength={64} onChange={(e) => setRow("items", i, "bill_no", e.target.value)} /></td>
                                                <td data-label="Bill date"><input className="basic" type="date" value={r.bill_date} onChange={(e) => setRow("items", i, "bill_date", e.target.value)} /></td>
                                                <td data-label="Actual expense (Rs.)"><input className="basic" type="number" min="0" step="0.01" value={r.amount} onWheel={(e) => e.currentTarget.blur()} onChange={(e) => setRow("items", i, "amount", e.target.value)} /></td>
                                                <td className="row-remove"><button type="button" className="ead-remove" onClick={() => removeRow("items", i)} aria-label="Remove row"><FontAwesomeIcon icon={faXmark} /></button></td>
                                            </tr>
                                        ))}
                                    </tbody>
                                    <tfoot>
                                        <tr><td className="row-no"></td><td colSpan={4} className="total-label">Total</td><td data-label="Bills total">{formatINR(billTotal)}</td><td className="row-pad"></td></tr>
                                    </tfoot>
                                </table>
                            </div>
                            <button type="button" className="ead-add" onClick={() => addRow("items", emptyBillItem)}><FontAwesomeIcon icon={faPlus} /> Add bill</button>
                            <AmountWords value={billTotal} />
                            <Field label="Amount approved for the event/activity from the budget (Rs.)" type="number" min="0" step="0.01"
                                value={d.approved_amount} onChange={(v) => setData("approved_amount", v)}
                                readOnly={!!linkedApproval}
                                hint={linkedApproval ? `From the approval form "${linkedApproval.event_name}".` : undefined} />
                            {d.approved_amount !== "" && billTotal > Number(d.approved_amount) && (
                                <p className="ead-warn">The bills total is more than the approved amount. The excess is borne by the CCA and is not reimbursed.</p>
                            )}
                        </section>

                        <section>
                            <h2>Issue NEFT as follows</h2>
                            <div className="ead-table-wrap">
                                <table className="ead-table stackable">
                                    <thead>
                                        <tr><th>#</th><th>In favour of</th><th>Account details / account no. / holder name / IFSC</th><th>Amount (Rs.)</th><th></th></tr>
                                    </thead>
                                    <tbody>
                                        {d.neft.map((r, i) => (
                                            <tr key={i}>
                                                <td className="row-no">{i + 1}</td>
                                                <td data-label="In favour of"><input className="basic" value={r.in_favour} maxLength={500} onChange={(e) => setRow("neft", i, "in_favour", e.target.value)} /></td>
                                                <td data-label="Account details / no. / holder / IFSC"><input className="basic" value={r.account_details} maxLength={500} onChange={(e) => setRow("neft", i, "account_details", e.target.value)} /></td>
                                                <td data-label="Amount (Rs.)"><input className="basic" type="number" min="0" step="0.01" value={r.amount} onWheel={(e) => e.currentTarget.blur()} onChange={(e) => setRow("neft", i, "amount", e.target.value)} /></td>
                                                <td className="row-remove"><button type="button" className="ead-remove" onClick={() => removeRow("neft", i)} aria-label="Remove row"><FontAwesomeIcon icon={faXmark} /></button></td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            <button type="button" className="ead-add" onClick={() => addRow("neft", emptyNeftRow)}><FontAwesomeIcon icon={faPlus} /> Add payee</button>
                            {d.neft.length > 0 && Math.abs(neftTotal - billTotal) > 0.005 && (
                                <p className="ead-warn">NEFT total (Rs. {formatINR(neftTotal)}) doesn't match the bills total (Rs. {formatINR(billTotal)}).</p>
                            )}
                        </section>
                    </>
                )}

                <section>
                    <h2>Attachments</h2>
                    <p className="ead-hint">
                        {isApproval
                            ? "Attach vendor quotations and the EOI / participant list, if you have them."
                            : <>Attach <strong>every bill</strong> and the <strong>certificate of genuineness</strong>. A reimbursement can't be submitted without the bills.</>}
                    </p>
                    {isEdit ? (
                        <EADAttachments formId={Number(id)} attachments={attachments} editable userAuthData={userAuthData}
                            onChange={setAttachments} required={isApproval ? "quote" : "bill"} />
                    ) : (
                        <p className="muted small">Save the draft first, then attach files here.</p>
                    )}
                    {!isApproval && isEdit && billCount === 0 && <p className="ead-warn">No bills attached yet.</p>}
                </section>

                <section>
                    <h2>Signatories</h2>
                    <div className="ead-grid">
                        <Field label={isApproval ? "Your name" : "Committee member / POC name"} value={d.applicant_name} onChange={(v) => setData("applicant_name", v)} />
                        <Field label="PGP ID" value={d.applicant_pgpid} onChange={(v) => setData("applicant_pgpid", v)} maxLength={32} />
                        {isApproval && <Field label="Mobile no." value={d.applicant_mobile} onChange={(v) => setData("applicant_mobile", v)} maxLength={20} />}
                    </div>
                    <p className="ead-hint">
                        The secretary's and the Treasurer's names and digital approvals are added automatically when they approve the form in Etrigan.
                    </p>
                    {isApproval && (
                        <p className="ead-hint">
                            By submitting, you confirm that this application was made after reading the fund rules and that it complies with them.
                        </p>
                    )}
                </section>

                <div className="ead-submit">
                    <Link className="ead-btn" to="/ead">Cancel</Link>
                    <button type="submit" className="ead-btn" disabled={saving}>{saving ? "Saving…" : "Save draft"}</button>
                    <button type="button" className="ead-btn" disabled={saving} onClick={(e) => onSubmit(e, "print")}>Save & preview</button>
                    <button type="button" className="ead-btn primary" disabled={saving} onClick={(e) => onSubmit(e, "submit")}>Save & submit for approval</button>
                </div>
            </form>
        </div>
    );
}
