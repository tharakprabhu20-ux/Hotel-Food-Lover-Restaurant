import React, { useCallback, useEffect, useRef, useState } from 'react';
import Navbar from './components/Navbar';
import HomeSection from './components/HomeSection';
import StorySection from './components/StorySection';
import SignatureSection from './components/SignatureSection';
import MenuSection from './components/MenuSection';
import GallerySection from './components/GallerySection';
import ReviewSection from './components/ReviewSection';
import ContactSection from './components/ContactSection';
import { RESTAURANT_INFO } from './data/restaurantData';

const TRACKED_SECTIONS = ['home', 'story', 'menu', 'gallery', 'reviews', 'contact'];

export default function App() {
  const [activeSection, setActiveSection] = useState('home');
  const manualNavLockRef = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      if (Date.now() < manualNavLockRef.current) return;
      const scrollMarker = window.scrollY + 140;
      let current = 'home';

      for (const id of TRACKED_SECTIONS) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollMarker) {
          current = id;
        }
      }
      setActiveSection(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavigate = useCallback((id) => {
    const target = document.getElementById(id);
    if (!target) return;

    setActiveSection(id);
    manualNavLockRef.current = Date.now() + 650;

    const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - 72);
    window.scrollTo({ top, behavior: 'smooth' });
  }, []);

  return (
    <div className="app-shell">
      <Navbar activeSection={activeSection} onNavigate={handleNavigate} />

      <main>
        <HomeSection onNavigate={handleNavigate} />
        <StorySection />
        <SignatureSection onNavigate={handleNavigate} />
        <MenuSection />
        <GallerySection />
        <ReviewSection />
        <ContactSection />
      </main>

      <footer className="site-footer">
        <div className="container">
          <div className="footer-grid">
            <div>
              <strong
                style={{
                  color: 'var(--gold)',
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.15rem',
                  display: 'block',
                  marginBottom: '8px',
                }}
              >
                {RESTAURANT_INFO.name}
              </strong>
              <p style={{ margin: 0, maxWidth: '38ch' }}>
                {RESTAURANT_INFO.subtitle}. Slow-cooked copper-handi Dum Biryani, wood-fired
                tandoor, and warm village courtyard dining.
              </p>
            </div>

            <div>
              <strong style={{ color: 'var(--ivory)', display: 'block', marginBottom: '10px' }}>
                Explore
              </strong>
              <div className="footer-links">
                <button type="button" onClick={() => handleNavigate('home')}>Home</button>
                <button type="button" onClick={() => handleNavigate('story')}>Our Story</button>
                <button type="button" onClick={() => handleNavigate('menu')}>Menu</button>
                <button type="button" onClick={() => handleNavigate('gallery')}>Gallery</button>
                <button type="button" onClick={() => handleNavigate('reviews')}>Reviews</button>
                <button type="button" onClick={() => handleNavigate('contact')}>Contact</button>
              </div>
            </div>

            <div>
              <strong style={{ color: 'var(--ivory)', display: 'block', marginBottom: '10px' }}>
                Visit &amp; Hours
              </strong>
              <div>{RESTAURANT_INFO.address}</div>
              <div>Phone: {RESTAURANT_INFO.phone}</div>
              <div>{RESTAURANT_INFO.hours}</div>
            </div>
          </div>

          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} Hotel Food Lover Restaurant. All rights reserved.</span>
            <span>{RESTAURANT_INFO.celebrationTag}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
