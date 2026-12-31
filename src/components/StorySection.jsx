import React from 'react';
import { Trees } from 'lucide-react';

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
              <span>Our Story</span>
            </div>
            <h2 className="section-title">A Village Courtyard Kitchen Built Around the Handi</h2>
            <p className="section-subtitle">
              At <strong>Hotel Food Lover</strong> on Palakonda Road, near TDP Office, every meal
              is prepared with unhurried South Indian village cooking — dough-sealed copper handis,
              charcoal embers, and freshly ground spices.
            </p>

            <div className="story-pillars">
              <div className="story-pillar">
                <strong>Copper Handi</strong>
                <span>Slow-sealed dum rice over tamarind embers</span>
              </div>
              <div className="story-pillar">
                <strong>Courtyard Glow</strong>
                <span>Marigold torans &amp; open-air warmth</span>
              </div>
              <div className="story-pillar">
                <strong>Fresh Orders</strong>
                <span>Prepared hot for dining in or home delivery</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="village-divider" style={{ marginTop: '72px' }} />
    </section>
  );
}
