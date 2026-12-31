import React, { useEffect, useMemo, useState } from 'react';
import { MessageSquareQuote, Send, Star, ThumbsUp } from 'lucide-react';
import { INITIAL_REVIEWS, MENU_ITEMS } from '../data/restaurantData';

const REVIEW_TAGS = ['All', 'Dum Biryani', 'Starters', 'Village Vibe', 'Delivery'];
const STORAGE_KEY = 'hfl_village_reviews_v1';

export default function ReviewSection() {
  const [reviews, setReviews] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : INITIAL_REVIEWS;
    } catch {
      return INITIAL_REVIEWS;
    }
  });
  const [votedIds, setVotedIds] = useState({});
  const [activeTag, setActiveTag] = useState('All');

  const [rating, setRating] = useState(5);
  const [reviewerName, setReviewerName] = useState('');
  const [dishOrdered, setDishOrdered] = useState(MENU_ITEMS[0].name);
  const [tag, setTag] = useState('Dum Biryani');
  const [comment, setComment] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews));
    } catch {
      // Ignore storage quota errors
    }
  }, [reviews]);

  const avgRating = useMemo(() => {
    if (reviews.length === 0) return '4.8';
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
    return (sum / reviews.length).toFixed(1);
  }, [reviews]);

  const filteredReviews = useMemo(() => {
    if (activeTag === 'All') return reviews;
    return reviews.filter((r) => r.tag === activeTag);
  }, [reviews, activeTag]);

  const handleToggleHelpful = (id) => {
    const alreadyVoted = !!votedIds[id];
    setVotedIds((prev) => ({ ...prev, [id]: !alreadyVoted }));
    setReviews((prev) =>
      prev.map((rev) =>
        rev.id === id ? { ...rev, helpful: rev.helpful + (alreadyVoted ? -1 : 1) } : rev
      )
    );
  };

  const handleSubmitReview = (e) => {
    e.preventDefault();
    if (!reviewerName.trim() || !comment.trim()) return;

    const newReview = {
      id: `rev-${Date.now()}`,
      name: reviewerName.trim(),
      rating,
      dish: dishOrdered,
      tag,
      date: 'Just now',
      helpful: 1,
      comment: comment.trim(),
    };

    setReviews((prev) => [newReview, ...prev]);
    setReviewerName('');
    setComment('');
    setRating(5);
    setActiveTag('All');
  };

  return (
    <section id="review" className="section-block review-section">
      <div className="container">
        <div className="section-header">
          <div className="section-eyebrow review-eyebrow">
            <MessageSquareQuote size={14} />
            <span>Village Lantern Guestbook</span>
          </div>
          <h2 className="section-title">Stories &amp; Reviews From Our Guests</h2>
          <p className="section-subtitle">
            Read what neighbours along Palkunda Road say about our ₹149 Dum Biryani, starters, and
            courtyard hospitality — or add your own review below.
          </p>
        </div>

        <div className="review-top-grid">
          {/* Rating Breakdown */}
          <div className="rating-summary-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div className="big-rating">{avgRating}★</div>
              <div>
                <strong style={{ display: 'block', fontSize: '1.1rem' }}>
                  Beloved Village Kitchen
                </strong>
                <span style={{ color: 'var(--review-muted)', fontSize: '0.88rem' }}>
                  Based on {reviews.length} verified guestbook entries
                </span>
              </div>
            </div>

            <div className="rating-bars">
              {[
                { label: 'Dum Taste', pct: '96%' },
                { label: 'Village Vibe', pct: '94%' },
                { label: 'Portion Value', pct: '98%' },
                { label: 'Hot Delivery', pct: '91%' },
              ].map((row) => (
                <div key={row.label} className="rating-bar-row">
                  <span>{row.label}</span>
                  <div className="bar-track">
                    <div className="bar-fill" style={{ width: row.pct }} />
                  </div>
                  <strong style={{ color: 'var(--review-amber)' }}>{row.pct}</strong>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive Leave a Review Form */}
          <form className="review-form-card" onSubmit={handleSubmitReview}>
            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', margin: '0 0 10px' }}>
              Leave Your Village Guestbook Note
            </h3>

            <div className="star-picker" role="radiogroup" aria-label="Star rating">
              {[1, 2, 3, 4, 5].map((num) => (
                <button
                  key={num}
                  type="button"
                  className={`star-btn ${num <= rating ? 'active' : ''}`}
                  onClick={() => setRating(num)}
                  aria-label={`${num} stars`}
                >
                  <Star size={24} fill={num <= rating ? 'currentColor' : 'none'} />
                </button>
              ))}
            </div>

            <div className="form-grid-2">
              <input
                className="review-input"
                type="text"
                required
                placeholder="Your Name"
                value={reviewerName}
                onChange={(e) => setReviewerName(e.target.value)}
              />
              <select
                className="review-input"
                value={dishOrdered}
                onChange={(e) => setDishOrdered(e.target.value)}
              >
                {MENU_ITEMS.map((item) => (
                  <option key={item.id} value={item.name}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ marginBottom: '12px' }}>
              <select
                className="review-input"
                value={tag}
                onChange={(e) => setTag(e.target.value)}
              >
                {REVIEW_TAGS.filter((t) => t !== 'All').map((t) => (
                  <option key={t} value={t}>
                    Highlight: {t}
                  </option>
                ))}
              </select>
            </div>

            <textarea
              className="review-textarea"
              rows={3}
              required
              placeholder="Tell us about the taste, spice, or courtyard atmosphere..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />

            <button
              type="submit"
              className="btn-primary-gold"
              style={{ marginTop: '12px', width: '100%', justifyContent: 'center' }}
            >
              <Send size={16} />
              <span>Post Review to Guestbook</span>
            </button>
          </form>
        </div>

        {/* Review Filter Pills */}
        <div className="review-filter-row">
          {REVIEW_TAGS.map((t) => (
            <button
              key={t}
              type="button"
              className={`review-filter-pill ${activeTag === t ? 'active' : ''}`}
              onClick={() => setActiveTag(t)}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="reviews-grid">
          {filteredReviews.map((rev) => (
            <article key={rev.id} className="review-card">
              <div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '8px',
                  }}
                >
                  <strong>{rev.name}</strong>
                  <span style={{ color: 'var(--review-amber)', fontWeight: 700 }}>
                    {'★'.repeat(rev.rating)}
                  </span>
                </div>
                <div
                  style={{
                    fontSize: '0.8rem',
                    color: 'var(--review-clay)',
                    marginBottom: '10px',
                    fontWeight: 600,
                  }}
                >
                  {rev.dish} • {rev.date}
                </div>
                <p style={{ margin: 0, color: 'var(--review-muted)', fontSize: '0.92rem' }}>
                  “{rev.comment}”
                </p>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingTop: '10px',
                  borderTop: '1px solid rgba(255,255,255,0.08)',
                }}
              >
                <span style={{ fontSize: '0.78rem', color: 'var(--review-muted)' }}>
                  #{rev.tag}
                </span>
                <button
                  type="button"
                  className={`helpful-btn ${votedIds[rev.id] ? 'voted' : ''}`}
                  onClick={() => handleToggleHelpful(rev.id)}
                >
                  <ThumbsUp size={13} />
                  <span>Helpful ({rev.helpful})</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
