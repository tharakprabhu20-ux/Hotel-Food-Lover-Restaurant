import React, { useState } from 'react';
import { Menu, Phone, ShoppingBag, X } from 'lucide-react';
import { RESTAURANT_INFO } from '../data/restaurantData';

const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'menu', label: 'Menu' },
  { id: 'delivery', label: 'Delivery' },
  { id: 'location', label: 'Location' },
  { id: 'review', label: 'Review' },
];

export default function Navbar({ activeSection, totalItems, onJumpToDelivery }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="navbar">
      <div className="toran-strip" aria-hidden="true" />
      <div className="container navbar-inner">
        <a href="#home" className="brand" onClick={() => setMobileOpen(false)}>
          <div className="brand-emblem">FL</div>
          <div className="brand-text">
            <strong>{RESTAURANT_INFO.name}</strong>
            <span>Palkunda Rd • Village Kitchen</span>
          </div>
        </a>

        <nav className={`nav-links ${mobileOpen ? 'open' : ''}`} aria-label="Main navigation">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              data-section={item.id}
              className={`nav-link ${activeSection === item.id ? 'active' : ''}`}
              onClick={() => setMobileOpen(false)}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="nav-actions">
          <a href={`tel:${RESTAURANT_INFO.phone}`} className="phone-pill">
            <Phone size={15} />
            <span>{RESTAURANT_INFO.phone}</span>
          </a>

          <button type="button" className="cart-pill" onClick={onJumpToDelivery}>
            <ShoppingBag size={16} />
            <span>Plate</span>
            <span className="cart-count">{totalItems}</span>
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
