import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  CreditCard,
  Minus,
  Plus,
  RefreshCw,
  Search,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { MENU_ITEMS } from '../data/restaurantData';
import { submitOrder, trackOrder } from '../utils/apiClient';

export default function CartCheckoutDrawer({
  isOpen,
  initialTab = 'cart',
  onClose,
  cart,
  onAdd,
  onDecrement,
  onRemove,
  onClearCart,
  orderingConfig,
}) {
  const [tab, setTab] = useState(initialTab);
  const [step, setStep] = useState('cart'); // 'cart' | 'checkout' | 'confirmed'

  useEffect(() => {
    if (isOpen) {
      setTab(initialTab);
    }
  }, [isOpen, initialTab]);

  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [address, setAddress] = useState('');
  const [area, setArea] = useState('');
  const [city, setCity] = useState('Palakonda');
  const [instructions, setInstructions] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('CASH_ON_DELIVERY');

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [placedOrder, setPlacedOrder] = useState(null);
  const [ownerNotifInfo, setOwnerNotifInfo] = useState(null);

  // Order Tracking State
  const [trackId, setTrackId] = useState('');
  const [trackMobile, setTrackMobile] = useState('');
  const [trackLoading, setTrackLoading] = useState(false);
  const [trackError, setTrackError] = useState('');
  const [trackedResult, setTrackedResult] = useState(null);

  if (!isOpen) return null;

  const cartEntries = Object.entries(cart)
    .map(([id, qty]) => {
      const dish = MENU_ITEMS.find((m) => m.id === id);
      return dish ? { ...dish, qty } : null;
    })
    .filter(Boolean);

  const subtotal = cartEntries.reduce((sum, item) => sum + item.price * item.qty, 0);
  const deliveryCharge = cartEntries.length > 0 ? Number(orderingConfig?.deliveryCharge || 0) : 0;
  const totalAmount = subtotal + deliveryCharge;

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (submitting || cartEntries.length === 0) return;

    setSubmitting(true);
    setSubmitError('');

    const idempotencyKey = `hfl-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    try {
      const response = await submitOrder({
        customer: { name: fullName, mobile, address, area, city },
        items: cartEntries.map((item) => ({ id: item.id, qty: item.qty })),
        paymentMethod,
        instructions,
        idempotencyKey,
      });

      setPlacedOrder(response.order);
      setOwnerNotifInfo(response.ownerNotification);
      setTrackId(response.order.orderId);
      setTrackMobile(mobile);
      setStep('confirmed');
      onClearCart();
    } catch (err) {
      setSubmitError(
        err.message || 'Could not reach the ordering backend. Please ensure the backend server is running.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleTrackSubmit = async (e) => {
    e.preventDefault();
    setTrackLoading(true);
    setTrackError('');
    try {
      const data = await trackOrder(trackId, trackMobile);
      setTrackedResult(data);
    } catch (err) {
      setTrackedResult(null);
      setTrackError(err.message);
    } finally {
      setTrackLoading(false);
    }
  };

  const handleRefreshConfirmed = async () => {
    if (!placedOrder) return;
    try {
      const data = await trackOrder(placedOrder.orderId, mobile || trackMobile);
      setPlacedOrder(data.order);
    } catch {
      // Keep current view if refresh fails
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <div
        className="modal-card"
        style={{ maxWidth: '620px', maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px 22px',
            borderBottom: '1px solid var(--border)',
          }}
        >
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              type="button"
              className={`cat-tab ${tab === 'cart' ? 'active' : ''}`}
              onClick={() => setTab('cart')}
            >
              <ShoppingBag size={14} style={{ marginRight: '6px', verticalAlign: 'middle' }} />
              Order ({cartEntries.reduce((s, i) => s + i.qty, 0)})
            </button>
            <button
              type="button"
              className={`cat-tab ${tab === 'track' ? 'active' : ''}`}
              onClick={() => setTab('track')}
            >
              <Search size={14} style={{ marginRight: '6px', verticalAlign: 'middle' }} />
              Track Order
            </button>
          </div>
          <button
            type="button"
            aria-label="Close drawer"
            onClick={onClose}
            style={{
              background: 'transparent',
              border: '1px solid var(--border)',
              color: 'var(--ivory)',
              borderRadius: '50%',
              width: '34px',
              height: '34px',
              display: 'grid',
              placeItems: 'center',
              cursor: 'pointer',
            }}
          >
            <X size={17} />
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: '20px 22px', overflowY: 'auto' }}>
          {tab === 'track' ? (
            <div>
              <h3 style={{ fontFamily: 'var(--font-serif)', margin: '0 0 10px', fontSize: '1.45rem' }}>
                Track Your Order
              </h3>
              <p style={{ color: 'var(--muted)', fontSize: '0.9rem', margin: '0 0 16px' }}>
                Enter your Order ID (e.g. HFL-20261231-001) and registered mobile number.
              </p>

              <form onSubmit={handleTrackSubmit} style={{ display: 'grid', gap: '10px', marginBottom: '18px' }}>
                <input
                  className="dark-input"
                  type="text"
                  required
                  placeholder="Order ID (e.g. HFL-20261231-001)"
                  value={trackId}
                  onChange={(e) => setTrackId(e.target.value)}
                />
                <input
                  className="dark-input"
                  type="tel"
                  required
                  placeholder="Registered Mobile Number"
                  value={trackMobile}
                  onChange={(e) => setTrackMobile(e.target.value)}
                />
                <button type="submit" className="btn-primary-earth" style={{ justifyContent: 'center' }} disabled={trackLoading}>
                  {trackLoading ? 'Checking...' : 'Check Order Status'}
                </button>
              </form>

              {trackError && <p style={{ color: '#f28b82', fontSize: '0.9rem' }}>{trackError}</p>}

              {trackedResult?.order && (
                <div
                  style={{
                    background: 'var(--bg-obsidian)',
                    border: '1px solid var(--border-strong)',
                    borderRadius: '14px',
                    padding: '16px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <strong style={{ color: 'var(--gold)' }}>{trackedResult.order.orderId}</strong>
                    <span style={{ fontWeight: 700 }}>{trackedResult.order.orderStatus}</span>
                  </div>
                  <p style={{ margin: '0 0 10px', color: 'var(--ivory)', fontSize: '0.92rem' }}>
                    {trackedResult.order.statusMessage}
                  </p>
                  <div style={{ fontSize: '0.84rem', color: 'var(--muted)' }}>
                    Total: ₹{trackedResult.order.total} • Payment: {trackedResult.order.paymentMethod === 'GOOGLE_PAY_UPI' ? 'Google Pay / UPI' : 'Cash on Delivery'} ({trackedResult.order.paymentStatus})
                  </div>
                </div>
              )}
            </div>
          ) : step === 'confirmed' && placedOrder ? (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                <CheckCircle2 size={24} color="var(--gold)" />
                <h3 style={{ fontFamily: 'var(--font-serif)', margin: 0, fontSize: '1.5rem' }}>
                  Order Received • {placedOrder.orderId}
                </h3>
              </div>

              <div
                style={{
                  background: 'var(--bg-obsidian)',
                  border: '1px solid var(--border-strong)',
                  borderRadius: '14px',
                  padding: '16px',
                  marginBottom: '16px',
                }}
              >
                <p style={{ margin: '0 0 8px', color: 'var(--gold)', fontWeight: 600 }}>
                  {placedOrder.statusMessage}
                </p>
                <div style={{ fontSize: '0.88rem', color: 'var(--beige)' }}>
                  <div>Customer: {placedOrder.customerName}</div>
                  <div>Total: ₹{placedOrder.total}</div>
                  <div>
                    Payment:{' '}
                    {placedOrder.paymentMethod === 'GOOGLE_PAY_UPI'
                      ? 'Google Pay / UPI'
                      : 'Cash on Delivery'}{' '}
                    ({placedOrder.paymentStatus})
                  </div>
                  <div>Status: {placedOrder.orderStatus}</div>
                </div>
              </div>

              {ownerNotifInfo && !ownerNotifInfo.sentToApi && (
                <p style={{ fontSize: '0.82rem', color: '#f28b82', margin: '0 0 12px' }}>
                  Note: WhatsApp Cloud API notification was not sent ({ownerNotifInfo.error || 'configure WhatsApp credentials on backend'}).
                </p>
              )}

              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <button type="button" className="btn-outline-earth" onClick={handleRefreshConfirmed}>
                  <RefreshCw size={15} />
                  <span>Refresh Status</span>
                </button>
                <button
                  type="button"
                  className="btn-primary-earth"
                  onClick={() => {
                    setStep('cart');
                    setPlacedOrder(null);
                  }}
                >
                  Order More Food
                </button>
              </div>
            </div>
          ) : step === 'checkout' ? (
            <form onSubmit={handlePlaceOrder} style={{ display: 'grid', gap: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ fontFamily: 'var(--font-serif)', margin: 0, fontSize: '1.45rem' }}>
                  Checkout Details
                </h3>
                <button
                  type="button"
                  className="cat-tab"
                  onClick={() => setStep('cart')}
                >
                  ← Back to Cart
                </button>
              </div>

              <div className="form-grid-2" style={{ marginBottom: 0 }}>
                <input
                  className="dark-input"
                  type="text"
                  required
                  placeholder="Full Name *"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
                <input
                  className="dark-input"
                  type="tel"
                  required
                  placeholder="10-Digit Mobile Number *"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                />
              </div>

              <input
                className="dark-input"
                type="text"
                required
                placeholder="Complete Delivery Address (House / Street / Landmark) *"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />

              <div className="form-grid-2" style={{ marginBottom: 0 }}>
                <input
                  className="dark-input"
                  type="text"
                  required
                  placeholder="Area / Locality (e.g. Palakonda Road) *"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                />
                <input
                  className="dark-input"
                  type="text"
                  required
                  placeholder="City *"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
              </div>

              <input
                className="dark-input"
                type="text"
                placeholder="Optional Delivery Instructions"
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
              />

              {/* Payment Method */}
              <div>
                <strong style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem' }}>
                  Payment Method
                </strong>
                <div className="zone-list" style={{ marginBottom: '6px' }}>
                  <button
                    type="button"
                    className={`zone-option ${paymentMethod === 'CASH_ON_DELIVERY' ? 'selected' : ''}`}
                    onClick={() => setPaymentMethod('CASH_ON_DELIVERY')}
                  >
                    <div>
                      <strong>Cash on Delivery</strong>
                      <small>Pay when food is delivered • Status: Pending</small>
                    </div>
                  </button>

                  <button
                    type="button"
                    className={`zone-option ${paymentMethod === 'GOOGLE_PAY_UPI' ? 'selected' : ''}`}
                    onClick={() => setPaymentMethod('GOOGLE_PAY_UPI')}
                  >
                    <div>
                      <strong>Google Pay / UPI</strong>
                      <small>
                        {orderingConfig?.upiId
                          ? `UPI ID: ${orderingConfig.upiId} • Status: Pending until verified`
                          : 'Verified UPI ID shown when configured • Status: Pending'}
                      </small>
                    </div>
                    <CreditCard size={18} color="var(--gold)" />
                  </button>
                </div>
              </div>

              {/* Final Order Summary */}
              <div className="bill-summary">
                <div className="bill-row">
                  <span>Items ({cartEntries.reduce((s, i) => s + i.qty, 0)})</span>
                  <span>₹{subtotal}</span>
                </div>
                <div className="bill-row">
                  <span>Delivery Charge</span>
                  <span>{deliveryCharge === 0 ? '₹0' : `₹${deliveryCharge}`}</span>
                </div>
                <div className="bill-row total">
                  <span>Final Total</span>
                  <span>₹{totalAmount}</span>
                </div>
              </div>

              {submitError && (
                <p style={{ color: '#f28b82', fontSize: '0.88rem', margin: 0 }}>{submitError}</p>
              )}

              <button
                type="submit"
                className="place-order-btn"
                disabled={submitting || cartEntries.length === 0}
              >
                <Clock size={17} />
                <span>{submitting ? 'Submitting Order...' : `Place Order • ₹${totalAmount}`}</span>
              </button>
            </form>
          ) : (
            <div>
              {cartEntries.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '28px 10px' }}>
                  <p style={{ color: 'var(--muted)', margin: '0 0 14px' }}>
                    Your cart is empty. Add dishes from the Menu to start ordering.
                  </p>
                  <button type="button" className="btn-primary-earth" onClick={onClose}>
                    Browse Menu
                  </button>
                </div>
              ) : (
                <>
                  <div className="cart-list">
                    {cartEntries.map((item) => (
                      <div key={item.id} className="cart-item">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <img
                            src={item.image}
                            alt={item.name}
                            style={{ width: '52px', height: '52px', borderRadius: '8px', objectFit: 'cover' }}
                          />
                          <div>
                            <strong style={{ display: 'block', fontSize: '0.94rem' }}>{item.name}</strong>
                            <span style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
                              ₹{item.price} × {item.qty} = ₹{item.price * item.qty}
                            </span>
                          </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <div className="qty-stepper">
                            <button type="button" onClick={() => onDecrement(item.id)} aria-label="Decrease">
                              <Minus size={13} />
                            </button>
                            <span>{item.qty}</span>
                            <button type="button" onClick={() => onAdd(item.id)} aria-label="Increase">
                              <Plus size={13} />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemove(item.id)}
                            aria-label={`Remove ${item.name}`}
                            style={{
                              background: 'transparent',
                              border: 'none',
                              color: '#f28b82',
                              cursor: 'pointer',
                              padding: '4px',
                            }}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="bill-summary" style={{ marginBottom: '16px' }}>
                    <div className="bill-row">
                      <span>Subtotal</span>
                      <span>₹{subtotal}</span>
                    </div>
                    <div className="bill-row">
                      <span>Delivery Charge</span>
                      <span>{deliveryCharge === 0 ? '₹0' : `₹${deliveryCharge}`}</span>
                    </div>
                    <div className="bill-row total">
                      <span>Total</span>
                      <span>₹{totalAmount}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="place-order-btn"
                    onClick={() => setStep('checkout')}
                  >
                    Proceed to Checkout • ₹{totalAmount}
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
