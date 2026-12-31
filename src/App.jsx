import React, { useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import HomeSection from './components/HomeSection';
import MenuSection from './components/MenuSection';
import DeliverySection from './components/DeliverySection';
import LocationSection from './components/LocationSection';
import ReviewSection from './components/ReviewSection';
import { RESTAURANT_INFO } from './data/restaurantData';

export default function App() {
  const [cart, setCart] = useState({});
  const [activeSection, setActiveSection] = useState('home');

  useEffect(() => {
    const sectionIds = ['home', 'menu', 'delivery', 'location', 'review'];
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-35% 0px -50% 0px', threshold: 0.05 }
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const handleAdd = (id) => {
    setCart((prev) => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
  };

  const handleDecrement = (id) => {
    setCart((prev) => {
      const nextQty = (prev[id] || 0) - 1;
      if (nextQty <= 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: nextQty };
    });
  };

  const handleRemove = (id) => {
    setCart((prev) => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
  };

  const handleClearCart = () => setCart({});

  const totalItems = Object.values(cart).reduce((sum, qty) => sum + qty, 0);

  const jumpToDelivery = () => {
    const el = document.getElementById('delivery');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="app-shell">
      <Navbar
        activeSection={activeSection}
        totalItems={totalItems}
        onJumpToDelivery={jumpToDelivery}
      />

      <main>
        <HomeSection onQuickAddBiryani={() => handleAdd('dum-biryani')} />
        <MenuSection cart={cart} onAdd={handleAdd} onDecrement={handleDecrement} />
        <DeliverySection
          cart={cart}
          onAdd={handleAdd}
          onDecrement={handleDecrement}
          onRemove={handleRemove}
          onClearCart={handleClearCart}
        />
        <LocationSection />
        <ReviewSection />
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div>
            <strong style={{ color: 'var(--home-gold)', fontFamily: 'var(--font-display)' }}>
              {RESTAURANT_INFO.name} RESTAURANT
            </strong>
            <div>{RESTAURANT_INFO.address} • Tel: {RESTAURANT_INFO.phone}</div>
          </div>
          <div>
            <span style={{ color: '#e6a93c' }}>Special Menu, Special Taste</span> • Open Daily{' '}
            {RESTAURANT_INFO.hours}
          </div>
        </div>
      </footer>
    </div>
  );
}
