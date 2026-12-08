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
        payment_method: body.paymentMethod || 'upi',
        payment_status: body.paymentStatus || 'Paid (UPI)',
        status: body.status || 'Confirmed & In Production'
      };

      const { data, error } = await supabase
        .from('orders')
        .insert([orderRow])
        .select('*')
        .single();

      if (error) throw error;
      return res.status(201).json({ configured: true, order: dbRowToOrder(data) });
    }

    if (req.method === 'PATCH') {
      if (!verifyAdminRequest(req)) {
        return res.status(401).json({ error: 'Unauthorized: Admin PIN required' });
      }

      const { orderNumber, status } = body;
      if (!orderNumber || !status) {
        return res.status(400).json({ error: 'orderNumber and status are required' });
      }

      const { data, error } = await supabase
        .from('orders')
        .update({ status })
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
