import React, { useState } from 'react';
import { ArrowRight, Clock, Flame, Sparkles, Trees, UtensilsCrossed } from 'lucide-react';
import { RESTAURANT_INFO } from '../data/restaurantData';

export default function HomeSection({ onQuickAddBiryani }) {
  const [selectedBatch, setSelectedBatch] = useState(0);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const handleQuickAdd = () => {
    onQuickAddBiryani();
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  };

  return (
    <section id="home" className="home-section mandala-bg">
      <div className="container">
        <div className="hero-grid">
          <div>
            <div className="section-eyebrow home-eyebrow">
              <Sparkles size={14} />
              <span>{RESTAURANT_INFO.celebrationTag}</span>
            </div>

            <h1 className="hero-title">
              Copper-Handi <span className="gold-highlight">Dum Biryani</span> &amp; Village Courtyard Feast
            </h1>

            <p className="hero-copy">
              Welcome to <strong>Hotel Food Lover Restaurant</strong> on Palkunda Road, near TDP Office.
              Slow-cooked over tamarind embers beneath marigold torans and neem-tree lanterns —
              bringing authentic village warmth and festive flavour to every plate.
            </p>

            <div className="hero-cta-row">
              <a href="#menu" className="btn-primary-gold">
                <UtensilsCrossed size={18} />
                <span>Explore Full Menu</span>
                <ArrowRight size={17} />
              </a>
              <a href="#location" className="btn-outline-gold">
                <Trees size={18} />
                <span>Visit Courtyard</span>
              </a>
            </div>

            {/* Home-specific interactive feature: Live Village Handi Batch Selector */}
            <div className="batch-card">
              <div className="batch-live">
                <span className="pulse-dot" />
                <div>
                  <div>Fresh Copper Handi Seal Opens</div>
                  <small style={{ color: 'var(--home-muted)', fontWeight: 400 }}>
                    {RESTAURANT_INFO.batches[selectedBatch].label} • Ready at{' '}
                    {RESTAURANT_INFO.batches[selectedBatch].time}
                  </small>
                </div>
              </div>
              <div className="batch-times">
                {RESTAURANT_INFO.batches.map((batch, idx) => (
                  <button
                    key={batch.label}
                    type="button"
                    className="batch-chip"
                    onClick={() => setSelectedBatch(idx)}
                    style={{
                      cursor: 'pointer',
                      background:
                        selectedBatch === idx ? 'var(--home-gold)' : 'rgba(230, 169, 60, 0.12)',
                      color: selectedBatch === idx ? '#14110e' : 'var(--home-gold)',
                      fontWeight: 700,
                    }}
                  >
                    {batch.time}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="hero-showcase">
            <img
              src="images/hero-biryani.jpg"
              alt="Steaming Copper Handi Dum Biryani at Hotel Food Lover Restaurant"
            />
            <div className="hero-price-ribbon">
              <div>
                <strong>DUM BIRYANI — ₹149</strong>
                <span>Hammered Copper Handi • Mint, Fried Onions &amp; Boiled Egg</span>
              </div>
              <button type="button" className="btn-primary-gold" onClick={handleQuickAdd}>
                {addedFeedback ? 'Added to Plate!' : '+ Add ₹149'}
              </button>
            </div>
          </div>
        </div>

        <div className="village-pillars">
          <article className="pillar-card">
            <div className="pillar-icon">
              <Flame size={22} />
            </div>
            <h3>Wood-Fired Copper Handi</h3>
            <p>
              Every biryani batch is dough-sealed in traditional hammered copper pots over slow
              tamarind charcoal for deep smoky aroma.
            </p>
          </article>

          <article className="pillar-card">
            <div className="pillar-icon">
              <Trees size={22} />
            </div>
            <h3>Marigold &amp; Neem Courtyard</h3>
            <p>
              Dine under swaying marigold garlands, brass oil lanterns, and woven courtyard
              seating right off Palkunda Road.
            </p>
          </article>

          <article className="pillar-card">
            <div className="pillar-icon">
              <Clock size={22} />
            </div>
            <h3>Hot Banana-Leaf Parcels</h3>
            <p>
              Takeaway and village doorstep delivery wrapped fresh to lock in heat, spice, and
              farm-fresh chutney flavour.
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}
