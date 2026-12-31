import React, { useEffect, useState } from 'react';
import { Menu, Music, ShoppingBag, VolumeX, X } from 'lucide-react';
import { RESTAURANT_INFO } from '../data/restaurantData';

const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'story', label: 'Our Story' },
  { id: 'menu', label: 'Menu' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'delivery', label: 'Delivery' },
  { id: 'reviews', label: 'Reviews' },
  { id: 'contact', label: 'Contact' },
];

export default function Navbar({
  activeSection,
  onNavigate,
  totalItems,
  isPlayingSong,
  onToggleSong,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNavClick = (id) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <header className={`navbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="container navbar-inner">
        <button type="button" className="brand" onClick={() => handleNavClick('home')}>
          <div className="brand-emblem">FL</div>
          <div className="brand-text">
            <strong>{RESTAURANT_INFO.name}</strong>
            <span>Village Dum &amp; Courtyard</span>
          </div>
        </button>

        <nav className={`nav-links ${mobileOpen ? 'open' : ''}`} aria-label="Main navigation">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-link ${activeSection === item.id ? 'active' : ''}`}
              onClick={() => handleNavClick(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            className={`audio-btn ${isPlayingSong ? 'playing' : ''}`}
            onClick={onToggleSong}
            aria-label={isPlayingSong ? 'Pause village ambient song' : 'Play village ambient song'}
            title={isPlayingSong ? 'Pause ambient village melody' : 'Play ambient village melody'}
          >
            {isPlayingSong ? <Music size={15} /> : <VolumeX size={15} />}
            <span>{isPlayingSong ? 'Song On' : 'Song'}</span>
          </button>

          <button type="button" className="cart-pill" onClick={() => handleNavClick('delivery')}>
            <ShoppingBag size={15} />
            <span>Plate</span>
            <span className="cart-count">{totalItems}</span>
          </button>

          <button
            type="button"
            className="visit-nav-btn"
            onClick={() => handleNavClick('contact')}
          >
            Visit Us
          </button>

          <button
            type="button"
            className="mobile-menu-btn"
            aria-label="Toggle menu"
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
    </header>
  );
}
