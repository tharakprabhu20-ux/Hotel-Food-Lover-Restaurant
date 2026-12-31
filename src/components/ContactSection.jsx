import React, { useState } from 'react';
import { Check, Clock, Copy, MapPin, MessageCircle, Phone } from 'lucide-react';
import { RESTAURANT_INFO } from '../data/restaurantData';

export default function ContactSection() {
  const [copied, setCopied] = useState(false);

  const handleCopyAddress = () => {
    navigator.clipboard?.writeText(`${RESTAURANT_INFO.name}, ${RESTAURANT_INFO.address}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section id="contact" className="section-block contact-section">
      <div className="container">
        <div className="section-header">
          <div className="section-eyebrow">
            <Phone size={14} />
            <span>Visit &amp; Contact</span>
          </div>
          <h2 className="section-title">Visit Hotel Food Lover on Palakonda Road</h2>
          <p className="section-subtitle">
            Drop by our village courtyard near TDP Office, call us directly, or reach out on
            WhatsApp.
          </p>
        </div>

        <div className="contact-card" style={{ maxWidth: '760px' }}>
          <h3
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: '1.65rem',
              margin: '0 0 12px',
              color: 'var(--gold)',
            }}
          >
            Restaurant Details
          </h3>

          <div className="contact-item">
            <MapPin size={20} color="var(--gold)" style={{ flexShrink: 0, marginTop: '3px' }} />
            <div>
              <strong style={{ display: 'block' }}>Address</strong>
              <span style={{ color: 'var(--beige)' }}>{RESTAURANT_INFO.address}</span>
            </div>
          </div>

          <div className="contact-item">
            <Phone size={20} color="var(--gold)" style={{ flexShrink: 0, marginTop: '3px' }} />
            <div>
              <strong style={{ display: 'block' }}>Phone</strong>
              <span style={{ color: 'var(--beige)' }}>{RESTAURANT_INFO.phone}</span>
            </div>
          </div>

          <div className="contact-item">
            <Clock size={20} color="var(--gold)" style={{ flexShrink: 0, marginTop: '3px' }} />
            <div>
              <strong style={{ display: 'block' }}>Opening Hours</strong>
              <span style={{ color: 'var(--beige)' }}>{RESTAURANT_INFO.hours}</span>
            </div>
          </div>

          <div className="contact-actions">
            <a
              href={`tel:${RESTAURANT_INFO.phone}`}
              className="btn-primary-earth"
              style={{ textDecoration: 'none' }}
            >
              <Phone size={16} />
              <span>Call {RESTAURANT_INFO.phone}</span>
            </a>
            <a
              href={`https://wa.me/91${RESTAURANT_INFO.phone}`}
              target="_blank"
              rel="noreferrer"
              className="btn-outline-earth"
              style={{ textDecoration: 'none' }}
            >
              <MessageCircle size={16} />
              <span>WhatsApp</span>
            </a>
            <button type="button" className="btn-outline-earth" onClick={handleCopyAddress}>
              {copied ? <Check size={16} /> : <Copy size={16} />}
              <span>{copied ? 'Address Copied!' : 'Copy Address'}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
