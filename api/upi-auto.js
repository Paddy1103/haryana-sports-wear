import crypto from 'node:crypto';
import {
  getSupabaseAdmin,
  getExpectedAdminPin,
  readJsonBody,
  dbRowToOrder,
  insertOrderWithStockUpdate
} from './_supabase.js';

export function getDefaultWebhookSecret() {
  const seed = process.env.UPI_WEBHOOK_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || getExpectedAdminPin();
  return crypto
    .createHmac('sha256', String(seed))
    .update('hsw-auto-upi-webhook-v1')
    .digest('hex')
    .slice(0, 24);
}

export async function getAutoUpiConfig(supabase) {
  let enabled = true;
  let secret = getDefaultWebhookSecret();

  if (!supabase) {
    return { enabled: false, secret };
  }

  try {
    const { data } = await supabase
      .from('store_settings')
      .select('key, value')
      .in('key', ['auto_upi_enabled', 'upi_webhook_secret']);

    if (Array.isArray(data)) {
      for (const row of data) {
        if (row.key === 'auto_upi_enabled' && row.value !== undefined) {
          enabled = row.value !== 'false';
        }
        if (row.key === 'upi_webhook_secret' && row.value) {
          secret = row.value;
        }
      }
    }
  } catch {
    // fallback to defaults
  }

  return { enabled, secret };
}

function parseAmountFromString(raw) {
  if (raw === null || raw === undefined) return null;
  const cleaned = String(raw).replace(/,/g, '').trim();
  const num = Number(cleaned);
  return Number.isFinite(num) && num > 0 ? Number(num.toFixed(2)) : null;
}

function parseBankCreditEmail({ amount, utr, subject = '', body = '' }) {
  const combined = `${subject}\n${body}`.trim();
  const explicitAmount = parseAmountFromString(amount);

  // Guard against debit alerts when parsing raw bank emails
  if (!explicitAmount && combined) {
    const looksDebit = /\b(debited|withdrawn|spent|paid\s+to|dr\.?\s+from|sent\s+rs)\b/i.test(combined);
    const looksCredit = /\b(credited|received|deposited|cr\.?\s+to|upi\s+credit|payment\s+received)\b/i.test(combined);
    if (looksDebit && !looksCredit) {
      return { isCredit: false, amount: null, utr: '', orderNumberHint: '' };
    }
  }

  let parsedAmount = explicitAmount;
  if (!parsedAmount && combined) {
    const creditSpecificPatterns = [
      /(?:credited(?:\s+(?:with|by|for|to[^0-9₹]*))?|received(?:\s+(?:payment|amount|of))?|deposited)\s*(?:INR|Rs\.?|₹)\s*([\d,]+(?:\.\d{1,2})?)/i,
      /(?:INR|Rs\.?|₹)\s*([\d,]+(?:\.\d{1,2})?)\s*(?:has\s+been\s+|is\s+)?(?:credited|received|deposited)/i,
      /(?:Amt|Amount)\s*[:=-]?\s*(?:INR|Rs\.?|₹)?\s*([\d,]+(?:\.\d{1,2})?)/i,
      /(?:INR|Rs\.?|₹)\s*([\d,]+(?:\.\d{1,2})?)/i
    ];

    for (const regex of creditSpecificPatterns) {
      const m = combined.match(regex);
      if (m && m[1]) {
        const val = parseAmountFromString(m[1]);
        if (val && val < 500000) {
          parsedAmount = val;
          break;
        }
      }
    }
  }

  let parsedUtr = String(utr || '').trim().toUpperCase();
  if (!parsedUtr && combined) {
    const utrMatch =
      combined.match(/(?:UTR|RRN|UPI\s*Ref(?:erence)?(?:\s*No\.?)?|Ref(?:erence)?\s*(?:No\.?|Id)|Txn\s*(?:Id|No\.?))\s*[:#-]?\s*([A-Z0-9]{8,22})/i) ||
      combined.match(/\b(\d{12})\b/);
    if (utrMatch && utrMatch[1]) {
      parsedUtr = utrMatch[1].toUpperCase();
    }
  }
  if (!parsedUtr) {
    parsedUtr = 'AUTO-' + Date.now().toString().slice(-8);
  }

  const orderHintMatch = combined.match(/\b(HSW-\d{6})\b/i);
  const orderNumberHint = orderHintMatch ? orderHintMatch[1].toUpperCase() : '';

  return {
    isCredit: true,
    amount: parsedAmount,
    utr: parsedUtr,
    orderNumberHint
  };
}

async function cleanupExpiredKeys(supabase) {
  try {
    const { data: rows } = await supabase
      .from('store_settings')
      .select('key, updated_at')
      .or('key.like.upi_pending_%,key.like.upi_credit_%');

    if (!Array.isArray(rows) || rows.length === 0) return;

    const now = Date.now();
    const staleKeys = rows
      .filter(r => {
        const ageMs = now - new Date(r.updated_at || 0).getTime();
        if (r.key.startsWith('upi_pending_')) return ageMs > 2 * 60 * 60 * 1000;
        return ageMs > 24 * 60 * 60 * 1000;
      })
      .map(r => r.key);

    if (staleKeys.length > 0) {
      await supabase.from('store_settings').delete().in('key', staleKeys);
    }
  } catch {
    // non-fatal cleanup
  }
}

export default async function handler(req, res) {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return res.status(200).json({ configured: false, autoDetectEnabled: false });
  }

  try {
    // 1. Poll pending payment status for an order
    if (req.method === 'GET') {
      const orderNumber = String(req.query?.orderNumber || '').trim().toUpperCase();
      if (!orderNumber) {
        return res.status(400).json({ error: 'orderNumber query parameter is required.' });
      }

      const key = `upi_pending_${orderNumber}`;
      const { data: sessionRow } = await supabase
        .from('store_settings')
        .select('value')
        .eq('key', key)
        .maybeSingle();

      if (sessionRow?.value) {
        try {
          const parsed = JSON.parse(sessionRow.value);
          if (parsed.status === 'verified' && parsed.verifiedOrder) {
            return res.status(200).json({
              configured: true,
              status: 'verified',
              order: parsed.verifiedOrder
            });
          }
          return res.status(200).json({
            configured: true,
            status: parsed.status || 'pending',
            expectedAmount: parsed.expectedAmount
          });
        } catch {
          // fall through to orders lookup
        }
      }

      const { data: orderRow } = await supabase
        .from('orders')
        .select('*')
        .eq('order_number', orderNumber)
        .maybeSingle();

      if (orderRow) {
        return res.status(200).json({
          configured: true,
          status: 'verified',
          order: dbRowToOrder(orderRow)
        });
      }

      return res.status(200).json({ configured: true, status: 'not_found' });
    }

    if (req.method !== 'POST') {
      res.setHeader('Allow', 'GET, POST');
      return res.status(405).json({ error: 'Method not allowed' });
    }

    const body = await readJsonBody(req);
    const { enabled: autoDetectEnabled, secret: expectedSecret } = await getAutoUpiConfig(supabase);

    const headerSecret = String(req.headers['x-upi-secret'] || '').trim();
    const providedSecret = headerSecret || String(body.secret || '').trim();
    const action = body.action || (providedSecret ? 'webhook' : 'create-session');

    // 2. Create Checkout Payment Session with unique paisa amount
    if (action === 'create-session') {
      const orderNumber = String(body.orderNumber || '').trim().toUpperCase();
      const baseTotal = Number(body.baseTotal || 0);
      if (!orderNumber || baseTotal <= 0) {
        return res.status(400).json({ error: 'Valid orderNumber and baseTotal are required.' });
      }

      await cleanupExpiredKeys(supabase);

      if (!autoDetectEnabled) {
        return res.status(200).json({
          configured: true,
          autoDetectEnabled: false,
          orderNumber,
          expectedAmount: Number(baseTotal.toFixed(2)),
          expectedAmountStr: baseTotal.toFixed(2),
          paisa: 0
        });
      }

      // Avoid colliding paisa amounts among active pending sessions of the same base amount
      const { data: existingSessions } = await supabase
        .from('store_settings')
        .select('key, value')
        .like('key', 'upi_pending_%');

      const usedAmounts = new Set();
      const now = Date.now();
      for (const row of existingSessions || []) {
        try {
          const parsed = JSON.parse(row.value);
          if (
            parsed.status === 'pending' &&
            parsed.orderNumber !== orderNumber &&
            Number(parsed.expiresAt || 0) > now &&
            parsed.expectedAmount
          ) {
            usedAmounts.add(Number(parsed.expectedAmount).toFixed(2));
          }
        } catch {
          // ignore malformed entry
        }
      }

      let chosenPaisa = Math.floor(11 + Math.random() * 88); // 11..98
      let expectedAmount = Number((baseTotal + chosenPaisa / 100).toFixed(2));
      for (let attempt = 0; attempt < 95; attempt++) {
        if (!usedAmounts.has(expectedAmount.toFixed(2))) break;
        chosenPaisa = ((chosenPaisa + 7) % 98) + 1;
        expectedAmount = Number((baseTotal + chosenPaisa / 100).toFixed(2));
      }

      const sessionPayload = {
        orderNumber,
        baseTotal,
        paisa: chosenPaisa,
        expectedAmount,
        items: Array.isArray(body.items) ? body.items : [],
        subtotal: Number(body.subtotal || 0),
        couponDiscount: Number(body.couponDiscount || 0),
        couponCode: body.couponCode || null,
        shippingCost: Number(body.shippingCost || 0),
        customer: body.customer || {},
        merchantUpiId: body.merchantUpiId || '',
        status: 'pending',
        createdAt: now,
        expiresAt: now + 45 * 60 * 1000
      };

      const { error } = await supabase
        .from('store_settings')
        .upsert([{
          key: `upi_pending_${orderNumber}`,
          value: JSON.stringify(sessionPayload),
          updated_at: new Date().toISOString()
        }], { onConflict: 'key' });

      if (error) throw error;

      return res.status(200).json({
        configured: true,
        autoDetectEnabled: true,
        orderNumber,
        expectedAmount,
        expectedAmountStr: expectedAmount.toFixed(2),
        paisa: chosenPaisa
      });
    }

    // 3. Receive Bank Credit Email Webhook (from Gmail Apps Script or Admin Test)
    if (action === 'webhook') {
      if (!providedSecret || providedSecret !== expectedSecret) {
        return res.status(401).json({ ok: false, error: 'Unauthorized: invalid UPI webhook secret.' });
      }

      const msgIdRaw = String(body.messageId || '').trim();
      const parsed = parseBankCreditEmail(body);

      if (!parsed.isCredit) {
        return res.status(200).json({ ok: true, ignored: true, reason: 'Debit alert ignored.' });
      }
      if (!parsed.amount) {
        return res.status(200).json({ ok: true, matched: false, reason: 'No credit amount found in alert.' });
      }

      const dedupKeySuffix = msgIdRaw
        ? crypto.createHash('sha1').update(msgIdRaw).digest('hex').slice(0, 16)
        : crypto.createHash('sha1').update(`${parsed.amount.toFixed(2)}:${parsed.utr}`).digest('hex').slice(0, 16);
      const creditKey = `upi_credit_${dedupKeySuffix}`;

      if (msgIdRaw) {
        const { data: alreadyProcessed } = await supabase
          .from('store_settings')
          .select('key')
          .eq('key', creditKey)
          .maybeSingle();

        if (alreadyProcessed) {
          return res.status(200).json({ ok: true, duplicate: true, matched: false });
        }
      }

      const { data: pendingRows } = await supabase
        .from('store_settings')
        .select('key, value')
        .like('key', 'upi_pending_%');

      const now = Date.now();
      const candidates = [];
      for (const row of pendingRows || []) {
        try {
          const sess = JSON.parse(row.value);
          if (sess.status === 'pending' && Number(sess.expiresAt || 0) > now) {
            candidates.push({ key: row.key, sess });
          }
        } catch {
          // ignore
        }
      }

      // Match by exact paisa amount first, or by HSW-XXXXXX remark + exact/base amount
      let matchedEntry = candidates.find(
        c => Math.abs(Number(c.sess.expectedAmount) - parsed.amount) < 0.005
      );
      if (!matchedEntry && parsed.orderNumberHint) {
        matchedEntry = candidates.find(
          c =>
            c.sess.orderNumber === parsed.orderNumberHint &&
            parsed.amount >= Number(c.sess.baseTotal || c.sess.expectedAmount)
        );
      }

      // Record credit alert for audit/dedup even if no pending order matched
      await supabase
        .from('store_settings')
        .upsert([{
          key: creditKey,
          value: JSON.stringify({
            amount: parsed.amount,
            utr: parsed.utr,
            matchedOrder: matchedEntry?.sess?.orderNumber || null,
            receivedAt: new Date().toISOString()
          }),
          updated_at: new Date().toISOString()
        }], { onConflict: 'key' });

      if (!matchedEntry) {
        return res.status(200).json({
          ok: true,
          matched: false,
          parsedAmount: parsed.amount,
          utr: parsed.utr
        });
      }

      const sess = matchedEntry.sess;

      // Ensure order wasn't already inserted concurrently via manual UTR
      const { data: existingOrderRow } = await supabase
        .from('orders')
        .select('*')
        .eq('order_number', sess.orderNumber)
        .maybeSingle();

      const confirmedOrder = existingOrderRow
        ? dbRowToOrder(existingOrderRow)
        : await insertOrderWithStockUpdate(supabase, {
            orderNumber: sess.orderNumber,
            date: new Date().toISOString(),
            items: sess.items,
            subtotal: sess.subtotal,
            couponDiscount: sess.couponDiscount,
            couponCode: sess.couponCode,
            shippingCost: sess.shippingCost,
            finalTotal: parsed.amount,
            customer: sess.customer,
            paymentMethod: 'upi',
            paymentStatus: 'Payment Verified (Paid - Auto UPI)',
            status: 'Confirmed & Processing',
            paymentDetails: {
              utrNumber: parsed.utr,
              merchantUpiId: sess.merchantUpiId,
              paidAmount: parsed.amount,
              paidAt: new Date().toISOString(),
              verifiedVia: 'auto-email',
              bankSender: String(body.from || '').trim()
            }
          });

      await supabase
        .from('store_settings')
        .upsert([{
          key: matchedEntry.key,
          value: JSON.stringify({
            ...sess,
            status: 'verified',
            verifiedOrder: confirmedOrder,
            verifiedAt: new Date().toISOString()
          }),
          updated_at: new Date().toISOString()
        }], { onConflict: 'key' });

      return res.status(200).json({
        ok: true,
        matched: true,
        orderNumber: sess.orderNumber,
        amount: parsed.amount,
        utr: parsed.utr,
        order: confirmedOrder
      });
    }

    // 4. Close pending session if customer confirmed manually with UTR
    if (action === 'mark-manual-confirmed') {
      const orderNumber = String(body.orderNumber || '').trim().toUpperCase();
      if (orderNumber) {
        await supabase
          .from('store_settings')
          .delete()
          .eq('key', `upi_pending_${orderNumber}`);
      }
      return res.status(200).json({ ok: true });
    }

    return res.status(400).json({ error: 'Invalid action' });
  } catch (err) {
    console.error('[/api/upi-auto] error:', err);
    return res.status(err.statusCode || 500).json({ error: err.message || 'Internal server error' });
  }
}
