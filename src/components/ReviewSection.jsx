import React, { useEffect, useState } from 'react';
import { MessageSquareQuote, Send, Star } from 'lucide-react';

const STORAGE_KEY = 'hfl_guest_reviews_v2';

export default function ReviewSection() {
  const [reviews, setReviews] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [rating, setRating] = useState(5);
  const [reviewerName, setReviewerName] = useState('');
  const [comment, setComment] = useState('');
  const [submittedNote, setSubmittedNote] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews));
    } catch {
      // Ignore storage errors
    }
  }, [reviews]);

  const handleSubmitReview = (e) => {
    e.preventDefault();
    if (!reviewerName.trim() || !comment.trim()) return;

    const newReview = {
      id: `rev-${Date.now()}`,
      name: reviewerName.trim(),
      rating,
      date: 'Just now',
      comment: comment.trim(),
    };

    setReviews((prev) => [newReview, ...prev]);
    setReviewerName('');
    setComment('');
    setRating(5);
    setSubmittedNote(true);
    setTimeout(() => setSubmittedNote(false), 3000);
  };

  return (
    <section id="reviews" className="section-block review-section">
      <div className="container">
        <div className="section-header">
          <div className="section-eyebrow">
            <MessageSquareQuote size={14} />
            <span>Guestbook</span>
          </div>
          <h2 className="section-title">Write a Review for Hotel Food Lover</h2>
          <p className="section-subtitle">
            Visited our courtyard on Palakonda Road? Share your honest feedback below.
          </p>
        </div>

        <form
          className="review-form-card"
          style={{ maxWidth: '680px', marginBottom: reviews.length > 0 ? '28px' : '0' }}
          onSubmit={handleSubmitReview}
        >
          <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', margin: '0 0 10px' }}>
            Share Your Experience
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
            rows={4}
            required
            placeholder="Write your review about the food, hospitality, or courtyard..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />

          <button
            type="submit"
            className="btn-primary-earth"
            style={{ marginTop: '14px', width: '100%', justifyContent: 'center' }}
          >
            <Send size={16} />
            <span>Submit Review</span>
          </button>

          {submittedNote && (
            <p style={{ margin: '12px 0 0', color: 'var(--gold)', fontSize: '0.9rem' }}>
              Thank you! Your review has been added below.
            </p>
          )}
        </form>

        {reviews.length > 0 && (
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
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
