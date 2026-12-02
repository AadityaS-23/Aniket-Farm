import React from "react";

export default function Home({ active }) {
  return (
    <section className={"view" + (active ? " active" : "")} id="view-home">
      <div className="hero">
        <img className="hero-photo" src="/images/b.jpg" alt="Aniket Farmhouse pool and garden by day" />
        <div className="hero-veil"></div>
        <div className="hero-inner">
          <div className="wrap">
            <h1>A pool, old trees, and the whole place <em>yours</em>.</h1>
            <p className="lede">Aniket Farmhouse is a green plot you take over for a day or a night — swim in the afternoon, gather under string-lit trees after dark, and bring your whole group along.</p>
            <div className="hero-cta">
              <a className="btn btn-primary btn-lg" href="#book" data-link="">Book the farmhouse</a>
              <a className="btn btn-ghost btn-lg" href="#overview" data-link="">See the place</a>
            </div>
            <div className="hero-meta">
              <div><span>Pool</span><small>a proper swimming pool</small></div>
              <div><span>Garden</span><small>mango trees &amp; string lights</small></div>
              <div><span>Groups</span><small>take the whole place</small></div>
            </div>
          </div>
        </div>
      </div>

      <section className="band">
        <div className="wrap lead-row">
          <div>
            <p className="eyebrow">The idea</p>
            <h2 className="section-h">A green farm you take over, for a day or a night.</h2>
            <p className="prose">A swimming pool sits in the middle, mango and palm trees all around, and there's room for the whole group to spread out. Come for a swim in the afternoon; stay for a string-lit dinner under the trees.</p>
            <p className="prose">The comforts are simple and real — air-conditioned rooms, a big living space with a bar, a sound system for the evening, and a caretaker who keeps it all running.</p>
          </div>
          <figure className="ph"><img src="/images/i.jpg" alt="Garden with mango trees and paved deck by day" /><span className="ph-tag">Under the mango trees</span></figure>
        </div>
      </section>

      <section className="band dark">
        <div className="wrap">
          <p className="eyebrow">The feel</p>
          <h2 className="section-h">Green, warm, and easy — right through the night.</h2>
          <div className="amen">
            <div className="cell"><svg viewBox="0 0 24 24" fill="none"><path d="M3 20l5-9 4 5 3-6 6 10z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" /></svg><h4>Wrapped in trees</h4><p>Mango, palm and old shade trees on every side, with a dog who'll probably say hello.</p></div>
            <div className="cell"><svg viewBox="0 0 24 24" fill="none"><path d="M2 14c2-2 4-2 6 0s4 2 6 0 4-2 6 0M2 18c2-2 4-2 6 0s4 2 6 0 4-2 6 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg><h4>A pool at the centre</h4><p>Cool off through the afternoon on a wide paved deck with chairs all around.</p></div>
            <div className="cell"><svg viewBox="0 0 24 24" fill="none"><path d="M12 3l2.5 5 5.5.8-4 4 1 5.4L12 20l-5 2.2 1-5.4-4-4 5.5-.8z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" /></svg><h4>Alive after dark</h4><p>String lights, a neon sign, music and long tables when the sun goes down.</p></div>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap lead-row">
          <figure className="ph"><img src="/images/d.jpg" alt="Farmhouse exterior lit up at night" /><span className="ph-tag">Evenings at the farm</span></figure>
          <div>
            <p className="eyebrow">Staying with us</p>
            <h2 className="section-h">One farmhouse. A day, or a night.</h2>
            <p className="prose">Drop in for a day by the pool, or stay the night with the rooms and the garden. Either way the whole place is yours — when you're here, it's just your group.</p>
            <a className="btn btn-outline btn-lg mt-cta" href="#pricing" data-link="">View packages</a>
          </div>
        </div>
      </section>

      <section className="band dark">
        <div className="wrap center-narrow" style={{ textAlign: "center", marginInline: "auto" }}>
          <p className="eyebrow" style={{ justifyContent: "center" }}>Come over</p>
          <h2 className="section-h" style={{ maxWidth: "none", marginInline: "auto" }}>Tell us your dates and we'll hold the farm.</h2>
          <p className="prose" style={{ marginInline: "auto" }}>Share when you'd like to come and how many of you there are. We'll confirm availability and send directions.</p>
          <div className="hero-cta mt-cta" style={{ justifyContent: "center" }}>
            <a className="btn btn-primary btn-lg" href="#contact" data-link="">Plan your visit</a>
          </div>
        </div>
      </section>
    </section>
  );
}
