import React, { useEffect, useMemo, useState } from 'react';
import { MessageSquareQuote, Send, Star, ThumbsUp } from 'lucide-react';
import { INITIAL_REVIEWS } from '../data/restaurantData';

const STORAGE_KEY = 'hfl_common_reviews_v1';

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
  const [rating, setRating] = useState(5);
  const [reviewerName, setReviewerName] = useState('');
  const [comment, setComment] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews));
    } catch {
      // Ignore storage errors
    }
  }, [reviews]);

  const avgRating = useMemo(() => {
    if (reviews.length === 0) return '4.8';
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
    return (sum / reviews.length).toFixed(1);
  }, [reviews]);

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
      date: 'Just now',
      helpful: 1,
      comment: comment.trim(),
    };

    setReviews((prev) => [newReview, ...prev]);
    setReviewerName('');
    setComment('');
    setRating(5);
  };

  return (
    <section id="reviews" className="section-block review-section">
      <div className="container">
        <div className="section-header">
          <div className="section-eyebrow">
            <MessageSquareQuote size={14} />
            <span>Guestbook &amp; Reviews</span>
          </div>
          <h2 className="section-title">What Our Guests Say About Hotel Food Lover</h2>
          <p className="section-subtitle">
            Share your overall experience of our food, village courtyard atmosphere, and
            hospitality.
          </p>
        </div>

        <div className="review-top-grid">
          <div className="rating-summary-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div className="big-rating">{avgRating}★</div>
              <div>
                <strong style={{ display: 'block', fontSize: '1.1rem' }}>
                  Guest Satisfaction
                </strong>
                <span style={{ color: 'var(--muted)', fontSize: '0.88rem' }}>
                  Based on {reviews.length} guestbook entries
                </span>
              </div>
            </div>

            <div className="rating-bars">
              {[
                { label: 'Food & Taste', pct: '96%' },
                { label: 'Village Vibe', pct: '95%' },
                { label: 'Hospitality', pct: '94%' },
                { label: 'Value', pct: '97%' },
              ].map((row) => (
                <div key={row.label} className="rating-bar-row">
                  <span>{row.label}</span>
                  <div className="bar-track">
                    <div className="bar-fill" style={{ width: row.pct }} />
                  </div>
                  <strong style={{ color: 'var(--gold)' }}>{row.pct}</strong>
                </div>
              ))}
            </div>
          </div>

          <form className="review-form-card" onSubmit={handleSubmitReview}>
            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', margin: '0 0 10px' }}>
              Leave a Restaurant Review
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

            <div style={{ marginBottom: '12px' }}>
              <input
                className="dark-input"
                type="text"
                required
                placeholder="Your Name"
                value={reviewerName}
                onChange={(e) => setReviewerName(e.target.value)}
              />
            </div>

            <textarea
              className="dark-textarea"
              rows={3}
              required
              placeholder="Share your experience at Hotel Food Lover..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />

            <button
              type="submit"
              className="btn-primary-earth"
              style={{ marginTop: '12px', width: '100%', justifyContent: 'center' }}
            >
              <Send size={16} />
              <span>Post Review</span>
            </button>
          </form>
        </div>

        <div className="reviews-grid">
          {reviews.map((rev) => (
            <article key={rev.id} className="review-card">
              <div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '6px',
                  }}
                >
                  <strong>{rev.name}</strong>
                  <span style={{ color: 'var(--gold)', fontWeight: 700 }}>
                    {'★'.repeat(rev.rating)}
                  </span>
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--muted)', marginBottom: '10px' }}>
                  {rev.date}
                </div>
                <p style={{ margin: 0, color: 'var(--beige)', fontSize: '0.92rem' }}>
                  “{rev.comment}”
                </p>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  paddingTop: '10px',
                  borderTop: '1px solid var(--border)',
                }}
              >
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
