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
    category: product.category || 'tracksuits',
    sport: product.sport || product.categoryName || 'Tracksuits & Warmups',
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

export async function getPausedProductIds(supabase) {
  try {
    const { data } = await supabase
      .from('store_settings')
      .select('value')
      .eq('key', 'paused_product_ids')
      .maybeSingle();
    if (data?.value) {
      const parsed = JSON.parse(data.value);
      if (Array.isArray(parsed)) return new Set(parsed.map(String));
    }
  } catch {
    // ignore if table or row missing
  }
  return new Set();
}

export async function savePausedProductIds(supabase, pausedSet) {
  const arr = Array.from(pausedSet).map(String).filter(Boolean);
  const { error } = await supabase
    .from('store_settings')
    .upsert([{
      key: 'paused_product_ids',
      value: JSON.stringify(arr),
      updated_at: new Date().toISOString()
    }], { onConflict: 'key' });
  if (error) throw error;
  return new Set(arr);
}

export async function insertOrderWithStockUpdate(supabase, body) {
  const orderItems = Array.isArray(body.items) ? body.items : [];
  const catalogProductIds = [...new Set(
    orderItems
      .map(it => it.id)
      .filter(id => id && !String(id).startsWith('custom-'))
  )];

  const pausedSet = catalogProductIds.length > 0 ? await getPausedProductIds(supabase) : new Set();

  const dbProductsById = {};
  if (catalogProductIds.length > 0) {
    const { data: prodRows } = await supabase
      .from('products')
      .select('id, name, stock_quantity, sold_count')
      .in('id', catalogProductIds);

    if (Array.isArray(prodRows)) {
      for (const row of prodRows) {
        dbProductsById[row.id] = row;
      }

      const qtyById = {};
      for (const it of orderItems) {
        if (!it.id || String(it.id).startsWith('custom-')) continue;
        qtyById[it.id] = (qtyById[it.id] || 0) + (Number(it.quantity) || 1);
      }

      for (const [prodId, reqQty] of Object.entries(qtyById)) {
        const dbProd = dbProductsById[prodId];
        if (pausedSet.has(String(prodId))) {
          const err = new Error(`"${dbProd?.name || prodId}" is currently paused and unavailable.`);
          err.statusCode = 409;
          throw err;
        }
        if (dbProd && dbProd.stock_quantity != null && Number(dbProd.stock_quantity) < reqQty) {
          const err = new Error(
            dbProd.stock_quantity <= 0
              ? `"${dbProd.name}" is currently out of stock.`
              : `Only ${dbProd.stock_quantity} unit(s) left in stock for "${dbProd.name}".`
          );
          err.statusCode = 409;
          throw err;
        }
      }
    }
  }

  const orderRow = {
    order_number: body.orderNumber,
    date: body.date || new Date().toISOString(),
    items: orderItems,
    subtotal: Number(body.subtotal || 0),
    coupon_discount: Number(body.couponDiscount || 0),
    coupon_code: body.couponCode || null,
    shipping_cost: Number(body.shippingCost || 0),
    final_total: Number(body.finalTotal || 0),
    customer: body.customer || {},
    payment_method: 'upi',
    payment_status: body.paymentStatus || 'Paid (UPI - Pending Verification)',
    payment_details: body.paymentDetails || {},
    status: body.status || 'Confirmed & Awaiting Payment Check'
  };

  let { data, error } = await supabase
    .from('orders')
    .insert([orderRow])
    .select('*')
    .single();

  if (error && /payment_details/i.test(error.message || '')) {
    const { payment_details, ...fallbackRow } = orderRow;
    const retry = await supabase
      .from('orders')
      .insert([fallbackRow])
      .select('*')
      .single();
    data = retry.data;
    error = retry.error;
  }

  if (error) throw error;

  const qtyById = {};
  for (const it of orderItems) {
    if (!it.id || String(it.id).startsWith('custom-')) continue;
    qtyById[it.id] = (qtyById[it.id] || 0) + (Number(it.quantity) || 1);
  }

  for (const [prodId, reqQty] of Object.entries(qtyById)) {
    const dbProd = dbProductsById[prodId];
    if (!dbProd) continue;
    const currentStock = dbProd.stock_quantity != null ? Number(dbProd.stock_quantity) : 25;
    const currentSold = dbProd.sold_count != null ? Number(dbProd.sold_count) : 0;
    const nextStock = Math.max(0, currentStock - reqQty);
    const nextSold = currentSold + reqQty;

    await supabase
      .from('products')
      .update({
        stock_quantity: nextStock,
        sold_count: nextSold,
        in_stock: nextStock > 0,
        updated_at: new Date().toISOString()
      })
      .eq('id', prodId);
  }

  return dbRowToOrder(data);
}
