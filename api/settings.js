import {
  getSupabaseAdmin,
  verifyAdminRequest,
  readJsonBody
} from './_supabase.js';

const DEFAULT_UPI_ID = process.env.MERCHANT_UPI_ID || '9416939441@upi';
const DEFAULT_MERCHANT_NAME = 'Haryana Sports Wear';
const DEFAULT_PHONE_EMAIL_CLIENT_ID = process.env.PHONE_EMAIL_CLIENT_ID || '14394453035108648747';

export default async function handler(req, res) {
  const supabase = getSupabaseAdmin();

  if (req.method === 'GET') {
    let merchantUpiId = DEFAULT_UPI_ID;
    let merchantName = DEFAULT_MERCHANT_NAME;
    let phoneEmailClientId = DEFAULT_PHONE_EMAIL_CLIENT_ID;

    if (supabase) {
      try {
        const { data } = await supabase
          .from('store_settings')
          .select('key, value')
          .in('key', ['merchant_upi_id', 'merchant_name', 'phone_email_client_id']);

        if (Array.isArray(data)) {
          for (const row of data) {
            if (row.key === 'merchant_upi_id' && row.value) merchantUpiId = row.value;
            if (row.key === 'merchant_name' && row.value) merchantName = row.value;
            if (row.key === 'phone_email_client_id' && row.value !== undefined) {
              phoneEmailClientId = row.value;
            }
          }
        }
      } catch {
        // Fallback to env/default if store_settings table hasn't been created yet
      }
    }

    return res.status(200).json({
      configured: Boolean(supabase),
      merchantUpiId,
      merchantName,
      phoneEmailClientId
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
        phoneEmailClientId: body.phoneEmailClientId
      });
    } catch (err) {
      console.error('[/api/settings] error:', err);
      return res.status(500).json({ error: err.message || 'Failed to save store settings' });
    }
  }

  res.setHeader('Allow', 'GET, PUT');
  return res.status(405).json({ error: 'Method not allowed' });
}
