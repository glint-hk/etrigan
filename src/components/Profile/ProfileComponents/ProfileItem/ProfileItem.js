import "./ProfileItem.scss"

// Profile links are typed in by users, so only render plain https:// web addresses as links.
// Anything else (javascript:, data:, ...) is shown as text and can't run when clicked.
// Old entries saved without a scheme ("www.linkedin.com/in/x") become https links.
export function safeHttpsUrl(value) {
	if (typeof value !== "string") return null;
	const raw = value.trim();
	if (!raw || raw.length > 500) return null;
	let url;
	try {
		url = new URL(raw);
	} catch (e) {
		try { url = new URL("https://" + raw); } catch (e2) { return null; }
	}
	if (url.protocol === "http:") url.protocol = "https:";
	if (url.protocol !== "https:" || !url.hostname.includes(".") || url.username || url.password) return null;
	return url.href;
}

export default function ProfileItem({ infoType, info="NA", isLink=false }) {
	const href = isLink ? safeHttpsUrl(info) : null;
	return (
		<div>
            {info ? <div className="item">
                <p>{infoType}: </p>
				{ href ? <a href={href} target="_blank" rel="noopener noreferrer">{info}</a> : <p>{info}</p> }
            </div> : <></>}
		</div>
	);
}
