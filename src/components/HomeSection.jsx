import React, { useState } from 'react';
import { ArrowRight, Sparkles, Trees, UtensilsCrossed } from 'lucide-react';
import { RESTAURANT_INFO } from '../data/restaurantData';

export default function HomeSection({ onNavigate, onQuickAddBiryani }) {
  const [selectedBatch, setSelectedBatch] = useState(0);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const handleQuickAdd = () => {
    onQuickAddBiryani();
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  };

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
          <div className="section-eyebrow">
            <Sparkles size={14} />
            <span>{RESTAURANT_INFO.celebrationTag}</span>
          </div>

          <h1 className="hero-title">
            Authentic Village <span>Courtyard Dining</span> &amp; Copper-Handi Dum
          </h1>

          <p className="hero-copy">
            Welcome to <strong>Hotel Food Lover</strong> on Palkunda Road, near TDP Office.
            Experience slow-cooked copper-handi Dum Biryani, wood-fired tandoor, and warm South
            Indian village hospitality beneath marigold garlands and neem-tree lanterns.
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

          <div className="batch-bar">
            <div className="batch-live">
              <span className="pulse-dot" />
              <div>
                <strong>Fresh Copper Handi Seal Opens</strong>
                <div style={{ color: 'var(--muted)', fontSize: '0.82rem' }}>
                  {RESTAURANT_INFO.batches[selectedBatch].label} • Ready at{' '}
                  {RESTAURANT_INFO.batches[selectedBatch].time}
                </div>
              </div>
            </div>
            <div className="batch-times">
              {RESTAURANT_INFO.batches.map((batch, idx) => (
                <button
                  key={batch.label}
                  type="button"
                  className={`batch-chip ${selectedBatch === idx ? 'active' : ''}`}
                  onClick={() => setSelectedBatch(idx)}
                >
                  {batch.time}
                </button>
              ))}
            </div>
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
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.22rem',
                  color: 'var(--gold)',
                }}
              >
                DUM BIRYANI — ₹149
              </strong>
              <span style={{ fontSize: '0.84rem', color: 'var(--muted)' }}>
                Hammered Copper Handi • Mint, Fried Onions &amp; Egg
              </span>
            </div>
            <button type="button" className="btn-primary-earth" onClick={handleQuickAdd}>
              {addedFeedback ? 'Added!' : '+ Add ₹149'}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
