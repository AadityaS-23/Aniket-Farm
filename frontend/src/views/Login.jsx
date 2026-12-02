import React, { useState, useEffect } from "react";
import { useStore } from "../store.jsx";
import { LIVE, api, validEmail } from "../lib.js";

export default function Login({ active }) {
  const { usersRef, afterAuth } = useStore();
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  // reset flow
  const [view, setView] = useState("login"); // "login" | "request" | "verify"
  const [femail, setFemail] = useState("");
  const [code, setCode] = useState("");
  const [newPass, setNewPass] = useState("");
  const [inv, setInv] = useState({});
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState({ type: "", msg: "" });

  // Clear the form whenever we leave this page, so the next visitor starts blank.
  useEffect(() => {
    if (!active) {
      setEmail("");
      setPass("");
      setFemail("");
      setCode("");
      setNewPass("");
      setView("login");
      setInv({});
      setBusy(false);
      setNotice({ type: "", msg: "" });
    }
  }, [active]);

  function doLogin() {
    var vEmail = validEmail(email.trim());
    var vPass = pass.length > 0;
    setInv((s) => ({ ...s, email: !vEmail, pass: !vPass }));
    if (!(vEmail && vPass)) {
      setNotice({ type: "", msg: "" });
      return;
    }
    var em = email.trim();
    if (!LIVE) {
      var u = usersRef.current.find(function (x) {
        return x.email.toLowerCase() === em.toLowerCase() && x.pass === pass;
      });
      if (!u) {
        setNotice({ type: "bad", msg: "We couldn't match that email and password. Try the demo accounts shown above." });
        return;
      }
      setNotice({ type: "", msg: "" });
      afterAuth(u);
      return;
    }
    setBusy(true);
    setNotice({ type: "info", msg: "Signing you in…" });
    api("login", { email: em, password: pass })
      .then(function (r) {
        setBusy(false);
        if (r && r.ok) {
          setNotice({ type: "", msg: "" });
          afterAuth(r);
        } else {
          setNotice({ type: "bad", msg: (r && r.error) || "Sign in failed." });
        }
      })
      .catch(function () {
        setBusy(false);
        setNotice({ type: "bad", msg: "Couldn't reach the server. Check the endpoint URL and that the server is running." });
      });
  }

  function gotoView(v) {
    setView(v);
    setInv({});
    setNotice({ type: "", msg: "" });
  }

  // Step 1: request a code
  function doRequestCode() {
    var vEmail = validEmail(femail.trim());
    setInv((s) => ({ ...s, femail: !vEmail }));
    if (!vEmail) return;
    var em = femail.trim();
    if (!LIVE) {
      setNotice({ type: "ok", msg: "On the live site this emails you a 6-digit code. (Demo mode — no email is sent.)" });
      return;
    }
    setBusy(true);
    setNotice({ type: "info", msg: "Sending your code…" });
    api("forgot", { email: em })
      .then(function () {
        setBusy(false);
        setView("verify");
        setInv({});
        setNotice({ type: "info", msg: "If an account exists for " + em + ", we've emailed a 6-digit code. It expires in 10 minutes." });
      })
      .catch(function () {
        setBusy(false);
        setNotice({ type: "bad", msg: "Couldn't reach the server. Please try again, or contact us to reset." });
      });
  }

  // Step 2: verify code + set new password
  function doReset() {
    var vCode = code.trim().length === 6;
    var vPass = newPass.length >= 8;
    setInv((s) => ({ ...s, code: !vCode, newpass: !vPass }));
    if (!(vCode && vPass)) return;
    if (!LIVE) {
      gotoView("login");
      setNotice({ type: "ok", msg: "Password updated. (Demo mode — nothing is really saved.)" });
      return;
    }
    setBusy(true);
    setNotice({ type: "info", msg: "Updating your password…" });
    api("reset", { email: femail.trim(), code: code.trim(), password: newPass })
      .then(function (r) {
        setBusy(false);
        if (r && r.ok) {
          setView("login");
          setInv({});
          setCode("");
          setNewPass("");
          setNotice({ type: "ok", msg: "Password updated — sign in with your new password." });
        } else {
          setNotice({ type: "bad", msg: (r && r.error) || "Couldn't reset your password." });
        }
      })
      .catch(function () {
        setBusy(false);
        setNotice({ type: "bad", msg: "Couldn't reach the server. Please try again." });
      });
  }

  const fc = (k) => "field" + (inv[k] ? " invalid" : "");

  return (
    <section className={"view" + (active ? " active" : "")} id="view-login">
      <div className="auth-wrap">
        <div className="auth-visual" style={{ backgroundImage: "url(/images/g.jpg)" }}>
          <div className="av-copy"><h3>Welcome back.</h3><p>Sign in to manage your booking and hold your dates at the farm.</p></div>
        </div>
        <div className="auth-form">
          <div className="auth-card">
            <h2>Sign in</h2>
            <p className="sub">Access your bookings and reserve your dates.</p>
            <div className="demo-note" id="loginModeNote">
              {LIVE ? (
                <><b>Connected</b> — sign in with an account you created here.</>
              ) : (
                <>
                  <b>Demo mode</b> — no Google Sheet connected yet, so this login is simulated in the browser.<br />
                  Admin: <b>admin@aniketfarm.demo</b> / <b>demo1234</b> &nbsp;·&nbsp; Guest: <b>guest@aniketfarm.demo</b> / <b>demo1234</b>
                </>
              )}
            </div>
            <div className={"notice " + notice.type} id="loginNotice">{notice.msg}</div>

            {view === "login" && (
              <div id="loginForm">
                <div className={fc("email")}><label htmlFor="l-email">Email</label><input id="l-email" type="email" autoComplete="username" placeholder="you@email.com" value={email} onChange={(e) => setEmail(e.target.value)} /><div className="err">Enter a valid email.</div></div>
                <div className={fc("pass")}><label htmlFor="l-pass">Password</label><input id="l-pass" type="password" autoComplete="current-password" placeholder="Your password" value={pass} onChange={(e) => setPass(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") doLogin(); }} /><div className="err">Enter your password.</div></div>
                <div className="link-row"><a href="#" id="forgotLink" onClick={(e) => { e.preventDefault(); setFemail(email); gotoView("request"); }}>Forgot password?</a></div>
                <button className="btn btn-dark btn-block btn-lg" id="loginSubmit" disabled={busy} onClick={doLogin}>Sign in</button>
              </div>
            )}

            {view === "request" && (
              <div id="forgotPanel">
                <div className={fc("femail")}><label htmlFor="f-email">Email on your account</label><input id="f-email" type="email" placeholder="you@email.com" value={femail} onChange={(e) => setFemail(e.target.value)} /><div className="err">Enter a valid email.</div></div>
                <button className="btn btn-dark btn-block btn-lg" id="forgotSubmit" disabled={busy} onClick={doRequestCode}>Send code</button>
                <div className="auth-alt"><a href="#" onClick={(e) => { e.preventDefault(); gotoView("login"); }}>← Back to sign in</a></div>
              </div>
            )}

            {view === "verify" && (
              <div id="resetPanel">
                <div className={fc("code")}><label htmlFor="r-code">6-digit code</label><input id="r-code" type="text" inputMode="numeric" maxLength={6} placeholder="123456" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} /><div className="err">Enter the 6-digit code from your email.</div></div>
                <div className={fc("newpass")}><label htmlFor="r-pass">New password</label><input id="r-pass" type="password" placeholder="At least 8 characters" value={newPass} onChange={(e) => setNewPass(e.target.value)} /><div className="err">Use at least 8 characters.</div></div>
                <button className="btn btn-dark btn-block btn-lg" disabled={busy} onClick={doReset}>Set new password</button>
                <div className="auth-alt"><a href="#" onClick={(e) => { e.preventDefault(); doRequestCode(); }}>Resend code</a> &nbsp;·&nbsp; <a href="#" onClick={(e) => { e.preventDefault(); gotoView("login"); }}>Back to sign in</a></div>
              </div>
            )}

            <p className="auth-alt">New here? <a href="#signup" data-link="">Create an account</a></p>
          </div>
        </div>
      </div>
    </section>
  );
}


