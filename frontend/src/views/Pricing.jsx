import React from "react";
import { useStore } from "../store.jsx";

export default function Pricing({ active }) {
  const { setPkg } = useStore();
  return (
    <section className={"view" + (active ? " active" : "")} id="view-pricing">
      <div className="page-head on-dark">
        <div className="wrap">
          <p className="eyebrow">Pricing &amp; Packages</p>
          <h1>Exclusive use, always. Pick how long.</h1>
          <p className="prose" style={{ color: "rgba(246,241,230,.82)", paddingBottom: "2.5rem" }}>Every booking is the whole farmhouse — no shared spaces, no other groups. Rates below are placeholders; your real prices go in here.</p>
        </div>
      </div>

      <section className="band">
        <div className="wrap">
          <div className="tiers">
            <div className="tier">
              <div className="tier-name">Day Out</div>
              <div className="tier-sub">A single day, up to 15 guests</div>
              <div className="price">₹6,000<small> / day</small></div>
              <ul>
                <li><svg viewBox="0 0 20 20" fill="none"><path d="M4 10l4 4 8-9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>Swimming pool access</li>
                <li><svg viewBox="0 0 20 20" fill="none"><path d="M4 10l4 4 8-9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>Garden, seating &amp; shade</li>
                <li><svg viewBox="0 0 20 20" fill="none"><path d="M4 10l4 4 8-9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>Parking on site</li>
                <li><svg viewBox="0 0 20 20" fill="none"><path d="M4 10l4 4 8-9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>No overnight — one day per booking</li>
              </ul>
              <a className="btn btn-outline btn-block" href="#book" data-link="" data-pkg="Day Out" data-rate="6000" onClick={() => setPkg("Day Out|6000")}>Choose Day Out</a>
            </div>

            <div className="tier feature">
              <span className="badge">Most booked</span>
              <div className="tier-name">Overnight Stay</div>
              <div className="tier-sub">Rooms + pool + evening, up to 15 guests</div>
              <div className="price">₹12,000<small> / night</small></div>
              <ul>
                <li><svg viewBox="0 0 20 20" fill="none"><path d="M4 10l4 4 8-9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>Everything in Day Out</li>
                <li><svg viewBox="0 0 20 20" fill="none"><path d="M4 10l4 4 8-9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>AC bedrooms &amp; living room</li>
                <li><svg viewBox="0 0 20 20" fill="none"><path d="M4 10l4 4 8-9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>String-lit garden &amp; bonfire</li>
                <li><svg viewBox="0 0 20 20" fill="none"><path d="M4 10l4 4 8-9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>Music system for the evening</li>
              </ul>
              <a className="btn btn-primary btn-block" href="#book" data-link="" data-pkg="Overnight Stay" data-rate="12000" onClick={() => setPkg("Overnight Stay|12000")}>Choose Overnight</a>
            </div>
          </div>
          <p className="fineprint">Rates and guest limits above are placeholder demo figures — replace them with your real numbers. Day Out is a single-day booking; Overnight is charged per night. A deposit holds your dates; the balance is due on arrival.</p>
        </div>
      </section>
    </section>
  );
}
