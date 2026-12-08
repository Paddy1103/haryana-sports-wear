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

      const orderItems = Array.isArray(body.items) ? body.items : [];
      const catalogProductIds = [...new Set(
        orderItems
          .map(it => it.id)
          .filter(id => id && !String(id).startsWith('custom-'))
      )];

      // Verify available stock before placing order
      let dbProductsById = {};
      if (catalogProductIds.length > 0) {
        const { data: prodRows } = await supabase
          .from('products')
          .select('id, name, stock_quantity, sold_count')
          .in('id', catalogProductIds);

        if (Array.isArray(prodRows)) {
          for (const row of prodRows) {
            dbProductsById[row.id] = row;
          }

          // Aggregate requested quantity per product id
          const qtyById = {};
          for (const it of orderItems) {
            if (!it.id || String(it.id).startsWith('custom-')) continue;
            qtyById[it.id] = (qtyById[it.id] || 0) + (Number(it.quantity) || 1);
          }

          for (const [prodId, reqQty] of Object.entries(qtyById)) {
            const dbProd = dbProductsById[prodId];
            if (dbProd && dbProd.stock_quantity != null && Number(dbProd.stock_quantity) < reqQty) {
              return res.status(409).json({
                error: dbProd.stock_quantity <= 0
                  ? `"${dbProd.name}" is currently out of stock.`
                  : `Only ${dbProd.stock_quantity} unit(s) left in stock for "${dbProd.name}".`
              });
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
        payment_details: paymentDetails,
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

      // Deduct stock_quantity and increment sold_count for each ordered catalog product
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
