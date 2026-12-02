import React, { useEffect, useState } from "react";
import { DayPicker } from "react-day-picker";
import "react-day-picker/style.css";
import { useStore } from "../store.jsx";
import { LIVE, api, money } from "../lib.js";

function pad(n) { return String(n).padStart(2, "0"); }
function toYMD(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
function parseYMD(s) {
  if (!s) return null;
  var p = String(s).slice(0, 10).split("-");
  if (p.length !== 3) return null;
  var d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
  return isNaN(d) ? null : d;
}

export default function Book({ active }) {
  const { user, pkg, setPkg, addBooking } = useStore();
  const [single, setSingle] = useState();   // Date | undefined (Day Out)
  const [range, setRange] = useState();      // {from, to} | undefined (Overnight)
  const [guests, setGuests] = useState("8");
  const [notes, setNotes] = useState("");
  const [inv, setInv] = useState({});
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState({ type: "", msg: "" });
  const [bookedRanges, setBookedRanges] = useState([]); // [{from,to}]

  // Clear a previous person's dates/guests/notes whenever the signed-in user changes
  // (login or logout), so nothing carries over between people on the same browser.
  useEffect(() => {
    setSingle(undefined);
    setRange(undefined);
    setGuests("8");
    setNotes("");
    setInv({});
    setNotice({ type: "", msg: "" });
  }, [user]);

  function pkgRate() { return parseInt(pkg.split("|")[1], 10); }
  function pkgName() { return pkg.split("|")[0]; }
  const dayout = pkgName() === "Day Out";

  // load confirmed-booking date ranges so the calendar can block them
  useEffect(() => {
    if (!active || !LIVE) return;
    api("booked", {})
      .then(function (r) {
        if (r && r.ok && r.ranges) {
          var m = r.ranges.map(function (x) {
            var from = parseYMD(x.checkin);
            var to = parseYMD(x.checkout) || from; // Day Out bookings block a single day
            return from ? { from: from, to: to } : null;
          }).filter(Boolean);
          setBookedRanges(m);
        }
      })
      .catch(function () { /* leave calendar open if it can't load */ });
  }, [active]);

  var today = new Date();
  today.setHours(0, 0, 0, 0);
  var disabled = [{ before: today }].concat(bookedRanges);

  // derived check-in / check-out strings
  var checkin = dayout ? (single ? toYMD(single) : "") : (range && range.from ? toYMD(range.from) : "");
  var checkout = dayout ? "" : (range && range.to ? toYMD(range.to) : "");
  function nights() {
    if (dayout || !range || !range.from || !range.to) return 0;
    var d = (range.to - range.from) / (1000 * 60 * 60 * 24);
    return d > 0 ? d : 0;
  }

  // --- summary ---
  var sumGuest = user ? user.name : "—";
  var sumPkg = pkgName();
  var sumRowLabel, sumNights, sumRate, sumTotal;
  if (dayout) {
    sumRowLabel = "Date";
    sumNights = single ? single.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—";
    sumRate = money(pkgRate()) + " / day";
    sumTotal = money(pkgRate());
  } else {
    var n = nights();
    sumRowLabel = "Nights";
    sumNights = n ? n + " night" + (n > 1 ? "s" : "") : "—";
    sumRate = money(pkgRate()) + " / night";
    sumTotal = n ? money(pkgRate() * n) : "—";
  }

  function doBook() {
    var vDate = dayout ? !!single : (!!range && !!range.from && !!range.to && nights() > 0);
    var g = parseInt(guests, 10);
    var vG = g >= 1 && g <= 30;
    setInv({ date: !vDate, guests: !vG });
    if (!(vDate && vG)) {
      setNotice({ type: "", msg: "" });
      return;
    }

    var nn = dayout ? 1 : nights();
    var total = dayout ? pkgRate() : pkgRate() * nn;
    var payload = {
      name: user ? user.name : "",
      email: user ? user.email : "",
      phone: user ? user.phone || "" : "",
      package: pkgName(),
      checkin: checkin,
      checkout: dayout ? "" : checkout,
      guests: g,
      nights: dayout ? "" : nn,
      total: total,
      notes: notes.trim(),
    };
    addBooking({
      name: payload.name || "Guest",
      package: payload.package,
      dates: dayout
        ? single.toLocaleDateString("en-IN", { day: "numeric", month: "short" })
        : range.from.toLocaleDateString("en-IN", { day: "numeric", month: "short" }) + "–" + range.to.toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
      guests: g,
    });

    var okMsg = dayout
      ? "Request received for a day out on " + single.toLocaleDateString("en-IN", { day: "numeric", month: "short" }) + " — estimated " + money(total) + "."
      : "Request received for " + nn + " night" + (nn > 1 ? "s" : "") + " — estimated " + money(total) + ".";

    if (!LIVE) {
      setNotice({ type: "ok", msg: okMsg + " (Demo — nothing is really sent.)" });
      window.scrollTo(0, 0);
      return;
    }
    setBusy(true);
    setNotice({ type: "info", msg: "Sending your request…" });
    api("book", payload)
      .then(function (r) {
        setBusy(false);
        if (r && r.ok) {
          setNotice({ type: "ok", msg: okMsg + " Reference: " + (r.bookingId || "—") + ". We'll confirm by phone or WhatsApp." });
        } else {
          setNotice({ type: "bad", msg: (r && r.error) || "Couldn't save your booking. Please call or WhatsApp us." });
        }
        window.scrollTo(0, 0);
      })
      .catch(function () {
        setBusy(false);
        setNotice({ type: "bad", msg: "Couldn't reach the server. Please call or WhatsApp us." });
        window.scrollTo(0, 0);
      });
  }

  const fc = (k) => "field" + (inv[k] ? " invalid" : "");

  return (
    <section className={"view" + (active ? " active" : "")} id="view-book">
      <div className="page-head on-dark">
        <div className="wrap"><p className="eyebrow">Book a stay</p><h1>Hold your dates at Aniket Farmhouse.</h1></div>
      </div>
      <section className="band">
        <div className="wrap">
          <div className={"notice " + notice.type} id="bookNotice">{notice.msg}</div>
          <div className="book-grid">
            <div className="book-form">
              <div className="field" style={{ marginBottom: "1.15rem" }}><label htmlFor="b-pkg">Package</label>
                <select id="b-pkg" value={pkg} onChange={(e) => setPkg(e.target.value)}>
                  <option value="Day Out|6000">Day Out — ₹6,000 / day (single day)</option>
                  <option value="Overnight Stay|12000">Overnight Stay — ₹12,000 / night</option>
                </select>
              </div>
              <div className={fc("date")} id="dateField">
                <label>{dayout ? "Date" : "Check in — Check out"}</label>
                <div className="cal-wrap">
                  {dayout ? (
                    <DayPicker mode="single" selected={single} onSelect={setSingle} disabled={disabled} />
                  ) : (
                    <DayPicker mode="range" selected={range} onSelect={setRange} disabled={disabled} excludeDisabled />
                  )}
                </div>
                <p className="cal-hint">
                  {dayout
                    ? (single ? "Selected: " + single.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "Pick a date. Greyed-out days are already booked.")
                    : (range && range.from && range.to
                        ? "Selected: " + range.from.toLocaleDateString("en-IN", { day: "numeric", month: "short" }) + " → " + range.to.toLocaleDateString("en-IN", { day: "numeric", month: "short" })
                        : "Pick check-in then check-out. Greyed-out days are already booked.")}
                </p>
                <div className="err">Pick your {dayout ? "date" : "check-in and check-out dates"}.</div>
              </div>
              <div className={fc("guests")}><label htmlFor="b-guests">Guests</label><input id="b-guests" type="number" min="1" max="30" value={guests} onChange={(e) => setGuests(e.target.value)} /><div className="err">Up to 30 guests.</div></div>
              <div className="field"><label htmlFor="b-notes">Anything we should prepare for?</label><textarea id="b-notes" placeholder="A birthday, a function, early arrival, food — tell us here." value={notes} onChange={(e) => setNotes(e.target.value)}></textarea></div>
              <button className="btn btn-primary btn-block btn-lg" id="bookSubmit" disabled={busy} onClick={doBook}>Request booking</button>
            </div>
            <div className="summary">
              <h3>Your booking</h3>
              <div className="srow"><span>Guest</span><strong id="sum-guest">{sumGuest}</strong></div>
              <div className="srow"><span>Package</span><strong id="sum-pkg">{sumPkg}</strong></div>
              <div className="srow"><span id="sum-row-label">{sumRowLabel}</span><strong id="sum-nights">{sumNights}</strong></div>
              <div className="srow"><span>Rate</span><strong id="sum-rate">{sumRate}</strong></div>
              <div className="total"><span style={{ fontFamily: "var(--f-body)", fontSize: ".95rem", color: "rgba(246,241,230,.82)" }}>Estimated total</span><span id="sum-total">{sumTotal}</span></div>
              <p style={{ fontSize: ".82rem", color: "rgba(246,241,230,.62)", margin: "1.2rem 0 0" }}>Estimate only. A deposit and confirmation follow after we receive your request.</p>
            </div>
          </div>
        </div>
      </section>
    </section>
  );
}


