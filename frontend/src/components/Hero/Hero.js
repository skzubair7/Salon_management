import React from 'react';
import './Hero.css';

export default function Hero({ onExplore }) {
  return (
    <section className="hero">
      <div className="hero-bg" />
      <div className="hero-veil" />
      <div className="container hero-inner">
        <p className="section-eyebrow hero-eyebrow">Premium Grooming House</p>
        <h1 className="hero-title">
          The Art of <em>Refined</em><br />Grooming, Mastered
        </h1>
        <div className="gold-rule" />
        <p className="hero-sub">
          Step into a space where every cut, shave and colour is treated as a craft.
          Skilled hands, premium tools, and a calm environment built for you.
        </p>
        <div className="hero-actions">
          <button className="btn btn-gold" onClick={onExplore}>Explore Services</button>
          <a href="#services" className="btn btn-ghost">Meet Our Stylists</a>
        </div>
      </div>
    </section>
  );
}
