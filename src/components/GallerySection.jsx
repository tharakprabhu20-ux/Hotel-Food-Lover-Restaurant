import React from 'react';
import { Camera } from 'lucide-react';

const GALLERY_ITEMS = [
  {
    src: 'images/village-courtyard.jpg',
    title: 'Evening Courtyard & Marigold Torans',
    subtitle: 'Illustrative village courtyard dining ambience with brass lanterns & wood-fired pots',
    span: 'span-7',
  },
  {
    src: 'images/hero-biryani.jpg',
    title: 'Hammered Copper-Handi Dum',
    subtitle: 'Steaming saffron basmati sealed over glowing charcoal embers',
    span: 'span-5',
  },
  {
    src: 'images/starters-platter.jpg',
    title: 'Village Starters Spread',
    subtitle: 'Crispy Chicken Lollipop, Spicy Chicken Wings & Saucy Chilli Chicken',
    span: 'span-6',
  },
  {
    src: 'images/tandoori-feast.jpg',
    title: 'Charcoal Tandoori Roast',
    subtitle: 'Served on dark stone & copper with lime and house mint chutney',
    span: 'span-6',
  },
];

export default function GallerySection() {
  return (
    <section id="gallery" className="section-block gallery-section">
      <div className="container">
        <div className="section-header">
          <div className="section-eyebrow">
            <Camera size={14} />
            <span>Village Ambience &amp; Gallery</span>
          </div>
          <h2 className="section-title">Warm Lanterns, Wood Fire &amp; Festive Plates</h2>
          <p className="section-subtitle">
            An editorial look at our village-inspired dining atmosphere and traditional kitchen
            craft (illustrative food and courtyard photography).
          </p>
        </div>

        <div className="gallery-grid">
          {GALLERY_ITEMS.map((item) => (
            <figure key={item.title} className={`gallery-item ${item.span}`} style={{ margin: 0 }}>
              <img src={item.src} alt={item.title} loading="lazy" />
              <figcaption className="gallery-caption">
                <strong>{item.title}</strong>
                <span>{item.subtitle}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
