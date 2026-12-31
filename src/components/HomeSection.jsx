import React from 'react';
import { ArrowRight, Plus, Trees, UtensilsCrossed } from 'lucide-react';

export default function HomeSection({ onNavigate, onAddBiryani }) {
  return (
    <section id="home" className="hero-section">
      <div className="hero-bg-media" aria-hidden="true">
        <img
          src="images/village-courtyard.jpg"
          alt="Hotel Food Lover South Indian village courtyard dining"
        />
        <div className="hero-bg-overlay" />
      </div>

      <div className="container hero-content fade-in-up">
        <div>
          <h1 className="hero-title">
            Authentic Village <span>Courtyard Dining</span> &amp; Copper-Handi Dum
          </h1>

          <p className="hero-copy">
            <strong>Hotel Food Lover</strong> — Palakonda Road, near TDP Office. Slow-cooked
            copper-handi Dum Biryani, smoky tandoor, and warm village hospitality.
          </p>

          <div className="hero-cta-row">
            <button
              type="button"
              className="btn-primary-earth"
              onClick={() => onNavigate('menu')}
            >
              <UtensilsCrossed size={18} />
              <span>Explore Our Menu</span>
              <ArrowRight size={17} />
            </button>
            <button
              type="button"
              className="btn-outline-earth"
              onClick={() => onNavigate('contact')}
            >
              <Trees size={18} />
              <span>Visit Our Restaurant</span>
            </button>
          </div>
        </div>

        <div className="hero-featured-card">
          <img
            src="images/hero-biryani.jpg"
            alt="Steaming Copper Handi Dum Biryani at Hotel Food Lover"
          />
          <div className="hero-featured-footer">
            <div>
              <strong
                style={{
                  display: 'block',
                  fontFamily: 'var(--font-serif)',
                  fontSize: '1.22rem',
                  color: 'var(--gold)',
                }}
              >
                DUM BIRYANI — ₹149
              </strong>
              <span style={{ fontSize: '0.84rem', color: 'var(--muted)' }}>
                Hammered Copper Handi • Mint &amp; Boiled Egg
              </span>
            </div>
            <button type="button" className="btn-primary-earth" onClick={onAddBiryani}>
              <Plus size={16} />
              <span>Add</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
