import React, { useState } from 'react';
import { CalendarCheck, Check, Clock, Copy, ExternalLink, MapPin, Navigation, Phone } from 'lucide-react';
import { LOCATION_LANDMARKS, RESTAURANT_INFO } from '../data/restaurantData';

export default function LocationSection() {
  const [selectedLandmarkId, setSelectedLandmarkId] = useState('tdp-office');
  const [copied, setCopied] = useState(false);

  const [guestName, setGuestName] = useState('');
  const [guestCount, setGuestCount] = useState('4 Guests');
  const [visitTime, setVisitTime] = useState('7:30 PM (Evening Dum)');
  const [bookingConfirmed, setBookingConfirmed] = useState(false);

  const activeLandmark =
    LOCATION_LANDMARKS.find((l) => l.id === selectedLandmarkId) || LOCATION_LANDMARKS[0];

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

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    'Hotel Food Lover Restaurant Palkunda Road TDP Office'
  )}`;

  return (
    <section id="location" className="section-block location-section">
      <div className="container">
        <div className="section-header">
          <div className="section-eyebrow location-eyebrow">
            <MapPin size={14} />
            <span>Village Courtyard &amp; Directions</span>
          </div>
          <h2 className="section-title">Find Us on Palkunda Road, Near TDP Office</h2>
          <p className="section-subtitle">
            Tap any village landmark on our interactive courtyard map for exact distance and route
            directions, or reserve a charpai &amp; family table under the neem tree.
          </p>
        </div>

        <div className="location-grid">
          {/* Interactive SVG Village Route Map */}
          <div className="village-map-card">
            <div className="svg-map-wrap">
              <svg viewBox="0 0 600 340" width="100%" height="auto" role="img" aria-label="Interactive village map of Palkunda Road">
                {/* Village fields & sandstone ground */}
                <rect width="600" height="340" fill="#eadbc2" />
                <path d="M0 245 Q180 215 360 260 T600 240 L600 340 L0 340 Z" fill="#d9cbb0" />
                {/* Canal / Lotus Pond */}
                <ellipse cx="470" cy="275" rx="70" ry="28" fill="#8bb5b0" opacity="0.7" />
                {/* Palkunda Road */}
                <path d="M0 170 Q280 140 600 165" stroke="#8a6c4f" strokeWidth="26" fill="none" />
                <path
                  d="M0 170 Q280 140 600 165"
                  stroke="#f7efe0"
                  strokeWidth="2"
                  strokeDasharray="10 10"
                  fill="none"
                />
                {/* Cross Village Lane */}
                <path d="M170 40 L155 320" stroke="#a68a6c" strokeWidth="14" fill="none" />

                <text x="235" y="138" fill="#4f3b2b" fontSize="13" fontWeight="700">
                  PALKUNDA ROAD
                </text>

                {LOCATION_LANDMARKS.map((lm) => {
                  const cx = (lm.x / 100) * 600;
                  const cy = (lm.y / 100) * 340;
                  const isSelected = lm.id === selectedLandmarkId;
                  return (
                    <g
                      key={lm.id}
                      style={{ cursor: 'pointer' }}
                      onClick={() => setSelectedLandmarkId(lm.id)}
                    >
                      {lm.isMain && (
                        <circle cx={cx} cy={cy} r="28" fill="rgba(200, 109, 59, 0.22)" />
                      )}
                      <circle
                        cx={cx}
                        cy={cy}
                        r={lm.isMain ? 14 : isSelected ? 12 : 9}
                        fill={lm.isMain ? '#c86d3b' : isSelected ? '#3b6352' : '#5e4938'}
                        stroke="#fffdf8"
                        strokeWidth="3"
                      />
                      <text
                        x={cx}
                        y={cy - 18}
                        textAnchor="middle"
                        fill="#2b1d12"
                        fontSize="12"
                        fontWeight={lm.isMain || isSelected ? '800' : '600'}
                      >
                        {lm.name}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="landmark-detail-box">
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                  <Navigation size={16} color="var(--location-accent)" />
                  <strong>{activeLandmark.name}</strong>
                </div>
                <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--location-muted)' }}>
                  {activeLandmark.direction}
                </p>
              </div>
              <div style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                <strong style={{ color: 'var(--location-neem)', display: 'block' }}>
                  {activeLandmark.distance}
                </strong>
                <small style={{ color: 'var(--location-muted)' }}>{activeLandmark.time}</small>
              </div>
            </div>
          </div>

          {/* Right Card: Courtyard Photo, Address Actions & Table Booking */}
          <div className="location-info-card">
            <img
              className="courtyard-photo"
              src="images/village-courtyard.jpg"
              alt="Hotel Food Lover village courtyard with marigold torans and neem lanterns"
            />

            <div>
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', margin: '0 0 6px' }}>
                {RESTAURANT_INFO.address}
              </h3>
              <p
                style={{
                  margin: '0 0 12px',
                  color: 'var(--location-muted)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '7px',
                  fontSize: '0.92rem',
                }}
              >
                <Clock size={16} />
                <span>Open Daily: {RESTAURANT_INFO.hours}</span>
              </p>

              <div className="address-actions">
                <button type="button" className="btn-sandstone" onClick={handleCopyAddress}>
                  {copied ? <Check size={15} /> : <Copy size={15} />}
                  <span>{copied ? 'Address Copied!' : 'Copy Address'}</span>
                </button>
                <a href={`tel:${RESTAURANT_INFO.phone}`} className="btn-sandstone">
                  <Phone size={15} />
                  <span>Call {RESTAURANT_INFO.phone}</span>
                </a>
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-sandstone primary"
                >
                  <ExternalLink size={15} />
                  <span>Open Maps</span>
                </a>
              </div>
            </div>

            <div className="reserve-box">
              <h4
                style={{
                  margin: '0 0 10px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '1rem',
                }}
              >
                <CalendarCheck size={18} color="var(--location-neem)" />
                <span>Reserve a Courtyard Family Table</span>
              </h4>

              {bookingConfirmed ? (
                <div
                  style={{
                    padding: '12px 14px',
                    borderRadius: '12px',
                    background: 'rgba(59, 99, 82, 0.14)',
                    border: '1px solid var(--location-neem)',
                  }}
                >
                  <strong>Table Reserved for {guestName}!</strong>
                  <div style={{ fontSize: '0.86rem', color: 'var(--location-muted)' }}>
                    {guestCount} • {visitTime} at Palkunda Road Courtyard.
                  </div>
                  <button
                    type="button"
                    className="btn-sandstone"
                    style={{ marginTop: '8px' }}
                    onClick={() => {
                      setBookingConfirmed(false);
                      setGuestName('');
                    }}
                  >
                    Book Another Table
                  </button>
                </div>
              ) : (
                <form onSubmit={handleReserveTable} style={{ display: 'grid', gap: '10px' }}>
                  <input
                    className="reserve-input"
                    type="text"
                    required
                    placeholder="Guest Name"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                  />
                  <div className="form-grid-2" style={{ marginBottom: 0 }}>
                    <select
                      className="reserve-input"
                      value={guestCount}
                      onChange={(e) => setGuestCount(e.target.value)}
                    >
                      <option>2 Guests</option>
                      <option>4 Guests</option>
                      <option>6+ Family Table</option>
                    </select>
                    <select
                      className="reserve-input"
                      value={visitTime}
                      onChange={(e) => setVisitTime(e.target.value)}
                    >
                      <option>1:00 PM (Noon Handi)</option>
                      <option>7:30 PM (Evening Dum)</option>
                      <option>9:00 PM (Night Feast)</option>
                    </select>
                  </div>
                  <button type="submit" className="btn-sandstone primary" style={{ justifyContent: 'center' }}>
                    Confirm Courtyard Seating
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
