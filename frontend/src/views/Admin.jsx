import React, { useCallback, useEffect, useState } from "react";
import { useStore } from "../store.jsx";
import { LIVE, api, money } from "../lib.js";

function fmtDate(x) {
  if (!x) return "";
  var d = new Date(x);
  if (isNaN(d)) return String(x);
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}
function datesOf(b) {
  var ci = fmtDate(b.checkin);
  var co = b.checkout ? fmtDate(b.checkout) : "";
  return co ? ci + "–" + co : ci;
}
function pillClass(status) {
  var s = String(status || "").toLowerCase();
  if (s.indexOf("confirm") >= 0) return "confirmed";
  if (s.indexOf("deposit") >= 0 || s.indexOf("pending") >= 0) return "pending";
  return "new";
}
function isConfirmed(status) {
  return String(status || "").toLowerCase().indexOf("confirm") >= 0;
}

export default function Admin({ active }) {
  const { addedBookings, addedEnquiries } = useStore();

  const [data, setData] = useState({ bookings: [], enquiries: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [confirmingId, setConfirmingId] = useState("");

  const load = useCallback(() => {
    setLoading(true);
    setError("");
    return api("list", {})
      .then(function (r) {
        setLoading(false);
        if (r && r.ok) {
          setData({ bookings: r.bookings || [], enquiries: r.enquiries || [] });
        } else {
          setError((r && r.error) || "Couldn't load dashboard data.");
        }
      })
      .catch(function () {
        setLoading(false);
        setError("Couldn't reach the server to load dashboard data.");
      });
  }, []);

  useEffect(() => {
    if (active && LIVE) load();
  }, [active, load]);

  function confirmBooking(bookingId) {
    if (!bookingId) return;
    setConfirmingId(bookingId);
    api("confirm", { bookingId: bookingId })
      .then(function (r) {
        setConfirmingId("");
        if (r && r.ok) {
          load(); // refresh so the status + blocked dates update
        } else {
          setError((r && r.error) || "Couldn't confirm that booking.");
        }
      })
      .catch(function () {
        setConfirmingId("");
        setError("Couldn't reach the server to confirm the booking.");
      });
  }

  var bookings = data.bookings;
  var enquiries = data.enquiries;
  var revenue = bookings.reduce(function (sum, b) {
    var n = parseInt(String(b.total).replace(/[^\d]/g, ""), 10);
    return sum + (isNaN(n) ? 0 : n);
  }, 0);
  var today = new Date();
  today.setHours(0, 0, 0, 0);
  var arrivals = bookings.filter(function (b) {
    var d = new Date(b.checkin);
    return !isNaN(d) && d >= today;
  }).length;

  if (LIVE) {
    return (
      <section className={"view" + (active ? " active" : "")} id="view-admin">
        <div className="page-head on-dark">
          <div className="wrap"><p className="eyebrow">Admin</p><h1>Aniket Farmhouse control desk.</h1></div>
        </div>
        <section className="band">
          <div className="wrap">
            <div className="admin-head"><div><p className="prose" style={{ margin: 0 }}>Every booking, guest, and enquiry in one place. <span style={{ color: "var(--honey-deep)", fontWeight: 600 }}>{loading ? "Loading live data…" : error ? error : "Live data from the connected Google Sheet."}</span></p></div></div>
            <div className="stats">
              <div className="stat"><div className="n">{bookings.length}</div><div className="l">Bookings</div></div>
              <div className="stat"><div className="n">{arrivals}</div><div className="l">Upcoming arrivals</div></div>
              <div className="stat"><div className="n">{enquiries.length}</div><div className="l">Enquiries</div></div>
              <div className="stat"><div className="n" style={{ fontSize: "1.9rem" }}>{money(revenue)}</div><div className="l">Estimated total booked</div></div>
            </div>
            <div className="panel" style={{ marginBottom: "2rem" }}>
              <div className="panel-head"><h3>Bookings</h3><span style={{ fontSize: ".85rem", color: "var(--bark-soft)" }}>Newest first</span></div>
              <table>
                <thead><tr><th>Guest</th><th>Package</th><th>Dates</th><th>Guests</th><th>Status</th></tr></thead>
                <tbody id="bookingsBody">
                  {bookings.length === 0 ? (
                    <tr><td colSpan={5} style={{ color: "var(--bark-soft)" }}>{loading ? "Loading…" : "No bookings yet."}</td></tr>
                  ) : bookings.map((b, i) => (
                    <tr key={b.bookingId || i}>
                      <td>{b.name || "Guest"}</td>
                      <td>{b.package}</td>
                      <td>{datesOf(b)}</td>
                      <td>{b.guests}</td>
                      <td>
                        <span className={"pill " + pillClass(b.status)}>{b.status || "New request"}</span>
                        {!isConfirmed(b.status) && (
                          <button
                            className="btn btn-primary"
                            style={{ marginLeft: ".6rem", padding: ".35rem .8rem", fontSize: ".82rem" }}
                            disabled={confirmingId === b.bookingId}
                            onClick={() => confirmBooking(b.bookingId)}
                          >
                            {confirmingId === b.bookingId ? "Confirming…" : "Confirm"}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="panel">
              <div className="panel-head"><h3>Recent enquiries</h3></div>
              <table>
                <thead><tr><th>Name</th><th>Contact</th><th>Note</th></tr></thead>
                <tbody id="enquiryBody">
                  {enquiries.length === 0 ? (
                    <tr><td colSpan={3} style={{ color: "var(--bark-soft)" }}>{loading ? "Loading…" : "No enquiries yet."}</td></tr>
                  ) : enquiries.map((e, i) => (
                    <tr key={i}><td>{e.name}</td><td>{e.email || e.phone}</td><td>{String(e.message).slice(0, 60)}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </section>
    );
  }

  // --- demo mode (no backend): original seed rows + session-added rows ---
  return (
    <section className={"view" + (active ? " active" : "")} id="view-admin">
      <div className="page-head on-dark">
        <div className="wrap"><p className="eyebrow">Admin</p><h1>Aniket Farmhouse control desk.</h1></div>
      </div>
      <section className="band">
        <div className="wrap">
          <div className="admin-head"><div><p className="prose" style={{ margin: 0 }}>Every booking, guest, and enquiry in one place. <span style={{ color: "var(--honey-deep)", fontWeight: 600 }}>Demo data — your live data will come from the connected Google Sheet.</span></p></div></div>
          <div className="stats">
            <div className="stat"><div className="n" id="st-bookings">5</div><div className="l">Bookings this month</div><div className="d">+2 vs last</div></div>
            <div className="stat"><div className="n">64%</div><div className="l">Occupancy</div><div className="d">19 of 30 nights</div></div>
            <div className="stat"><div className="n" id="st-arrivals">3</div><div className="l">Upcoming arrivals</div><div className="d">next 14 days</div></div>
            <div className="stat"><div className="n">₹1.6L</div><div className="l">Revenue booked</div><div className="d">deposits received</div></div>
          </div>
          <div className="panel" style={{ marginBottom: "2rem" }}>
            <div className="panel-head"><h3>Bookings</h3><span style={{ fontSize: ".85rem", color: "var(--bark-soft)" }}>Newest first</span></div>
            <table>
              <thead><tr><th>Guest</th><th>Package</th><th>Dates</th><th>Guests</th><th>Status</th></tr></thead>
              <tbody id="bookingsBody">
                {addedBookings.map((b, i) => (
                  <tr key={"ab" + i}><td>{b.name}</td><td>{b.package}</td><td>{b.dates}</td><td>{b.guests}</td><td><span className="pill new">New request</span></td></tr>
                ))}
                <tr><td>Aarav Mehta</td><td>Overnight Stay</td><td>12–13 Dec</td><td>10</td><td><span className="pill confirmed">Confirmed</span></td></tr>
                <tr><td>Deshmukh family</td><td>Overnight Stay</td><td>24–25 Dec</td><td>14</td><td><span className="pill confirmed">Confirmed</span></td></tr>
                <tr><td>Rohan Kapoor</td><td>Day Out</td><td>7 Dec</td><td>12</td><td><span className="pill pending">Deposit due</span></td></tr>
                <tr><td>Imran Shaikh</td><td>Overnight Stay</td><td>2–3 Jan</td><td>8</td><td><span className="pill pending">Deposit due</span></td></tr>
              </tbody>
            </table>
          </div>
          <div className="panel">
            <div className="panel-head"><h3>Recent enquiries</h3></div>
            <table>
              <thead><tr><th>Name</th><th>Contact</th><th>Note</th></tr></thead>
              <tbody id="enquiryBody">
                {addedEnquiries.map((e, i) => (
                  <tr key={"ae" + i}><td>{e.name}</td><td>{e.email}</td><td>{String(e.message).slice(0, 60)}</td></tr>
                ))}
                <tr><td>Priya Nair</td><td>priya@email.com</td><td>Birthday day-out, late Jan, ~12 guests</td></tr>
                <tr><td>Sahil &amp; friends</td><td>+91 98••• •••21</td><td>Overnight for a weekend in March</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </section>
  );
}
