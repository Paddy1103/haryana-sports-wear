import {
  getSupabaseAdmin,
  verifyAdminRequest,
  readJsonBody,
  dbRowToOrder,
  insertOrderWithStockUpdate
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
      const customerPhone = String(req.query?.phone || '').replace(/[^0-9]/g, '').slice(-10);
      const orderNumberLookup = String(req.query?.orderNumber || '').trim().toUpperCase();

      // Customer order lookup by their 10-digit mobile number (or Order # + Phone)
      if (customerPhone.length === 10) {
        const { data, error } = await supabase
          .from('orders')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) throw error;

        const matching = (data || [])
          .filter((row) => {
            const rowPhone = String(row.customer?.phone || '').replace(/[^0-9]/g, '').slice(-10);
            if (rowPhone !== customerPhone) return false;
            if (orderNumberLookup && String(row.order_number || '').toUpperCase() !== orderNumberLookup) {
              return false;
            }
            return true;
          })
          .map(dbRowToOrder);

        return res.status(200).json({ configured: true, orders: matching });
      }

      if (!verifyAdminRequest(req)) {
        return res.status(401).json({ error: 'Unauthorized: Admin PIN required to view all orders' });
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

      const created = await insertOrderWithStockUpdate(supabase, {
        ...body,
        paymentDetails
      });
      return res.status(201).json({ configured: true, order: created });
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
    return res.status(err.statusCode || 500).json({ error: err.message || 'Internal server error' });
  }
}
