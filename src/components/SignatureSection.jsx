import React from 'react';
import { Flame } from 'lucide-react';

export default function SignatureSection({ onNavigate }) {
  return (
    <section id="signature" className="section-block signature-section">
      <div className="container">
        <div className="section-header">
          <div className="section-eyebrow">
            <Flame size={14} />
            <span>Signature Dishes</span>
          </div>
          <h2 className="section-title">Celebrated From Our Copper Handi &amp; Clay Oven</h2>
          <p className="section-subtitle">
            Our most requested festive favourites — prepared fresh in our village courtyard kitchen.
          </p>
        </div>

        <div className="signature-grid">
          <article className="signature-card">
            <img
              src="images/hero-biryani.jpg"
              alt="Village Copper-Handi Dum Biryani"
              loading="lazy"
            />
            <div className="signature-body">
              <h3>Village Copper-Handi Dum Biryani</h3>
              <p style={{ color: 'var(--muted)', margin: '0 0 18px' }}>
                Long-grain saffron basmati slow-steamed with spiced chicken, crisp birista onions,
                fresh mint, and a boiled egg inside a hammered copper handi.
              </p>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="dish-price" style={{ fontSize: '1.45rem' }}>
                  ₹149
                </span>
                <button
                  type="button"
                  className="btn-outline-earth"
                  onClick={() => onNavigate('menu')}
                >
                  See Full Menu
                </button>
              </div>
            </div>
          </article>

          <article className="signature-card">
            <img
              src="images/tandoori-feast.jpg"
              alt="Tandoori Chicken Full"
              loading="lazy"
            />
            <div className="signature-body">
              <h3>Tandoori Chicken (Full)</h3>
              <p style={{ color: 'var(--muted)', margin: '0 0 18px' }}>
                Whole chicken marinated 12 hours in hung curd, Kashmiri chilli, and roasted ajwain,
                char-roasted over clay-oven embers and served with mint chutney.
              </p>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="dish-price" style={{ fontSize: '1.45rem' }}>
                  ₹499
                </span>
                <button
                  type="button"
                  className="btn-outline-earth"
                  onClick={() => onNavigate('menu')}
                >
                  See Full Menu
                </button>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
