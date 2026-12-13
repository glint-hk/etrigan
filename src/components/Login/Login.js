import { useEffect, useState } from "react";
import "./Login.scss";
import { API_URL } from "../../apis";
import { GoogleLogin } from "@react-oauth/google";
import { toast } from 'react-toastify';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFire, faHeart, faShieldHalved } from "@fortawesome/free-solid-svg-icons";
import { logEvent } from "../../ga";

// Only institute Google accounts can sign in (the server enforces this too)
const INSTITUTE_DOMAIN = "iiml.ac.in";
const SUPPORT_CONTACT = "Team SynapsE (km@iiml.ac.in)";
// The Google button is rendered at this exact width inside a slot of the same size,
// so its late-loading iframe can never move the rest of the card.
const GOOGLE_BUTTON_WIDTH = 260;

// Embers rising from the fire: horizontal position (%), delay, duration, size and sideways drift.
// A fixed list (not random) so the page looks the same on every load and render.
const EMBERS = [
  { x: 4, d: 0, t: 9, s: 3, drift: 30 }, { x: 11, d: 3.2, t: 11, s: 2, drift: -20 }, { x: 17, d: 6.1, t: 8, s: 4, drift: 40 },
  { x: 23, d: 1.4, t: 12, s: 2, drift: -35 }, { x: 29, d: 7.5, t: 10, s: 3, drift: 25 }, { x: 35, d: 4.4, t: 9, s: 2, drift: -15 },
  { x: 41, d: 2.1, t: 13, s: 3, drift: 45 }, { x: 47, d: 8.3, t: 9, s: 2, drift: -30 }, { x: 53, d: 5.2, t: 11, s: 4, drift: 20 },
  { x: 59, d: 0.8, t: 10, s: 2, drift: -40 }, { x: 65, d: 6.7, t: 12, s: 3, drift: 30 }, { x: 71, d: 3.8, t: 8, s: 2, drift: -25 },
  { x: 77, d: 9.1, t: 11, s: 3, drift: 35 }, { x: 83, d: 1.9, t: 9, s: 2, drift: -20 }, { x: 89, d: 5.9, t: 13, s: 4, drift: 25 },
  { x: 95, d: 2.7, t: 10, s: 2, drift: -35 }, { x: 14, d: 10.2, t: 14, s: 2, drift: 15 }, { x: 62, d: 11.4, t: 12, s: 3, drift: -45 },
];

// "ETRIGAN" in Elder Futhark runes (ᛖ ᛏ ᚱ ᛁ ᚷ ᚨ ᚾ), drawn as line paths in a 10×16 box centred
// on 0,0 so they render the same everywhere (no runic font needed)
const RUNES = [
  "M-5,8 L-5,-8 L0,-2 L5,-8 L5,8",          // ᛖ E
  "M0,8 L0,-8 M-5,-3 L0,-8 L5,-3",           // ᛏ T
  "M-4,8 L-4,-8 L3,-4 L-4,0 L4,8",           // ᚱ R
  "M0,8 L0,-8",                              // ᛁ I
  "M-5,-8 L5,8 M5,-8 L-5,8",                 // ᚷ G
  "M-3,8 L-3,-8 M-3,-8 L3,-4 M-3,-3 L3,1",   // ᚨ A
  "M0,8 L0,-8 M-4,-3 L4,1",                  // ᚾ N
];
const RUNE_RADIUS = 175;
// The name twice around the ring, with a dot between the two
const RUNE_MARKS = [...RUNES, null, ...RUNES, null].map((d, i, all) => {
  const angle = (i / all.length) * 360 - 90;
  const rad = (angle * Math.PI) / 180;
  return { d, x: 200 + RUNE_RADIUS * Math.cos(rad), y: 200 + RUNE_RADIUS * Math.sin(rad), rotate: angle + 90 };
});

// Weights used on the card. Waiting for them before revealing the card stops the
// text reflowing (and the card jumping) when Montserrat replaces the fallback font.
const CARD_FONTS = ["800 34px Montserrat", "600 13px Montserrat", "500 14px Montserrat", "italic 500 14px Montserrat"];
const FONT_WAIT_MAX_MS = 800;

export default function LoginPage(props) {
  const { setUserAuthData } = props;
  const [signingIn, setSigningIn] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let done = false;
    const reveal = () => { if (!done) { done = true; setReady(true); } };
    const timer = setTimeout(reveal, FONT_WAIT_MAX_MS);
    if (document.fonts?.load) {
      Promise.all(CARD_FONTS.map((f) => document.fonts.load(f))).then(reveal, reveal);
    } else {
      reveal();
    }
    return () => { done = true; clearTimeout(timer); };
  }, []);

  const handleLoginSuccess = async (googleData) => {
    setSigningIn(true);
    let data = null;
    try {
      const res = await fetch(API_URL + "/api/user/auth/google", {
        method: "POST",
        body: JSON.stringify({ token: googleData.credential }),
        headers: { "Content-Type": "application/json" },
      });
      data = await res.json();
    } catch (err) {
      console.error("Error during Google sign-in:", err);
    }

    if (data?.success) {
      logEvent('User', 'Successful Google Login', 'Login Button');
      setUserAuthData(data); // the app swaps to the home page; keep the "signing in" state until then
      return;
    }
    setSigningIn(false);
    logEvent('User', 'Unsuccessful Google Login', 'Login Button');
    if (data?.error?.includes(`@${INSTITUTE_DOMAIN}`)) {
      toast.error(`${data.error}. Personal Gmail accounts can't be used.`);
    } else if (data?.error === "Could not find user with entered credentials") {
      toast.error(`Your account isn't enabled on Etrigan yet. Please contact ${SUPPORT_CONTACT}.`);
    } else {
      toast.error(data?.error || "Could not sign you in. Please try again.");
    }
  };

  const handleLoginFailure = () => {
    toast.error(`Google sign-in failed. Please allow pop-ups for this site and try again, or contact ${SUPPORT_CONTACT}.`);
    logEvent('User', 'Unsuccessful Google Login', 'Login Button');
  };

  return (
    <div id="login" className="login-page">
      {/* Soft fire backdrop in the portal's light palette: pale flame glows, a faint rune ring and a few embers */}
      <div className="login-backdrop" aria-hidden="true">
        <div className="flame flame-a" />
        <div className="flame flame-b" />
        <div className="flame flame-c" />
        <svg className="sigil" viewBox="0 0 400 400">
          <circle cx="200" cy="200" r="190" className="sigil-outer" />
          <circle cx="200" cy="200" r="160" className="sigil-mid" />
          <circle cx="200" cy="200" r="118" className="sigil-inner" />
          <g className="sigil-runes">
            {RUNE_MARKS.map((m, i) => (
              <g key={i} transform={`translate(${m.x.toFixed(1)} ${m.y.toFixed(1)}) rotate(${m.rotate.toFixed(1)}) scale(.55)`}>
                {m.d ? <path d={m.d} /> : <circle r="2.2" className="rune-dot" />}
              </g>
            ))}
          </g>
        </svg>
        {/* Pale flame silhouettes along the bottom edge */}
        <svg className="flame-line" viewBox="0 0 1200 220" preserveAspectRatio="xMidYMax slice">
          <defs>
            <linearGradient id="login-flame-fill" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0" stopColor="#C02E2E" stopOpacity=".16" />
              <stop offset=".7" stopColor="#C02E2E" stopOpacity=".05" />
              <stop offset="1" stopColor="#C02E2E" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path className="tongue t1" d="M0,220 C60,170 40,120 90,80 C100,130 140,140 150,90 C190,140 170,190 240,220 Z" />
          <path className="tongue t2" d="M300,220 C350,160 330,90 390,40 C395,110 445,120 455,70 C500,130 480,180 560,220 Z" />
          <path className="tongue t3" d="M640,220 C690,170 680,110 730,70 C740,130 780,130 795,85 C835,140 820,190 890,220 Z" />
          <path className="tongue t4" d="M930,220 C980,160 960,100 1020,50 C1025,115 1070,125 1085,75 C1130,135 1110,185 1200,220 Z" />
        </svg>
        <div className="embers">
          {EMBERS.map((e, i) => (
            <span key={i} style={{ "--x": `${e.x}%`, "--d": `${e.d}s`, "--t": `${e.t}s`, "--s": `${e.s}px`, "--drift": `${e.drift}px` }} />
          ))}
        </div>
        <div className="vignette" />
      </div>

      <main className={`card login-card${ready ? " is-ready" : ""}`}>
        <div className="card-edge" />

        <header className="brand">
          <div className="seal" aria-hidden="true">
            <img src={'/etrigan/logo192.png'} alt="" width="64" height="64" />
          </div>
          <h1 className="logo">Etrigan</h1>
          <p className="tagline"><FontAwesomeIcon icon={faFire} className="tagline-flame" /> connecting helll!</p>
        </header>

        <p className="welcome">
          The IIM Lucknow student portal.
        </p>

        <section className="signin" aria-busy={signingIn}>
          <div className="divider"><span>Sign in</span></div>

          <div className="gsi-slot" style={{ width: GOOGLE_BUTTON_WIDTH }}>
            {/* Placeholder pill: visible until Google's button paints on top of it */}
            <div className="gsi-placeholder" aria-hidden="true"><span className="g-dot" /><span className="g-line" /></div>
            {signingIn ? (
              <div className="gsi-busy" role="status"><span className="spinner" /> Signing you in…</div>
            ) : (
              <div className="gsi-button">
                <GoogleLogin
                  onSuccess={handleLoginSuccess}
                  onError={handleLoginFailure}
                  hosted_domain={INSTITUTE_DOMAIN}
                  text="signin_with"
                  theme="outline"
                  size="large"
                  shape="pill"
                  width={String(GOOGLE_BUTTON_WIDTH)}
                />
              </div>
            )}
          </div>

          <p className="login-help">
            <FontAwesomeIcon icon={faShieldHalved} /> Use your <strong>@{INSTITUTE_DOMAIN}</strong> Google account
          </p>
        </section>

        <footer className="footer-text">
          <p>Made with <FontAwesomeIcon icon={faHeart} /> by</p>
          <a href="https://teamsynapse.app/">
            <img src={'/etrigan/images/logo.png'}
              alt="Team SynapsE"
              className="logo-pic"
              width="65"
              height="36" />
          </a>
        </footer>
      </main>
    </div>
  );
}
