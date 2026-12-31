import React, { useState } from 'react';
import { CheckCircle2, Flame, PackageCheck, ShoppingBag, Trash2, Truck } from 'lucide-react';
import { DELIVERY_ZONES, MENU_ITEMS } from '../data/restaurantData';

const TRACKING_STAGES = [
  { title: 'Order Confirmed', desc: 'Kitchen ticket printed at Palkunda Road counter' },
  { title: 'Copper Handi & Grill', desc: 'Freshly portioned & tossed over embers' },
  { title: 'Banana-Leaf Parcel', desc: 'Double-wrapped to preserve village aroma & heat' },
  { title: 'Rider Dispatched', desc: 'On the way from TDP Office junction' },
  { title: 'Delivered Hot', desc: 'Enjoy your feast from Hotel Food Lover!' },
];

export default function DeliverySection({
  cart,
  onAdd,
  onDecrement,
  onRemove,
  onClearCart,
}) {
  const [selectedZoneId, setSelectedZoneId] = useState(DELIVERY_ZONES[0].id);
  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [promoError, setPromoError] = useState('');

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [landmark, setLandmark] = useState('');
  const [paymentMode, setPaymentMode] = useState('Cash on Delivery');

  const [activeOrder, setActiveOrder] = useState(null);
  const [orderStage, setOrderStage] = useState(0);

  const cartEntries = Object.entries(cart)
    .map(([id, qty]) => {
      const dish = MENU_ITEMS.find((item) => item.id === id);
      return dish ? { ...dish, qty } : null;
    })
    .filter(Boolean);

  const selectedZone = DELIVERY_ZONES.find((z) => z.id === selectedZoneId) || DELIVERY_ZONES[0];
  const subtotal = cartEntries.reduce((sum, item) => sum + item.price * item.qty, 0);
  const discountRate = appliedPromo === 'NEWYEAR' ? 0.15 : appliedPromo === 'VILLAGE10' ? 0.1 : 0;
  const discount = Math.round(subtotal * discountRate);
  const deliveryFee = cartEntries.length > 0 ? selectedZone.fee : 0;
  const grandTotal = Math.max(0, subtotal - discount + deliveryFee);

  const handleApplyPromo = (e) => {
    e.preventDefault();
    const code = promoCode.trim().toUpperCase();
    if (code === 'VILLAGE10' || code === 'NEWYEAR') {
      setAppliedPromo(code);
      setPromoError('');
    } else {
      setAppliedPromo(null);
      setPromoError('Try VILLAGE10 (10% off) or NEWYEAR (15% off)');
    }
  };

  const handlePlaceOrder = (e) => {
    e.preventDefault();
    if (cartEntries.length === 0) return;

    const orderSummary = {
      orderId: `HFL-${Math.floor(1000 + Math.random() * 9000)}`,
      name: customerName.trim(),
      phone: customerPhone.trim(),
      zone: selectedZone.name,
      eta: selectedZone.eta,
      landmark: landmark.trim() || selectedZone.name,
      paymentMode,
      total: grandTotal,
      items: cartEntries,
    };

    setActiveOrder(orderSummary);
    setOrderStage(1);
    onClearCart();
  };

  return (
    <section id="delivery" className="section-block delivery-section">
      <div className="container">
        <div className="section-header">
          <div className="section-eyebrow delivery-eyebrow">
            <Truck size={14} />
            <span>Banana-Leaf Parcel &amp; Village Dispatch</span>
          </div>
          <h2 className="section-title">Hot Doorstep Delivery Around Palkunda Road</h2>
          <p className="section-subtitle">
            Build your plate from the menu, check your village delivery zone, apply festival
            offers, and track your parcel live from our handi to your home.
          </p>
        </div>

        <div className="delivery-layout">
          {/* Left Column: Live Plate & Bill */}
          <div className="delivery-card">
            <h3>
              <ShoppingBag size={20} color="var(--delivery-accent)" />
              <span>Your Village Plate</span>
            </h3>

            {cartEntries.length === 0 ? (
              <div
                style={{
                  padding: '28px 16px',
                  textAlign: 'center',
                  borderRadius: '14px',
                  border: '1px dashed var(--delivery-border)',
                  background: 'rgba(12, 22, 15, 0.45)',
                }}
              >
                <p style={{ margin: '0 0 12px', color: 'var(--delivery-muted)' }}>
                  Your plate is currently empty. Add ₹149 Dum Biryani or Starters from the Menu!
                </p>
                <a href="#menu" className="btn-primary-gold">
                  Browse Menu Dishes
                </a>
              </div>
            ) : (
              <>
                <div className="cart-list">
                  {cartEntries.map((item) => (
                    <div key={item.id} className="cart-item">
                      <div>
                        <strong>{item.name}</strong>
                        <span>
                          ₹{item.price} × {item.qty} = ₹{item.price * item.qty}
                        </span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div
                          className="qty-stepper"
                          style={{
                            background: 'rgba(12, 22, 15, 0.8)',
                            borderColor: 'var(--delivery-border)',
                          }}
                        >
                          <button
                            type="button"
                            style={{ background: 'var(--delivery-accent)' }}
                            onClick={() => onDecrement(item.id)}
                          >
                            -
                          </button>
                          <span>{item.qty}</span>
                          <button
                            type="button"
                            style={{ background: 'var(--delivery-accent)' }}
                            onClick={() => onAdd(item.id)}
                          >
                            +
                          </button>
                        </div>
                        <button
                          type="button"
                          aria-label={`Remove ${item.name}`}
                          onClick={() => onRemove(item.id)}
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

                <form className="promo-row" onSubmit={handleApplyPromo}>
                  <input
                    type="text"
                    placeholder="Promo code (try NEWYEAR or VILLAGE10)"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                  />
                  <button type="submit" className="promo-btn">
                    Apply
                  </button>
                </form>
                {promoError && (
                  <small style={{ color: '#f8d278', display: 'block', marginBottom: '10px' }}>
                    {promoError}
                  </small>
                )}
                {appliedPromo && (
                  <small style={{ color: '#9ee6a2', display: 'block', marginBottom: '10px' }}>
                    Code {appliedPromo} applied — saved ₹{discount}!
                  </small>
                )}

                <div className="bill-summary">
                  <div className="bill-row">
                    <span>Items Subtotal</span>
                    <span>₹{subtotal}</span>
                  </div>
                  {discount > 0 && (
                    <div className="bill-row" style={{ color: '#9ee6a2' }}>
                      <span>Festival Discount ({appliedPromo})</span>
                      <span>-₹{discount}</span>
                    </div>
                  )}
                  <div className="bill-row">
                    <span>{selectedZone.name}</span>
                    <span>{deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}</span>
                  </div>
                  <div className="bill-row total">
                    <span>Total Payable</span>
                    <span>₹{grandTotal}</span>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Right Column: Delivery Zone, Checkout & Live Tracker */}
          <div className="delivery-card">
            {activeOrder ? (
              <div>
                <h3>
                  <PackageCheck size={22} color="#8db580" />
                  <span>Live Parcel Tracker • {activeOrder.orderId}</span>
                </h3>
                <p style={{ color: 'var(--delivery-muted)', marginTop: 0 }}>
                  Delivering to <strong>{activeOrder.name}</strong> ({activeOrder.landmark}) • ETA{' '}
                  <strong>{activeOrder.eta}</strong>
                </p>

                <div className="tracker-steps">
                  {TRACKING_STAGES.map((stage, index) => {
                    const isDone = index <= orderStage;
                    return (
                      <div key={stage.title} className={`tracker-step ${isDone ? 'done' : ''}`}>
                        {isDone ? (
                          <CheckCircle2 size={20} color="#8db580" />
                        ) : (
                          <Flame size={20} color="var(--delivery-muted)" />
                        )}
                        <div>
                          <strong style={{ display: 'block', fontSize: '0.95rem' }}>
                            {stage.title}
                          </strong>
                          <small style={{ color: 'var(--delivery-muted)' }}>{stage.desc}</small>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                  {orderStage < TRACKING_STAGES.length - 1 && (
                    <button
                      type="button"
                      className="promo-btn"
                      style={{ padding: '11px 16px' }}
                      onClick={() => setOrderStage((s) => Math.min(s + 1, TRACKING_STAGES.length - 1))}
                    >
                      Simulate Next Kitchen Stage
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn-outline-gold"
                    style={{ borderColor: 'var(--delivery-border)' }}
                    onClick={() => setActiveOrder(null)}
                  >
                    Place Another Order
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handlePlaceOrder}>
                <h3>
                  <Truck size={20} color="var(--delivery-accent)" />
                  <span>Select Village Zone &amp; Checkout</span>
                </h3>

                <div className="zone-list">
                  {DELIVERY_ZONES.map((zone) => (
                    <button
                      key={zone.id}
                      type="button"
                      className={`zone-option ${selectedZoneId === zone.id ? 'selected' : ''}`}
                      onClick={() => setSelectedZoneId(zone.id)}
                    >
                      <div>
                        <strong>{zone.name}</strong>
                        <small>{zone.note}</small>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <strong>{zone.fee === 0 ? 'FREE' : `₹${zone.fee}`}</strong>
                        <small>{zone.eta}</small>
                      </div>
                    </button>
                  ))}
                </div>

                <div className="form-grid-2">
                  <input
                    className="delivery-input"
                    type="text"
                    required
                    placeholder="Your Full Name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                  />
                  <input
                    className="delivery-input"
                    type="tel"
                    required
                    placeholder="Mobile Number (e.g. 97045...)"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                  />
                </div>

                <div className="form-grid-2">
                  <input
                    className="delivery-input"
                    type="text"
                    required={selectedZoneId !== 'pickup'}
                    placeholder="House / Street / Village Landmark"
                    value={landmark}
                    onChange={(e) => setLandmark(e.target.value)}
                  />
                  <select
                    className="delivery-select"
                    value={paymentMode}
                    onChange={(e) => setPaymentMode(e.target.value)}
                  >
                    <option value="Cash on Delivery">Cash on Delivery</option>
                    <option value="UPI on Delivery">UPI / QR at Doorstep</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="place-order-btn"
                  disabled={cartEntries.length === 0}
                >
                  <CheckCircle2 size={18} />
                  <span>
                    {cartEntries.length === 0
                      ? 'Add Dishes from Menu to Order'
                      : `Confirm Order • ₹${grandTotal}`}
                  </span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
