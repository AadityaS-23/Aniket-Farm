import React, { useState, useEffect } from "react";
import { useStore } from "../store.jsx";
import { LIVE, api, validEmail, validPhone } from "../lib.js";

export default function Signup({ active }) {
  const { usersRef, afterAuth } = useStore();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [inv, setInv] = useState({});
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState({ type: "", msg: "" });

  // Clear the form whenever we leave this page, so the next visitor starts blank.
  useEffect(() => {
    if (!active) {
      setName("");
      setPhone("");
      setEmail("");
      setPass("");
      setInv({});
      setBusy(false);
      setNotice({ type: "", msg: "" });
    }
  }, [active]);

  function doSignup() {
    var vName = name.trim().length > 1;
    var vPhone = validPhone(phone);
    var vEmail = validEmail(email.trim());
    var vPass = pass.length >= 8;
    setInv({ name: !vName, phone: !vPhone, email: !vEmail, pass: !vPass });
    if (!(vName && vPhone && vEmail && vPass)) {
      setNotice({ type: "", msg: "" });
      return;
    }
    var payload = { name: name.trim(), phone: phone.trim(), email: email.trim(), password: pass };
    if (!LIVE) {
      if (usersRef.current.some(function (x) { return x.email.toLowerCase() === payload.email.toLowerCase(); })) {
        setNotice({ type: "bad", msg: "An account with that email already exists in this demo. Try signing in." });
        return;
      }
      var u = { name: payload.name, email: payload.email, phone: payload.phone, pass: payload.password, role: "client" };
      usersRef.current.push(u);
      setNotice({ type: "", msg: "" });
      afterAuth(u);
      return;
    }
    setBusy(true);
    setNotice({ type: "info", msg: "Creating your account…" });
    api("signup", payload)
      .then(function (r) {
        setBusy(false);
        if (r && r.ok) {
          setNotice({ type: "", msg: "" });
          afterAuth(r);
        } else {
          setNotice({ type: "bad", msg: (r && r.error) || "Sign up failed." });
        }
      })
      .catch(function () {
        setBusy(false);
        setNotice({ type: "bad", msg: "Couldn't reach the server. Check the endpoint URL and deployment." });
      });
  }

  const fc = (k) => "field" + (inv[k] ? " invalid" : "");

  return (
    <section className={"view" + (active ? " active" : "")} id="view-signup">
      <div className="auth-wrap">
        <div className="auth-visual" style={{ backgroundImage: "url(/images/h.jpg)" }}>
          <div className="av-copy"><h3>Your spot by the pool.</h3><p>Create an account to book the farmhouse and keep your stays in one place.</p></div>
        </div>
        <div className="auth-form">
          <div className="auth-card">
            <h2>Create account</h2>
            <p className="sub">A minute now, then the dates are yours to hold.</p>
            <div className="demo-note" id="signupModeNote">
              {LIVE ? (
                <><b>Connected</b> — your account is saved to the farmhouse's records.</>
              ) : (
                <><b>Demo mode</b> — until a Google Sheet is connected, your details stay in this browser session only and clear on refresh.</>
              )}
            </div>
            <div className={"notice " + notice.type} id="signupNotice">{notice.msg}</div>
            <div className={fc("name")}><label htmlFor="s-name">Full name</label><input id="s-name" type="text" placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} /><div className="err">Please enter your name.</div></div>
            <div className={fc("phone")}><label htmlFor="s-phone">Phone number</label><input id="s-phone" type="tel" placeholder="10-digit mobile number" value={phone} onChange={(e) => setPhone(e.target.value)} /><div className="err">Enter a valid 10-digit number.</div></div>
            <div className={fc("email")}><label htmlFor="s-email">Email</label><input id="s-email" type="email" placeholder="you@email.com" value={email} onChange={(e) => setEmail(e.target.value)} /><div className="err">Enter a valid email.</div></div>
            <div className={fc("pass")}><label htmlFor="s-pass">Password</label><input id="s-pass" type="password" placeholder="At least 8 characters" value={pass} onChange={(e) => setPass(e.target.value)} /><div className="err">Use at least 8 characters.</div></div>
            <button className="btn btn-dark btn-block btn-lg" id="signupSubmit" disabled={busy} onClick={doSignup}>Create account</button>
            <p className="auth-alt">Already have an account? <a href="#login" data-link="">Sign in</a></p>
          </div>
        </div>
      </div>
    </section>
  );
}


