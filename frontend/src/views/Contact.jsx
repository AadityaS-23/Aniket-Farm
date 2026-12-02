import React, { useState, useEffect } from "react";
import { useStore } from "../store.jsx";
import { LIVE, api, validEmail, validPhone } from "../lib.js";

export default function Contact({ active }) {
  const { addEnquiry } = useStore();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [msg, setMsg] = useState("");
  const [inv, setInv] = useState({});
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState({ type: "", msg: "" });

  // Clear the form whenever we leave this page, so the next visitor starts blank.
  useEffect(() => {
    if (!active) {
      setName("");
      setEmail("");
      setPhone("");
      setMsg("");
      setInv({});
      setBusy(false);
      setNotice({ type: "", msg: "" });
    }
  }, [active]);

  function doContact() {
    var vName = name.trim().length > 1;
    var vEmail = validEmail(email.trim());
    var vPhone = validPhone(phone);
    var vMsg = msg.trim().length > 3;
    setInv({ name: !vName, email: !vEmail, phone: !vPhone, msg: !vMsg });
    var ok = vName && vEmail && vPhone && vMsg;
    if (!ok) {
      setNotice({ type: "", msg: "" });
      return;
    }
    var payload = { name: name.trim(), email: email.trim(), phone: phone.trim(), message: msg.trim() };
    addEnquiry(payload);
    var clear = function () {
      setName("");
      setEmail("");
      setPhone("");
      setMsg("");
    };
    if (!LIVE) {
      setNotice({ type: "ok", msg: "Thanks — your enquiry is in. We'll be in touch with dates and directions." });
      clear();
      return;
    }
    setBusy(true);
    api("contact", payload)
      .then(function () {
        setBusy(false);
        setNotice({ type: "ok", msg: "Thanks — your enquiry is in. We'll be in touch with dates and directions." });
        clear();
      })
      .catch(function () {
        setBusy(false);
        setNotice({ type: "bad", msg: "Couldn't send your enquiry. Please call or WhatsApp us instead." });
      });
  }

  const fc = (k) => "field" + (inv[k] ? " invalid" : "");

  return (
    <section className={"view" + (active ? " active" : "")} id="view-contact">
      <section className="band dark" style={{ paddingTop: "calc(118px + var(--sp-pad))" }}>
        <div className="wrap">
          <p className="eyebrow">Contact</p>
          <h1 className="section-h" style={{ fontSize: "clamp(2.2rem,5vw,3.4rem)", color: "var(--cream)" }}>Tell us when you're coming over.</h1>
          <div className="contact-grid" style={{ marginTop: "3rem" }}>
            <div className="contact-info">
              <div className="ci-item"><h4>Where we are</h4><p>Aniket Farm<br /><span style={{ opacity: ".7", fontSize: ".95rem" }}>Chongoan, Rahtoli, Badlapur (West), Maharashtra</span></p></div>
              <div className="ci-item"><h4>Speak to</h4><p>Aniket Patil &nbsp;·&nbsp; <a href="tel:+919309973567">+91 93099 73567</a></p></div>
              <div className="ci-item"><h4>WhatsApp</h4><p><a href="https://wa.me/919309973567" target="_blank" rel="noopener">Message us on WhatsApp</a></p></div>
              <div className="ci-item"><h4>Instagram</h4><p><a href="https://www.instagram.com/aniket_farms/" target="_blank" rel="noopener">@aniket_farms</a></p></div>
              <div className="ci-item"><h4>Best time to reach</h4><p>9am – 9pm, any day</p></div>
              <a className="map-ph" href="https://maps.app.goo.gl/VpCpwNMfviMZ8iHz9" target="_blank" rel="noopener" style={{ display: "block", textDecoration: "none" }}>
                <svg viewBox="0 0 700 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                  <rect width="700" height="300" fill="#1D2516" />
                  <path d="M0 200 Q180 120 360 190 T700 150" stroke="#5C6B45" strokeWidth="2" fill="none" opacity=".6" />
                  <path d="M100 300 L100 60" stroke="#CE9A4A" strokeWidth="1" strokeDasharray="4 6" opacity=".5" />
                  <circle cx="360" cy="150" r="7" fill="#CE9A4A" />
                  <circle cx="360" cy="150" r="16" fill="none" stroke="#CE9A4A" strokeWidth="1" opacity=".5" />
                </svg>
                <span>Open in Google Maps →</span>
              </a>
            </div>
            <div>
              <div className={"notice " + notice.type} id="contactNotice">{notice.msg}</div>
              <div className="book-form" style={{ background: "var(--green-deep)", borderColor: "var(--line-light)" }}>
                <div className={fc("name")}><label htmlFor="c-name">Your name</label><input id="c-name" type="text" placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} /><div className="err">Please enter your name.</div></div>
                <div className="row-2">
                  <div className={fc("email")}><label htmlFor="c-email">Email</label><input id="c-email" type="email" placeholder="you@email.com" value={email} onChange={(e) => setEmail(e.target.value)} /><div className="err">Enter a valid email.</div></div>
                  <div className={fc("phone")}><label htmlFor="c-phone">Phone</label><input id="c-phone" type="tel" placeholder="10-digit number" value={phone} onChange={(e) => setPhone(e.target.value)} /><div className="err">Enter a valid phone number.</div></div>
                </div>
                <div className={fc("msg")}><label htmlFor="c-msg">When are you thinking of coming, and how many?</label><textarea id="c-msg" placeholder="Rough dates, guest count, day visit or overnight." value={msg} onChange={(e) => setMsg(e.target.value)}></textarea><div className="err">Tell us a little about your visit.</div></div>
                <button className="btn btn-primary btn-block btn-lg" id="contactSubmit" disabled={busy} onClick={doContact}>Send enquiry</button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </section>
  );
}


