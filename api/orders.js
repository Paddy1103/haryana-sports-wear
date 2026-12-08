import {
  getSupabaseAdmin,
  verifyAdminRequest,
  readJsonBody,
  dbRowToOrder
} from './_supabase.js';

export default async function handler(req, res) {
  const supabase = getSupabaseAdmin();

  if (!supabase) {
    if (req.method === 'GET') {
      return res.status(200).json({ configured: false, orders: null });
    }
    return res.status(503).json({
      configured: false,
      error: 'Supabase is not configured.'
    });
  }

  try {
    if (req.method === 'GET') {
      if (!verifyAdminRequest(req)) {
        return res.status(401).json({ error: 'Unauthorized: Admin PIN required to view orders' });
      }

      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return res.status(200).json({
        configured: true,
        orders: (data || []).map(dbRowToOrder)
      });
    }

    const body = await readJsonBody(req);

    if (req.method === 'POST') {
      const paymentMethod = String(body.paymentMethod || 'upi').toLowerCase();
      if (paymentMethod === 'cod') {
        return res.status(400).json({ error: 'Pay on Delivery is disabled. Prepaid UPI payment is required.' });
      }

      const paymentDetails = body.paymentDetails || {};
      if (!String(paymentDetails.utrNumber || '').trim()) {
        return res.status(400).json({ error: 'UPI Transaction / UTR Reference Number is required.' });
      }

      const orderRow = {
        order_number: body.orderNumber,
        date: body.date || new Date().toISOString(),
        items: body.items || [],
        subtotal: Number(body.subtotal || 0),
        coupon_discount: Number(body.couponDiscount || 0),
        coupon_code: body.couponCode || null,
        shipping_cost: Number(body.shippingCost || 0),
        final_total: Number(body.finalTotal || 0),
        customer: body.customer || {},
        payment_method: 'upi',
        payment_status: body.paymentStatus || 'Paid (UPI - Pending Verification)',
        payment_details: paymentDetails,
        status: body.status || 'Confirmed & Awaiting Payment Check'
      };

      let { data, error } = await supabase
        .from('orders')
        .insert([orderRow])
        .select('*')
        .single();

      // Graceful fallback if orders table hasn't had payment_details column added yet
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
      return res.status(201).json({ configured: true, order: dbRowToOrder(data) });
    }

    if (req.method === 'PATCH') {
      if (!verifyAdminRequest(req)) {
        return res.status(401).json({ error: 'Unauthorized: Admin PIN required' });
      }

      const { orderNumber, status, paymentStatus } = body;
      if (!orderNumber || (!status && !paymentStatus)) {
        return res.status(400).json({ error: 'orderNumber and status or paymentStatus are required' });
      }

      const updates = {};
      if (status) updates.status = status;
      if (paymentStatus) updates.payment_status = paymentStatus;

      const { data, error } = await supabase
        .from('orders')
        .update(updates)
        .eq('order_number', orderNumber)
        .select('*')
        .single();

      if (error) throw error;
      return res.status(200).json({ configured: true, order: dbRowToOrder(data) });
    }

    res.setHeader('Allow', 'GET, POST, PATCH');
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('[/api/orders] error:', err);
    return res.status(500).json({ error: err.message || 'Internal server error' });
  }
}
