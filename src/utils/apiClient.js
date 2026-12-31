const DEFAULT_API_BASE =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, '') || 'http://localhost:4000';

export function getApiBaseUrl() {
  return DEFAULT_API_BASE;
}

export async function fetchRestaurantConfig() {
  const res = await fetch(`${DEFAULT_API_BASE}/api/config`);
  if (!res.ok) throw new Error('Unable to load restaurant ordering configuration.');
  return res.json();
}

export async function submitOrder(orderPayload) {
  const res = await fetch(`${DEFAULT_API_BASE}/api/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(orderPayload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Could not place order. Please check your details.');
  }
  return data;
}

export async function trackOrder(orderId, mobile) {
  const params = new URLSearchParams({
    orderId: orderId.trim(),
    mobile: mobile.trim(),
  });
  const res = await fetch(`${DEFAULT_API_BASE}/api/orders/track?${params.toString()}`);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Order not found.');
  }
  return data;
}
