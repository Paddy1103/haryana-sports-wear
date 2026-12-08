import { createClient } from '@supabase/supabase-js';

export const STORAGE_BUCKET = process.env.SUPABASE_STORAGE_BUCKET || 'product-media';

function isPublicOrAnonKey(key) {
  const trimmed = String(key || '').trim();
  if (trimmed.startsWith('sb_publishable_')) return true;
  if (trimmed.split('.').length === 3) {
    try {
      const payload = JSON.parse(Buffer.from(trimmed.split('.')[1], 'base64url').toString('utf8'));
      if (payload?.role && payload.role !== 'service_role') {
        return true;
      }
    } catch {
      // ignore non-JWT keys
    }
  }
  return false;
}

export function getSupabaseConfigStatus() {
  const url = (
    process.env.SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    process.env.VITE_SUPABASE_URL ||
    ''
  ).trim().replace(/\/rest\/v1\/?$/i, '').replace(/\/+$/, '');
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();

  if (!url && !serviceKey) {
    return { configured: false, reason: 'Missing SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Vercel Environment Variables.' };
  }
  if (!url) {
    return { configured: false, reason: 'Missing SUPABASE_URL in Vercel Environment Variables.' };
  }
  if (!serviceKey) {
    return { configured: false, reason: 'Missing SUPABASE_SERVICE_ROLE_KEY in Vercel Environment Variables.' };
  }
  if (isPublicOrAnonKey(serviceKey)) {
    return {
      configured: false,
      reason: 'SUPABASE_SERVICE_ROLE_KEY is set to a public/anon key. Please replace it in Vercel with your Supabase service_role or sb_secret_... secret key and Redeploy.'
    };
  }
  return { configured: true, url, serviceKey };
}

export function getSupabaseAdmin() {
  const status = getSupabaseConfigStatus();
  if (!status.configured) {
    return null;
  }

  return createClient(status.url, status.serviceKey, {
    auth: { persistSession: false }
  });
}

export function getExpectedAdminPin() {
  return process.env.ADMIN_PIN || '9416';
}

export function verifyAdminRequest(req) {
  const providedPin = String(req.headers['x-admin-pin'] || '').trim();
  const expectedPin = String(getExpectedAdminPin()).trim();
  return Boolean(providedPin && providedPin === expectedPin);
}

export async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') {
    return req.body;
  }
  if (typeof req.body === 'string' && req.body.trim()) {
    return JSON.parse(req.body);
  }
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? JSON.parse(raw) : {};
}

export function dbRowToProduct(row) {
  if (!row) return null;
  const stockQuantity = row.stock_quantity != null ? Number(row.stock_quantity) : 25;
  return {
    id: row.id,
    name: row.name,
    tagline: row.tagline || '',
    category: row.category,
    sport: row.sport,
    gender: row.gender || 'Unisex',
    price: Number(row.price),
    originalPrice: row.original_price != null ? Number(row.original_price) : undefined,
    discount: row.discount || '',
    rating: row.rating != null ? Number(row.rating) : 5.0,
    reviewsCount: row.reviews_count != null ? Number(row.reviews_count) : 1,
    badge: row.badge || '',
    inStock: row.stock_quantity != null ? stockQuantity > 0 : (row.in_stock ?? true),
    stockQuantity,
    soldCount: row.sold_count != null ? Number(row.sold_count) : 0,
    lowStockThreshold: row.low_stock_threshold != null ? Number(row.low_stock_threshold) : 5,
    featured: row.featured ?? false,
    image: row.image,
    images: Array.isArray(row.images) ? row.images : [row.image].filter(Boolean),
    videoUrl: row.video_url || '',
    sizes: Array.isArray(row.sizes) ? row.sizes : ['M', 'L', 'XL'],
    colors: Array.isArray(row.colors) ? row.colors : [],
    features: Array.isArray(row.features) ? row.features : [],
    techSpecs: Array.isArray(row.tech_specs) ? row.tech_specs : [],
    care: Array.isArray(row.care) ? row.care : [],
    description: row.description || ''
  };
}

export function productToDbRow(product) {
  const price = Number(product.price) || 0;
  const originalPrice = product.originalPrice != null ? Number(product.originalPrice) : null;
  const discount =
    originalPrice && price < originalPrice
      ? `${Math.round(((originalPrice - price) / originalPrice) * 100)}% OFF`
      : product.discount || 'Special Price';

  const stockQuantity = Math.max(0, Number(product.stockQuantity ?? 25) || 0);
  const soldCount = Math.max(0, Number(product.soldCount ?? 0) || 0);
  const lowStockThreshold = Math.max(1, Number(product.lowStockThreshold ?? 5) || 5);

  const primaryImage = product.image || '';
  const colors = Array.isArray(product.colors) && product.colors.length > 0
    ? product.colors
    : [{ name: 'Standard', hex: '#334155', image: primaryImage }];

  return {
    id: product.id,
    name: String(product.name || '').trim(),
    tagline: product.tagline || '',
    category: product.category || 'airforce',
    sport: product.sport || 'Indian Air Force (IAF)',
    gender: product.gender || 'Unisex',
    price,
    original_price: originalPrice,
    discount,
    rating: product.rating != null ? Number(product.rating) : 5.0,
    reviews_count: product.reviewsCount != null ? Number(product.reviewsCount) : 1,
    badge: product.badge || '',
    in_stock: stockQuantity > 0,
    stock_quantity: stockQuantity,
    sold_count: soldCount,
    low_stock_threshold: lowStockThreshold,
    featured: product.featured ?? false,
    image: primaryImage,
    images: Array.isArray(product.images) && product.images.length > 0
      ? product.images
      : [primaryImage].filter(Boolean),
    video_url: product.videoUrl || '',
    sizes: Array.isArray(product.sizes) && product.sizes.length > 0 ? product.sizes : ['M', 'L', 'XL'],
    colors,
    features: Array.isArray(product.features) ? product.features : [],
    tech_specs: Array.isArray(product.techSpecs) ? product.techSpecs : [],
    care: Array.isArray(product.care) ? product.care : [],
    description: product.description || '',
    updated_at: new Date().toISOString()
  };
}

export function dbRowToOrder(row) {
  if (!row) return null;
  return {
    orderNumber: row.order_number,
    date: row.date || row.created_at,
    items: Array.isArray(row.items) ? row.items : [],
    subtotal: Number(row.subtotal),
    couponDiscount: Number(row.coupon_discount || 0),
    couponCode: row.coupon_code || null,
    shippingCost: Number(row.shipping_cost || 0),
    finalTotal: Number(row.final_total),
    customer: row.customer || {},
    paymentMethod: row.payment_method,
    paymentStatus: row.payment_status,
    paymentDetails: row.payment_details || {},
    status: row.status
  };
}
