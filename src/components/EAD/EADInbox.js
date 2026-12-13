import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCircleExclamation, faInbox } from "@fortawesome/free-solid-svg-icons";
import AuthContext from "../../context/AuthContext";
import { fetchEADInbox } from "../../apis";
import { EAD_TYPE_LABELS, formatINR, formatTimestamp, statusText } from "./eadUtils";
import { StatusChip } from "./EADParts";
import "./EAD.scss";

function InboxRow({ f, highlight }) {
    return (
        <Link to={`/ead/review/${f.id}`} className={`ead-inbox-row${highlight ? " is-mine" : ""}`}>
            <div className="ead-inbox-main">
                <div className="ead-list-top">
                    <span className={`ead-chip ${f.form_type}`}>{f.form_type === "approval" ? "Approval" : "Reimbursement"}</span>
                    <StatusChip form={f} />
                </div>
                <h3>{f.event_name}</h3>
                <p className="muted">{f.committee_name} · {f.applicant} ({f.applicant_id})</p>
                <p className="muted small">
                    {statusText(f)} · submitted {formatTimestamp(f.submitted_at)}
                    {f.sa?.met_at && <span className="ead-met-badge"> · met by SA Office</span>}
                </p>
            </div>
            <div className="ead-inbox-amount">Rs. {formatINR(f.total_amount)}</div>
        </Link>
    );
}

export default function EADInbox() {
    const userAuthData = useContext(AuthContext);
    const [data, setData] = useState(null);
    const [error, setError] = useState(null);
    const [tab, setTab] = useState("pending");

    useEffect(() => {
        (async () => {
            const res = await fetchEADInbox(userAuthData);
            if (res?.success) setData(res.data);
            else setError(res?.error || "Could not load the inbox");
        })();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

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
    if (!data) return <div className="loading-container card"><div className="box"></div></div>;

    const isCouncil = data.office.role === "council";
    const mine = data.pending.filter((f) => f.assigned_to_me);
    const others = data.pending.filter((f) => !f.assigned_to_me);
    const tabs = isCouncil
        ? [["pending", "Pending", data.pending], ["done", "Handled by you", data.done]]
        : [["pending", "To receive", data.pending], ["in_progress", "With the council", data.in_progress || []],
            ["done", "Received", data.done], ["returned", "Returned", data.returned || []]];
    const EMPTY = {
        in_progress: "No forms are with the council right now.",
        returned: "You haven't returned any forms that are still open.",
    };
    const NOTES = {
        in_progress: "Read-only until the council approves them. Open one to tick “Met the applicant” when the student visits.",
        returned: "Forms you sent back to the student. They come back to you after the secretary and the Treasurer approve them again.",
    };

    return (
        <div id="ead" className="middle-panel">
            <div className="card">
                <div className="ead-header">
                    <div>
                        <p className="muted small"><FontAwesomeIcon icon={faInbox} /> EAD inbox · {data.office.position}</p>
                        <h1>{isCouncil ? "EADs for approval" : "Approved EADs"}</h1>
                        <p className="muted">
                            {isCouncil
                                ? "Forms waiting for you come first. If a secretary or the Treasurer isn't available, any council account can act on their behalf; it is recorded that way. The shared council@ account can't approve as Treasurer."
                                : "EADs approved by the secretary and the Treasurer. Check the attachments, download the Word form or print it, then mark it as received with the IOM details."}
                        </p>
                    </div>
                </div>

                <div className="ead-tabs" role="tablist">
                    {tabs.map(([key, label, list]) => (
                        <button key={key} type="button" role="tab" aria-selected={tab === key} className={tab === key ? "active" : ""} onClick={() => setTab(key)}>
                            {label} <span className="count">{list.length}</span>
                        </button>
                    ))}
                </div>

                {tab === "pending" ? (
                    data.pending.length === 0 ? <div className="ead-empty"><p>Nothing is waiting right now.</p></div> : (
                        <>
                            {isCouncil && <h2 className="ead-inbox-heading">Waiting for you ({mine.length})</h2>}
                            {isCouncil && mine.length === 0 && <p className="muted">No forms are assigned to the {data.office.position} right now.</p>}
                            <div className="ead-inbox">{(isCouncil ? mine : data.pending).map((f) => <InboxRow key={f.id} f={f} highlight={isCouncil} />)}</div>
                            {isCouncil && others.length > 0 && (
                                <>
                                    <h2 className="ead-inbox-heading">With other council members ({others.length})</h2>
                                    <p className="muted small">You can act on these if the person they're waiting for isn't available.</p>
                                    <div className="ead-inbox">{others.map((f) => <InboxRow key={f.id} f={f} />)}</div>
                                </>
                            )}
                        </>
                    )
                ) : (() => {
                    const list = tabs.find(([key]) => key === tab)?.[2] || [];
                    return (
                        <>
                            {NOTES[tab] && <p className="muted small">{NOTES[tab]}</p>}
                            {list.length === 0
                                ? <div className="ead-empty"><p>{EMPTY[tab] || "Nothing here yet."}</p></div>
                                : <div className="ead-inbox">{list.map((f) => <InboxRow key={f.id} f={f} />)}</div>}
                        </>
                    );
                })()}
                <p className="muted small ead-retention">{EAD_TYPE_LABELS.approval} and reimbursement forms are deleted automatically 2 years after their last activity.</p>
            </div>
        </div>
    );
}
