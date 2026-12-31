import dotenv from 'dotenv';

dotenv.config();

export function normalizePhoneDigits(raw, defaultCountryCode = '91') {
  const digits = String(raw || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length === 10) return `${defaultCountryCode}${digits}`;
  if (digits.length === 11 && digits.startsWith('0')) {
    return `${defaultCountryCode}${digits.slice(1)}`;
  }
  return digits;
}

export const AUTHORITATIVE_MENU = [
  { id: 'dum-biryani', name: 'Village Copper-Handi Dum Biryani', price: 149 },
  { id: 'mutton-biryani', name: 'Charcoal Mutton Dum Biryani', price: 249 },
  { id: 'egg-biryani', name: 'Country Egg & Mint Dum Biryani', price: 129 },
  { id: 'chilli-chicken', name: 'Saucy Chilli Chicken', price: 149 },
  { id: 'chicken-wings', name: 'Spicy Chicken Wings', price: 149 },
  { id: 'chicken-lollipop', name: 'Crispy Chicken Lollipop', price: 149 },
  { id: 'boneless-pepper-chicken', name: 'Boneless Pepper Chicken', price: 149 },
  { id: 'tandoori-full', name: 'Tandoori Chicken (Full)', price: 499 },
  { id: 'tandoori-half', name: 'Tandoori Chicken (Half)', price: 269 },
  { id: 'nattu-kodi-pulusu', name: 'Clay-Pot Nattu Kodi Curry', price: 199 },
  { id: 'paneer-handi', name: 'Village Clay-Pot Paneer Masala', price: 159 },
  { id: 'jowar-roti-basket', name: 'Tandoori Roti & Jowar Bhakri Basket', price: 55 },
  { id: 'masala-chai', name: 'Brass-Cup Village Masala Chai', price: 25 },
  { id: 'double-ka-meetha', name: 'Warm Jaggery Double Ka Meetha', price: 79 },
];

export const MENU_MAP = new Map(AUTHORITATIVE_MENU.map((item) => [item.id, item]));

export function getConfig() {
  const serviceableAreas = String(process.env.SERVICEABLE_AREAS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  return {
    port: Number(process.env.PORT || 4000),
    corsOrigins: String(process.env.CORS_ORIGIN || '*')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
    dbPath: process.env.DB_PATH || './data/hotel_food_lover.db',
    whatsapp: {
      apiVersion: process.env.WHATSAPP_API_VERSION || 'v21.0',
      phoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID || '',
      accessToken: process.env.WHATSAPP_ACCESS_TOKEN || '',
      verifyToken: process.env.WHATSAPP_VERIFY_TOKEN || '',
      appSecret: process.env.WHATSAPP_APP_SECRET || '',
      ownerNumber: normalizePhoneDigits(process.env.OWNER_WHATSAPP_NUMBER || '919704566246'),
      templateAccepted: process.env.WHATSAPP_CUSTOMER_TEMPLATE_ACCEPTED || '',
      templateRejected: process.env.WHATSAPP_CUSTOMER_TEMPLATE_REJECTED || '',
      templateLang: process.env.WHATSAPP_TEMPLATE_LANG || 'en',
    },
    ordering: {
      upiId: (process.env.RESTAURANT_UPI_ID || '').trim(),
      deliveryEnabled: String(process.env.DELIVERY_ENABLED || 'true').toLowerCase() === 'true',
      deliveryCharge: Math.max(0, Number(process.env.DELIVERY_CHARGE || 0)),
      minOrderAmount: Math.max(0, Number(process.env.MIN_ORDER_AMOUNT || 0)),
      serviceableAreas,
    },
  };
}
