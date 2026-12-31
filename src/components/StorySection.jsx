import React from 'react';
import { Flame, Trees } from 'lucide-react';

export default function StorySection() {
  return (
    <section id="story" className="section-block story-section">
      <div className="container">
        <div className="story-grid">
          <div className="story-photo-frame">
            <img
              src="images/village-courtyard.jpg"
              alt="Traditional village courtyard seating with marigold garlands and lanterns"
              loading="lazy"
            />
          </div>

          <div>
            <div className="section-eyebrow">
              <Trees size={14} />
              <span>Our Story &amp; Village Heritage</span>
            </div>
            <h2 className="section-title">A Village Courtyard Kitchen Built Around the Handi</h2>
            <p className="section-subtitle" style={{ marginBottom: '14px' }}>
              At <strong>Hotel Food Lover</strong> on Palakonda Road, near TDP Office, every meal is
              shaped by unhurried South Indian village cooking — dough-sealed hammered copper
              handis, glowing charcoal embers, and freshly ground spices.
            </p>
            <p className="section-subtitle">
              Whether you gather with family under our courtyard lanterns or order a warm
              banana-leaf parcel home, our kitchen honours honest ingredients, generous portions,
              and warm neighbourhood hospitality.
            </p>

            <div className="story-pillars">
              <div className="story-pillar">
                <strong>Copper Handi</strong>
                <span>Slow-sealed dum rice cooked over tamarind embers</span>
              </div>
              <div className="story-pillar">
                <strong>Courtyard Glow</strong>
                <span>Marigold torans, brass lamps &amp; open-air warmth</span>
              </div>
              <div className="story-pillar">
                <strong>Fresh Parcels</strong>
                <span>Packed hot for dining in or village doorstep delivery</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="village-divider" style={{ marginTop: '72px' }} />
    </section>
  );
}
