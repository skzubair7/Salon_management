import React from 'react';
import './Services.css';

export default function ServicesGrid({ services, loading, onBook }) {
  return (
    <section id="services" className="section services-section">
      <div className="container">
        <div className="section-head center">
          <p className="section-eyebrow">What We Offer</p>
          <h2 className="section-title">Our Signature Services</h2>
          <p className="section-sub">Every service performed with precision, premium products, and an eye for detail.</p>
        </div>
        {loading ? (
          <div className="loading-wrap"><div className="spinner"></div></div>
        ) : (
          <div className="services-grid">
            {services.map((s, i) => (
              <article className="service-card" key={s._id} style={{ animationDelay: `${i * 0.08}s` }}>
                <div className="service-img-wrap">
                  <img src={s.image} alt={s.name} loading="lazy" />
                  <span className="service-duration-tag">{s.duration} min</span>
                </div>
                <div className="service-body">
                  <h3>{s.name}</h3>
                  <p>{s.description}</p>
                  <div className="service-footer">
                    <span className="service-price">₹{s.price}</span>
                    <button className="btn btn-gold service-book-btn" onClick={() => onBook(s._id)}>
                      Book Now
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
