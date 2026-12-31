import React, { useState } from 'react';
import { CalendarCheck, Check, Clock, Copy, MapPin, MessageCircle, Phone } from 'lucide-react';
import { RESTAURANT_INFO } from '../data/restaurantData';

export default function ContactSection() {
  const [copied, setCopied] = useState(false);
  const [guestName, setGuestName] = useState('');
  const [guestCount, setGuestCount] = useState('4 Guests');
  const [visitTime, setVisitTime] = useState('7:30 PM (Evening Dum)');
  const [bookingConfirmed, setBookingConfirmed] = useState(false);

  const handleCopyAddress = () => {
    navigator.clipboard?.writeText(`${RESTAURANT_INFO.name}, ${RESTAURANT_INFO.address}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleReserveTable = (e) => {
    e.preventDefault();
    if (!guestName.trim()) return;
    setBookingConfirmed(true);
  };

  return (
    <section id="contact" className="section-block contact-section">
      <div className="container">
        <div className="section-header">
          <div className="section-eyebrow">
            <Phone size={14} />
            <span>Visit &amp; Contact</span>
          </div>
          <h2 className="section-title">Reach Hotel Food Lover on Palkunda Road</h2>
          <p className="section-subtitle">
            Call us directly, message on WhatsApp, or reserve a family courtyard table for your
            next meal.
          </p>
        </div>

        <div className="contact-grid">
          <div className="contact-card">
            <h3
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '1.6rem',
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
                <strong style={{ display: 'block' }}>Phone &amp; Takeaway Orders</strong>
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

          <div className="contact-card">
            <h3
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '1.6rem',
                margin: '0 0 12px',
                color: 'var(--gold)',
                display: 'flex',
                alignItems: 'center',
                gap: '9px',
              }}
            >
              <CalendarCheck size={20} />
              <span>Reserve Courtyard Seating</span>
            </h3>

            {bookingConfirmed ? (
              <div
                style={{
                  padding: '18px',
                  borderRadius: '14px',
                  background: 'rgba(104, 112, 74, 0.22)',
                  border: '1px solid var(--olive)',
                }}
              >
                <strong style={{ display: 'block', fontSize: '1.05rem', color: 'var(--gold)' }}>
                  Table Reserved for {guestName}!
                </strong>
                <p style={{ margin: '6px 0 14px', color: 'var(--beige)' }}>
                  {guestCount} • {visitTime} at {RESTAURANT_INFO.address}.
                </p>
                <button
                  type="button"
                  className="btn-outline-earth"
                  onClick={() => {
                    setBookingConfirmed(false);
                    setGuestName('');
                  }}
                >
                  Book Another Table
                </button>
              </div>
            ) : (
              <form onSubmit={handleReserveTable} style={{ display: 'grid', gap: '12px' }}>
                <input
                  className="dark-input"
                  type="text"
                  required
                  placeholder="Guest Full Name"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                />
                <div className="form-grid-2" style={{ marginBottom: 0 }}>
                  <select
                    className="dark-select"
                    value={guestCount}
                    onChange={(e) => setGuestCount(e.target.value)}
                  >
                    <option>2 Guests</option>
                    <option>4 Guests</option>
                    <option>6+ Family Table</option>
                  </select>
                  <select
                    className="dark-select"
                    value={visitTime}
                    onChange={(e) => setVisitTime(e.target.value)}
                  >
                    <option>1:00 PM (Noon Handi)</option>
                    <option>7:30 PM (Evening Dum)</option>
                    <option>9:00 PM (Night Feast)</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="btn-primary-earth"
                  style={{ justifyContent: 'center', marginTop: '6px' }}
                >
                  Confirm Courtyard Table
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
