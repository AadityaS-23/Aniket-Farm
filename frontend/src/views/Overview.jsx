import React from "react";

export default function Overview({ active }) {
  return (
    <section className={"view" + (active ? " active" : "")} id="view-overview">
      <div className="page-head on-dark">
        <div className="wrap">
          <p className="eyebrow">Overview</p>
          <h1>The pool, the rooms, and the garden after dark.</h1>
          <p className="prose" style={{ color: "rgba(246,241,230,.82)", paddingBottom: "2.5rem" }}>A full look at what Aniket Farmhouse is, and what you get when you book it.</p>
        </div>
      </div>

      <section className="band">
        <div className="wrap lead-row">
          <div>
            <p className="eyebrow">Indoors</p>
            <h2 className="section-h">A big open living room, and a bar in the corner.</h2>
            <p className="prose">High ceilings, sofas, a round table, and a bar shelf stocked and ready. It's the room everyone drifts back to between a swim and dinner.</p>
            <p className="prose">Step straight out from here to the pool deck and the garden beyond.</p>
          </div>
          <figure className="ph"><img src="/images/f.jpg" alt="Open living room with sofa and bar" /><span className="ph-tag">The living room</span></figure>
        </div>
      </section>

      <section className="band dark">
        <div className="wrap">
          <p className="eyebrow">What's here</p>
          <h2 className="section-h">Everything a group needs to settle in.</h2>
          <div className="amen">
            <div className="cell"><svg viewBox="0 0 24 24" fill="none"><path d="M2 14c2-2 4-2 6 0s4 2 6 0 4-2 6 0M2 18c2-2 4-2 6 0s4 2 6 0 4-2 6 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg><h4>Private swimming pool</h4><p>A full-size pool with a paved deck and plenty of seating around it.</p></div>
            <div className="cell"><svg viewBox="0 0 24 24" fill="none"><path d="M4 11h16M6 11V7a6 6 0 0112 0v4M8 11v8M16 11v8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg><h4>Living room &amp; bar</h4><p>A large indoor space with sofas, a table and a stocked bar shelf.</p></div>
            <div className="cell"><svg viewBox="0 0 24 24" fill="none"><path d="M5 12V6a2 2 0 012-2h10a2 2 0 012 2v6M4 12h16v5a2 2 0 01-2 2H6a2 2 0 01-2-2z" stroke="currentColor" strokeWidth="1.5" /></svg><h4>AC bedrooms</h4><p>Simple, comfortable rooms with air-conditioning and large windows.</p></div>
            <div className="cell"><svg viewBox="0 0 24 24" fill="none"><path d="M12 3l2.5 5 5.5.8-4 4 1 5.4L12 20l-5 2.2 1-5.4-4-4 5.5-.8z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" /></svg><h4>String-lit garden</h4><p>Fairy lights, a neon sign and long tables under the trees after dark.</p></div>
            <div className="cell"><svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.5" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg><h4>Music &amp; bonfire</h4><p>Bring the speaker out, light a fire, and let the evening run late.</p></div>
            <div className="cell"><svg viewBox="0 0 24 24" fill="none"><path d="M4 21v-2a4 4 0 014-4h8a4 4 0 014 4v2M12 11a4 4 0 100-8 4 4 0 000 8z" stroke="currentColor" strokeWidth="1.5" /></svg><h4>Groups &amp; pets welcome</h4><p>Room to park, to gather, and to bring the whole family or crew — the resident beagle included.</p></div>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <p className="eyebrow">A look around</p>
          <h2 className="section-h">A few shots from the farm.</h2>
          <div className="gallery">
            <figure className="tall"><img src="/images/b.jpg" alt="The pool by day" /><span className="ph-tag">The pool</span></figure>
            <figure className="wide"><img src="/images/c.jpg" alt="String lights and tables at night" /><span className="ph-tag">Evenings, lit up</span></figure>
            <figure><img src="/images/e.jpg" alt="A bedroom" /><span className="ph-tag">The rooms</span></figure>
            <figure><img src="/images/i.jpg" alt="Garden by day" /><span className="ph-tag">Under the trees</span></figure>
            <figure className="wide"><img src="/images/d.jpg" alt="Exterior at night" /><span className="ph-tag">After dark</span></figure>
            <figure><img src="/images/f.jpg" alt="Living room indoors" /><span className="ph-tag">Indoors</span></figure>
          </div>
        </div>
      </section>
    </section>
  );
}
