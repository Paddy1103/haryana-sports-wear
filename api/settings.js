import {
  getSupabaseAdmin,
  verifyAdminRequest,
  readJsonBody
} from './_supabase.js';
import { getDefaultWebhookSecret } from './upi-auto.js';

const DEFAULT_UPI_ID = process.env.MERCHANT_UPI_ID || '9416939441@upi';
const DEFAULT_MERCHANT_NAME = 'Haryana Sports Wear';
const DEFAULT_PHONE_EMAIL_CLIENT_ID = process.env.PHONE_EMAIL_CLIENT_ID || '14394453035108648747';
const DEFAULT_COUPONS = [
  { code: 'DEFENCE15', type: 'percent', value: 15, description: '15% Off - Armed Forces Special', active: true },
  { code: 'HALWARA', type: 'percent', value: 20, description: '20% Off - Halwara Air Base Inaugural', active: true },
  { code: 'SOLDIER', type: 'flat', value: 200, description: '₹200 Off for Service Personnel', active: true }
];

const DEFAULT_CATEGORY_TYPES = [
  { id: 'tracksuits', name: 'Tracksuits & Warmups', icon: 'Layers' },
  { id: 'pt-gear', name: 'Physical Training (PT) Wear', icon: 'Dumbbell' },
  { id: 'jackets', name: 'Jackets & Outerwear', icon: 'Flame' },
  { id: 'tshirts-singlets', name: 'T-Shirts & Singlets', icon: 'Activity' },
  { id: 'shorts-lowers', name: 'Shorts & Track Pants', icon: 'Package' }
];

function slugifyCategoryId(raw) {
  return String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
}

function sanitizeCategoryTypes(rawList) {
  if (!Array.isArray(rawList)) return [...DEFAULT_CATEGORY_TYPES];
  const seenIds = new Set();
  const clean = [];
  const allowedIcons = new Set(['Layers', 'Dumbbell', 'Flame', 'Activity', 'Package', 'Shield', 'Tag']);
  for (const item of rawList) {
    const name = String(item?.name || '').trim().slice(0, 48);
    if (!name || name.toLowerCase() === 'all products' || name.toLowerCase() === 'all') continue;
    const baseId = slugifyCategoryId(item?.id || name);
    if (!baseId || baseId === 'all' || seenIds.has(baseId)) continue;
    seenIds.add(baseId);
    const icon = allowedIcons.has(item?.icon) ? item.icon : 'Tag';
    clean.push({ id: baseId, name, icon });
    if (clean.length >= 30) break;
  }
  return clean;
}

function sanitizeCouponsList(rawList) {
  if (!Array.isArray(rawList)) return [];
  const seen = new Set();
  const clean = [];
  for (const item of rawList) {
    const code = String(item?.code || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    if (!code || code.length < 2 || code.length > 24 || seen.has(code)) continue;
    seen.add(code);
    const type = item?.type === 'flat' ? 'flat' : 'percent';
    let value = Number(item?.value) || 0;
    if (value <= 0) continue;
    if (type === 'percent') value = Math.min(90, Math.round(value));
    else value = Math.round(value);
    const description = String(item?.description || '').trim() ||
      (type === 'percent' ? `${value}% Off` : `₹${value} Off`);
    clean.push({
      code,
      type,
      value,
      description,
      active: item?.active !== false
    });
  }
  return clean;
}

function sanitizeSavedUpiIds(rawList, fallbackUpi = DEFAULT_UPI_ID) {
  const seen = new Set();
  const clean = [];
  if (Array.isArray(rawList)) {
    for (const item of rawList) {
      const val = String(item || '').trim();
      if (!val || !val.includes('@') || val.length > 80) continue;
      const key = val.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      clean.push(val);
      if (clean.length >= 10) break;
    }
  }
  const fb = String(fallbackUpi || '').trim();
  if (fb && fb.includes('@') && !seen.has(fb.toLowerCase())) {
    clean.unshift(fb);
  }
  return clean;
}

export default async function handler(req, res) {
  const supabase = getSupabaseAdmin();

  if (req.method === 'GET') {
    let merchantUpiId = DEFAULT_UPI_ID;
    let merchantName = DEFAULT_MERCHANT_NAME;
    let phoneEmailClientId = DEFAULT_PHONE_EMAIL_CLIENT_ID;
    let couponsEnabled = true;
    let coupons = DEFAULT_COUPONS;
    let autoUpiEnabled = true;
    let upiWebhookSecret = getDefaultWebhookSecret();
    let otpOnceOnly = true;
    let savedUpiIds = [];
    let categoryTypes = [...DEFAULT_CATEGORY_TYPES];
    const isAdminReq = verifyAdminRequest(req);

    if (supabase) {
      try {
        const { data } = await supabase
          .from('store_settings')
          .select('key, value')
          .in('key', [
            'merchant_upi_id',
            'merchant_name',
            'phone_email_client_id',
            'coupons_enabled',
            'coupons_list',
            'auto_upi_enabled',
            'upi_webhook_secret',
            'otp_once_only',
            'saved_upi_ids',
            'category_types'
          ]);

        if (Array.isArray(data)) {
          for (const row of data) {
            if (row.key === 'merchant_upi_id' && row.value) merchantUpiId = row.value;
            if (row.key === 'merchant_name' && row.value) merchantName = row.value;
            if (row.key === 'phone_email_client_id' && row.value !== undefined) {
              phoneEmailClientId = row.value;
            }
            if (row.key === 'coupons_enabled' && row.value !== undefined) {
              couponsEnabled = row.value !== 'false';
            }
            if (row.key === 'coupons_list' && row.value) {
              try {
                const parsed = JSON.parse(row.value);
                if (Array.isArray(parsed)) coupons = sanitizeCouponsList(parsed);
              } catch {
                // keep default coupons if JSON invalid
              }
            }
            if (row.key === 'auto_upi_enabled' && row.value !== undefined) {
              autoUpiEnabled = row.value !== 'false';
            }
            if (row.key === 'upi_webhook_secret' && row.value) {
              upiWebhookSecret = row.value;
            }
            if (row.key === 'otp_once_only' && row.value !== undefined) {
              otpOnceOnly = row.value !== 'false';
            }
            if (row.key === 'saved_upi_ids' && row.value) {
              try {
                const parsed = JSON.parse(row.value);
                if (Array.isArray(parsed)) savedUpiIds = parsed;
              } catch {
                // ignore invalid saved_upi_ids json
              }
            }
            if (row.key === 'category_types' && row.value) {
              try {
                const parsed = JSON.parse(row.value);
                if (Array.isArray(parsed)) categoryTypes = sanitizeCategoryTypes(parsed);
              } catch {
                // keep default category types if json invalid
              }
            }
          }
        }
      } catch {
        // Fallback to env/default if store_settings table hasn't been created yet
      }
    }

    const normalizedSavedUpis = sanitizeSavedUpiIds(savedUpiIds, merchantUpiId);

    return res.status(200).json({
      configured: Boolean(supabase),
      merchantUpiId,
      merchantName,
      phoneEmailClientId,
      couponsEnabled,
      coupons,
      autoUpiEnabled,
      otpOnceOnly,
      categoryTypes,
      ...(isAdminReq ? { upiWebhookSecret, savedUpiIds: normalizedSavedUpis } : {})
    });
  }

  if (req.method === 'PUT') {
    if (!supabase) {
      return res.status(503).json({ error: 'Supabase is not configured.' });
    }
    if (!verifyAdminRequest(req)) {
      return res.status(401).json({ error: 'Unauthorized: invalid or missing Admin PIN' });
    }

    try {
      const body = await readJsonBody(req);
      const now = new Date().toISOString();
      const rows = [];

      if (body.merchantUpiId !== undefined) {
        const merchantUpiId = String(body.merchantUpiId || '').trim();
        if (!merchantUpiId || !merchantUpiId.includes('@')) {
          return res.status(400).json({ error: 'Please enter a valid UPI ID (e.g. yourname@okicici or 9416939441@ybl).' });
        }
        rows.push({ key: 'merchant_upi_id', value: merchantUpiId, updated_at: now });
      }

      if (body.merchantName !== undefined) {
        const merchantName = String(body.merchantName || DEFAULT_MERCHANT_NAME).trim();
        rows.push({ key: 'merchant_name', value: merchantName, updated_at: now });
      }

      if (body.phoneEmailClientId !== undefined) {
        const phoneEmailClientId = String(body.phoneEmailClientId || '').trim();
        if (phoneEmailClientId && !/^[a-zA-Z0-9_-]{6,64}$/.test(phoneEmailClientId)) {
          return res.status(400).json({ error: 'Please enter a valid Phone.Email Client ID.' });
        }
        rows.push({ key: 'phone_email_client_id', value: phoneEmailClientId, updated_at: now });
      }

      if (body.couponsEnabled !== undefined) {
        rows.push({
          key: 'coupons_enabled',
          value: body.couponsEnabled ? 'true' : 'false',
          updated_at: now
        });
      }

      let sanitizedCoupons;
      if (body.coupons !== undefined) {
        sanitizedCoupons = sanitizeCouponsList(body.coupons);
        rows.push({
          key: 'coupons_list',
          value: JSON.stringify(sanitizedCoupons),
          updated_at: now
        });
      }

      if (body.autoUpiEnabled !== undefined) {
        rows.push({
          key: 'auto_upi_enabled',
          value: body.autoUpiEnabled ? 'true' : 'false',
          updated_at: now
        });
      }

      if (body.upiWebhookSecret !== undefined) {
        const cleanSecret = String(body.upiWebhookSecret || '').trim();
        if (cleanSecret.length < 10) {
          return res.status(400).json({ error: 'Webhook secret must be at least 10 characters.' });
        }
        rows.push({
          key: 'upi_webhook_secret',
          value: cleanSecret,
          updated_at: now
        });
      }

      if (body.otpOnceOnly !== undefined) {
        rows.push({
          key: 'otp_once_only',
          value: body.otpOnceOnly ? 'true' : 'false',
          updated_at: now
        });
      }

      let sanitizedSavedUpiIds;
      if (body.savedUpiIds !== undefined) {
        sanitizedSavedUpiIds = sanitizeSavedUpiIds(body.savedUpiIds, body.merchantUpiId || '');
        rows.push({
          key: 'saved_upi_ids',
          value: JSON.stringify(sanitizedSavedUpiIds),
          updated_at: now
        });
      }

      let sanitizedCategoryTypes;
      if (body.categoryTypes !== undefined) {
        sanitizedCategoryTypes = sanitizeCategoryTypes(body.categoryTypes);
        rows.push({
          key: 'category_types',
          value: JSON.stringify(sanitizedCategoryTypes),
          updated_at: now
        });
      }

      if (rows.length === 0) {
        return res.status(400).json({ error: 'No settings provided to update.' });
      }

      const { error } = await supabase
        .from('store_settings')
        .upsert(rows, { onConflict: 'key' });

      if (error) throw error;

      return res.status(200).json({
        ok: true,
        merchantUpiId: body.merchantUpiId,
        merchantName: body.merchantName,
        phoneEmailClientId: body.phoneEmailClientId,
        couponsEnabled: body.couponsEnabled,
        coupons: sanitizedCoupons,
        autoUpiEnabled: body.autoUpiEnabled,
        upiWebhookSecret: body.upiWebhookSecret,
        otpOnceOnly: body.otpOnceOnly,
        savedUpiIds: sanitizedSavedUpiIds,
        categoryTypes: sanitizedCategoryTypes
      });
    } catch (err) {
      console.error('[/api/settings] error:', err);
      return res.status(500).json({ error: err.message || 'Failed to save store settings' });
    }
  }

  res.setHeader('Allow', 'GET, PUT');
  return res.status(405).json({ error: 'Method not allowed' });
}
