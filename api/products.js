import {
  getSupabaseAdmin,
  getSupabaseConfigStatus,
  verifyAdminRequest,
  readJsonBody,
  dbRowToProduct,
  productToDbRow,
  getPausedProductIds,
  savePausedProductIds
} from './_supabase.js';

export default async function handler(req, res) {
  const configStatus = getSupabaseConfigStatus();
  const supabase = getSupabaseAdmin();

  if (!supabase) {
    if (req.method === 'GET') {
      return res.status(200).json({
        configured: false,
        reason: configStatus.reason,
        products: null
      });
    }
    return res.status(503).json({
      configured: false,
      error: configStatus.reason
    });
  }

  try {
    if (req.method === 'GET') {
      const [{ data, error }, pausedSet] = await Promise.all([
        supabase.from('products').select('*').order('created_at', { ascending: false }),
        getPausedProductIds(supabase)
      ]);

      if (error) throw error;
      const isAdminReq = verifyAdminRequest(req);
      const mapped = (data || []).map(row => ({
        ...dbRowToProduct(row),
        isPaused: pausedSet.has(String(row.id))
      }));

      return res.status(200).json({
        configured: true,
        products: isAdminReq ? mapped : mapped.filter(p => !p.isPaused)
      });
    }

    if (!verifyAdminRequest(req)) {
      return res.status(401).json({ error: 'Unauthorized: invalid or missing Admin PIN' });
    }

    const body = await readJsonBody(req);

    if (req.method === 'POST') {
      if (req.query?.action === 'reset' && Array.isArray(body?.items)) {
        const { error: delError } = await supabase
          .from('products')
          .delete()
          .neq('id', '');
        if (delError) throw delError;

        const rows = body.items.map(productToDbRow);
        const { data, error: insError } = await supabase
          .from('products')
          .insert(rows)
          .select('*');
        if (insError) throw insError;

        return res.status(200).json({
          configured: true,
          products: (data || []).map(dbRowToProduct)
        });
      }

      const newId = body.id || `hsw-${Date.now()}`;
      const row = productToDbRow({ ...body, id: newId });
      if (!row.name || !row.image) {
        return res.status(400).json({ error: 'Product name and image are required.' });
      }

      const { data, error } = await supabase
        .from('products')
        .insert([row])
        .select('*')
        .single();

      if (error) throw error;
      return res.status(201).json({ configured: true, product: dbRowToProduct(data) });
    }

    if (req.method === 'PUT') {
      const id = body.id || req.query?.id;
      if (!id) {
        return res.status(400).json({ error: 'Product id is required for update.' });
      }

      const row = productToDbRow({ ...body, id });
      const { data, error } = await supabase
        .from('products')
        .update(row)
        .eq('id', id)
        .select('*')
        .single();

      if (error) throw error;
      return res.status(200).json({ configured: true, product: dbRowToProduct(data) });
    }

    if (req.method === 'PATCH') {
      const id = body.id || req.query?.id;
      if (!id) {
        return res.status(400).json({ error: 'Product id is required for update.' });
      }

      const pausedSet = await getPausedProductIds(supabase);
      if (body.isPaused !== undefined) {
        if (body.isPaused) pausedSet.add(String(id));
        else pausedSet.delete(String(id));
        await savePausedProductIds(supabase, pausedSet);
      }

      let productRow;
      if (body.stockQuantity !== undefined || body.lowStockThreshold !== undefined) {
        const updates = { updated_at: new Date().toISOString() };
        if (body.stockQuantity !== undefined) {
          const stockQuantity = Math.max(0, Number(body.stockQuantity ?? 0) || 0);
          updates.stock_quantity = stockQuantity;
          updates.in_stock = stockQuantity > 0;
        }
        if (body.lowStockThreshold !== undefined) {
          updates.low_stock_threshold = Math.max(1, Number(body.lowStockThreshold ?? 5) || 5);
        }
        const { data, error } = await supabase
          .from('products')
          .update(updates)
          .eq('id', id)
          .select('*')
          .single();
        if (error) throw error;
        productRow = data;
      } else {
        const { data, error } = await supabase
          .from('products')
          .select('*')
          .eq('id', id)
          .single();
        if (error) throw error;
        productRow = data;
      }

      return res.status(200).json({
        configured: true,
        product: {
          ...dbRowToProduct(productRow),
          isPaused: pausedSet.has(String(id))
        }
      });
    }

    if (req.method === 'DELETE') {
      const id = req.query?.id || body?.id;
      if (!id) {
        return res.status(400).json({ error: 'Product id is required for deletion.' });
      }

      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', id);

      if (error) throw error;

      const pausedSet = await getPausedProductIds(supabase);
      if (pausedSet.has(String(id))) {
        pausedSet.delete(String(id));
        await savePausedProductIds(supabase, pausedSet).catch(() => {});
      }

      return res.status(200).json({ configured: true, deletedId: id });
    }

    res.setHeader('Allow', 'GET, POST, PUT, PATCH, DELETE');
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('[/api/products] error:', err);
    return res.status(500).json({ error: err.message || 'Internal server error' });
  }
}
