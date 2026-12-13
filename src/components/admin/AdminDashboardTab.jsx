import React, { useMemo, useState, useEffect } from 'react';
import {
  IndianRupee,
  ShoppingBag,
  Package,
  AlertTriangle,
  XCircle,
  TrendingUp,
  QrCode,
  CheckCircle2,
  ArrowRight,
  Plus,
  Edit3,
  Check,
  ShieldCheck,
  Boxes,
  Clock,
  Truck
} from 'lucide-react';

export default function AdminDashboardTab({
  products = [],
  orders = [],
  merchantUpiId,
  savedUpiIds = [],
  merchantName,
  phoneEmailClientId,
  updateStoreSettings,
  updateProductStock,
  updateOrderStatus,
  onNavigateTab,
  onOpenStockFilter,
  onOpenOrderStatusFilter,
  onOpenAddForm,
  onOpenEditProduct,
  showSuccess,
  showError
}) {
  const [quickUpiOpen, setQuickUpiOpen] = useState(false);
  const [quickUpiValue, setQuickUpiValue] = useState(merchantUpiId || '9416939441@upi');
  const [quickNameValue, setQuickNameValue] = useState(merchantName || 'Haryana Sports Wear');
  const [savingUpi, setSavingUpi] = useState(false);
  const [restockingId, setRestockingId] = useState(null);
  const [verifyingOrderNo, setVerifyingOrderNo] = useState(null);

  useEffect(() => {
    setQuickUpiValue(merchantUpiId || '9416939441@upi');
    setQuickNameValue(merchantName || 'Haryana Sports Wear');
  }, [merchantUpiId, merchantName]);

  const metrics = useMemo(() => {
    const orderedByProductId = {};
    for (const ord of orders) {
      for (const it of ord.items || []) {
        if (!it.id) continue;
        orderedByProductId[it.id] = (orderedByProductId[it.id] || 0) + (Number(it.quantity) || 1);
      }
    }

    const activeProducts = products.filter(p => !p.isPaused);
    const pausedCount = products.length - activeProducts.length;
    const totalStockUnits = activeProducts.reduce(
      (sum, p) => sum + Math.max(0, Number(p.stockQuantity ?? 25) || 0),
      0
    );
    const totalStockValue = activeProducts.reduce(
      (sum, p) => sum + Math.max(0, Number(p.stockQuantity ?? 25) || 0) * (Number(p.price) || 0),
      0
    );
    const lowStockProducts = activeProducts.filter(p => {
      const s = Number(p.stockQuantity ?? 25);
      const t = Number(p.lowStockThreshold ?? 5);
      return s > 0 && s <= t;
    });
    const outOfStockProducts = activeProducts.filter(p => Number(p.stockQuantity ?? 25) <= 0);
    const totalUnitsOrdered = products.reduce(
      (sum, p) => sum + Math.max(Number(p.soldCount ?? 0), orderedByProductId[p.id] || 0),
      0
    );

    const totalRevenue = orders.reduce((sum, o) => sum + (Number(o.finalTotal) || 0), 0);
    const verifiedOrders = orders.filter(o =>
      (o.paymentStatus || '').toLowerCase().includes('verified')
    );
    const verifiedRevenue = verifiedOrders.reduce(
      (sum, o) => sum + (Number(o.finalTotal) || 0),
      0
    );
    const pendingPaymentCount = orders.length - verifiedOrders.length;

    // Order pipeline counts
    const pipeline = {
      awaiting: 0,
      processing: 0,
      dispatched: 0,
      outForDelivery: 0,
      delivered: 0
    };
    for (const o of orders) {
      const st = (o.status || '').toLowerCase();
      if (st.includes('delivered')) pipeline.delivered += 1;
      else if (st.includes('out for delivery')) pipeline.outForDelivery += 1;
      else if (st.includes('dispatched')) pipeline.dispatched += 1;
      else if (st.includes('processing')) pipeline.processing += 1;
      else pipeline.awaiting += 1;
    }

    // Last 7 days trend
    const dayBuckets = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      dayBuckets.push({
        key,
        label: d.toLocaleDateString('en-IN', { weekday: 'short' }),
        dateLabel: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
        orders: 0,
        revenue: 0
      });
    }
    const bucketMap = new Map(dayBuckets.map(b => [b.key, b]));
    for (const o of orders) {
      const dt = new Date(o.date);
      if (Number.isNaN(dt.getTime())) continue;
      const key = dt.toISOString().slice(0, 10);
      const bucket = bucketMap.get(key);
      if (bucket) {
        bucket.orders += 1;
        bucket.revenue += Number(o.finalTotal) || 0;
      }
    }
    const maxDayRevenue = Math.max(1, ...dayBuckets.map(b => b.revenue));

    // Category breakdown
    const catMap = {};
    for (const p of activeProducts) {
      const cat = p.sport || p.category || 'General';
      if (!catMap[cat]) {
        catMap[cat] = { name: cat, skus: 0, stock: 0, ordered: 0, value: 0 };
      }
      const qty = Math.max(0, Number(p.stockQuantity ?? 25) || 0);
      const ordQty = Math.max(Number(p.soldCount ?? 0), orderedByProductId[p.id] || 0);
      catMap[cat].skus += 1;
      catMap[cat].stock += qty;
      catMap[cat].ordered += ordQty;
      catMap[cat].value += qty * (Number(p.price) || 0);
    }
    const categoryStats = Object.values(catMap).sort((a, b) => b.stock - a.stock);

    // Priority restock list (out of stock first, then low stock)
    const alertProducts = [
      ...outOfStockProducts.map(p => ({ ...p, _alert: 'out' })),
      ...lowStockProducts.map(p => ({ ...p, _alert: 'low' }))
    ].slice(0, 6);

    // Top sellers
    const topProducts = [...products]
      .map(p => ({
        ...p,
        _ordered: Math.max(Number(p.soldCount ?? 0), orderedByProductId[p.id] || 0)
      }))
      .sort((a, b) => b._ordered - a._ordered)
      .slice(0, 5);

    return {
      activeCount: activeProducts.length,
      pausedCount,
      totalStockUnits,
      totalStockValue,
      lowStockCount: lowStockProducts.length,
      outOfStockCount: outOfStockProducts.length,
      totalUnitsOrdered,
      totalRevenue,
      verifiedRevenue,
      verifiedCount: verifiedOrders.length,
      pendingPaymentCount,
      pipeline,
      dayBuckets,
      maxDayRevenue,
      categoryStats,
      alertProducts,
      topProducts,
      orderedByProductId
    };
  }, [products, orders]);

  const handleSaveQuickUpi = async (targetUpi, targetName = quickNameValue) => {
    setSavingUpi(true);
    try {
      await updateStoreSettings(targetUpi, targetName, phoneEmailClientId);
      setQuickUpiOpen(false);
      showSuccess(`Active receiving UPI updated to ${targetUpi}`);
    } catch (err) {
      showError(err.message || 'Could not update UPI ID.');
    } finally {
      setSavingUpi(false);
    }
  };

  const handleQuickRestock = async (prod, delta) => {
    const current = Number(prod.stockQuantity ?? 25);
    setRestockingId(prod.id);
    try {
      await updateProductStock(prod.id, current + delta);
      showSuccess(`Restocked "${prod.name}" (+${delta} units → ${current + delta})`);
    } catch (err) {
      showError(err.message || 'Could not update stock.');
    } finally {
      setRestockingId(null);
    }
  };

  const handleQuickVerifyOrder = async (ord) => {
    setVerifyingOrderNo(ord.orderNumber);
    try {
      await updateOrderStatus(ord.orderNumber, 'Confirmed & Processing', 'Payment Verified (Paid)');
      showSuccess(`Order #${ord.orderNumber} marked Payment Verified.`);
    } catch (err) {
      showError(err.message || 'Failed to verify payment.');
    } finally {
      setVerifyingOrderNo(null);
    }
  };

  const recentOrders = orders.slice(0, 5);

  return (
    <div className="space-y-5">
      {/* 1. ACTIVE UPI PAYMENT CONTROL BANNER */}
      <div className="bg-gradient-to-r from-slate-900 via-brand-dark to-slate-900 border border-amber-500/40 rounded-2xl p-4 sm:p-5 shadow-lg space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center flex-shrink-0">
              <QrCode className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                  ACTIVE RECEIVING UPI (0% FEE)
                </span>
                <span className="text-[11px] text-slate-400 truncate">{merchantName}</span>
              </div>
              <p className="text-sm sm:text-base font-mono font-extrabold text-amber-300 truncate mt-0.5">
                {merchantUpiId}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap flex-shrink-0">
            <button
              type="button"
              onClick={() => setQuickUpiOpen(prev => !prev)}
              className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow transition-colors"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>{quickUpiOpen ? 'Close UPI Editor' : 'Change UPI ID'}</span>
            </button>
            <button
              type="button"
              onClick={onOpenAddForm}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 shadow transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Product</span>
            </button>
          </div>
        </div>

        {/* 1-Tap Saved UPI Switcher Pills */}
        {savedUpiIds.length > 0 && (
          <div className="flex items-center gap-1.5 flex-wrap pt-1 border-t border-brand-border/50">
            <span className="text-[10px] font-bold uppercase text-slate-400 mr-1">
              Quick Switch UPI:
            </span>
            {savedUpiIds.map((upi) => {
              const isActive = upi.toLowerCase() === String(merchantUpiId || '').toLowerCase();
              return (
                <button
                  key={upi}
                  type="button"
                  disabled={savingUpi || isActive}
                  onClick={() => handleSaveQuickUpi(upi)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold border transition-colors ${
                    isActive
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50 cursor-default'
                      : 'bg-brand-surface text-slate-300 border-brand-border hover:border-amber-400 hover:text-white'
                  }`}
                >
                  {isActive ? `✓ ${upi}` : upi}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => onNavigateTab('settings')}
              className="ml-auto text-[11px] font-bold text-amber-400 hover:text-amber-300 underline"
            >
              Manage QR &amp; All UPI Settings →
            </button>
          </div>
        )}

        {/* Inline UPI Quick Editor */}
        {quickUpiOpen && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSaveQuickUpi(quickUpiValue, quickNameValue);
            }}
            className="pt-3 border-t border-brand-border/60 grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-end"
          >
            <div>
              <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                New Receiving UPI ID *
              </label>
              <input
                type="text"
                required
                value={quickUpiValue}
                onChange={(e) => setQuickUpiValue(e.target.value)}
                placeholder="e.g. yourname@okicici"
                className="w-full px-3 py-2 bg-brand-surface border border-amber-500/50 rounded-xl text-xs font-mono text-amber-300 focus:outline-none focus:border-amber-400"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                Payee Name Shown in UPI Apps
              </label>
              <input
                type="text"
                required
                value={quickNameValue}
                onChange={(e) => setQuickNameValue(e.target.value)}
                className="w-full px-3 py-2 bg-brand-surface border border-brand-border rounded-xl text-xs text-white focus:outline-none focus:border-amber-400"
              />
            </div>
            <button
              type="submit"
              disabled={savingUpi}
              className="py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow disabled:opacity-50"
            >
              <Check className="w-4 h-4" />
              <span>{savingUpi ? 'Updating...' : 'Save & Activate UPI'}</span>
            </button>
          </form>
        )}
      </div>

      {/* 2. EXECUTIVE 6-CARD KPI GRID */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={() => onNavigateTab('orders')}
          className="p-3 bg-brand-dark border border-emerald-500/35 hover:border-emerald-400 rounded-2xl text-left transition-all"
        >
          <div className="flex items-center justify-between text-emerald-400">
            <span className="text-[10px] font-bold uppercase">Total Revenue</span>
            <IndianRupee className="w-3.5 h-3.5" />
          </div>
          <p className="text-lg sm:text-xl font-display font-black text-emerald-300 mt-1 truncate">
            ₹{metrics.totalRevenue.toLocaleString('en-IN')}
          </p>
          <p className="text-[10px] text-slate-400 mt-0.5 truncate">
            ₹{metrics.verifiedRevenue.toLocaleString('en-IN')} verified
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('orders')}
          className="p-3 bg-brand-dark border border-brand-border hover:border-amber-400/60 rounded-2xl text-left transition-all"
        >
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] font-bold uppercase">Orders</span>
            <ShoppingBag className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <p className="text-lg sm:text-xl font-display font-black text-white mt-1">
            {orders.length}
          </p>
          <p className="text-[10px] text-amber-300 mt-0.5 truncate">
            {metrics.pendingPaymentCount} pending check
          </p>
        </button>

        <button
          type="button"
          onClick={() => onOpenStockFilter('all')}
          className="p-3 bg-brand-dark border border-sky-500/30 hover:border-sky-400 rounded-2xl text-left transition-all"
        >
          <div className="flex items-center justify-between text-sky-400">
            <span className="text-[10px] font-bold uppercase">Stock Units</span>
            <Boxes className="w-3.5 h-3.5" />
          </div>
          <p className="text-lg sm:text-xl font-display font-black text-sky-300 mt-1">
            {metrics.totalStockUnits}
          </p>
          <p className="text-[10px] text-slate-400 mt-0.5 truncate">
            {metrics.activeCount} live • {metrics.pausedCount} paused
          </p>
        </button>

        <button
          type="button"
          onClick={() => onOpenStockFilter('all')}
          className="p-3 bg-brand-dark border border-brand-border hover:border-slate-500 rounded-2xl text-left transition-all"
        >
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] font-bold uppercase">Stock Value</span>
            <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <p className="text-lg sm:text-xl font-display font-black text-white mt-1 truncate">
            ₹{metrics.totalStockValue.toLocaleString('en-IN')}
          </p>
          <p className="text-[10px] text-slate-400 mt-0.5 truncate">
            {metrics.totalUnitsOrdered} units sold
          </p>
        </button>

        <button
          type="button"
          onClick={() => onOpenStockFilter('low')}
          className="p-3 bg-brand-dark border border-amber-500/35 hover:border-amber-400 rounded-2xl text-left transition-all"
        >
          <div className="flex items-center justify-between text-amber-400">
            <span className="text-[10px] font-bold uppercase">Low Stock</span>
            <AlertTriangle className="w-3.5 h-3.5" />
          </div>
          <p className="text-lg sm:text-xl font-display font-black text-amber-300 mt-1">
            {metrics.lowStockCount}
          </p>
          <p className="text-[10px] text-slate-400 mt-0.5">Tap to view</p>
        </button>

        <button
          type="button"
          onClick={() => onOpenStockFilter('out')}
          className="p-3 bg-brand-dark border border-red-500/35 hover:border-red-400 rounded-2xl text-left transition-all"
        >
          <div className="flex items-center justify-between text-red-400">
            <span className="text-[10px] font-bold uppercase">Out of Stock</span>
            <XCircle className="w-3.5 h-3.5" />
          </div>
          <p className="text-lg sm:text-xl font-display font-black text-red-400 mt-1">
            {metrics.outOfStockCount}
          </p>
          <p className="text-[10px] text-slate-400 mt-0.5">Tap to restock</p>
        </button>
      </div>

      {/* 3. ORDER PIPELINE + 7-DAY SALES TREND + CATEGORY STOCK */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* 7-Day Revenue & Order Pipeline */}
        <div className="lg:col-span-7 bg-brand-dark/90 border border-brand-border rounded-2xl p-4 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display font-bold text-sm text-white uppercase tracking-wide">
                7-Day Orders &amp; Revenue Pulse
              </h3>
              <p className="text-[11px] text-slate-400">Daily prepaid order inflow</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('orders')}
              className="text-xs font-bold text-amber-400 hover:text-amber-300 flex items-center gap-1"
            >
              <span>All Orders</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* 7-Day Bar Chart */}
          <div className="grid grid-cols-7 gap-2 items-end h-28 pt-2">
            {metrics.dayBuckets.map((b) => {
              const heightPct = b.revenue > 0 ? Math.max(14, Math.round((b.revenue / metrics.maxDayRevenue) * 100)) : 6;
              return (
                <div key={b.key} className="flex flex-col items-center justify-end h-full gap-1">
                  <span className="text-[9px] font-mono text-slate-400 truncate max-w-full">
                    {b.orders > 0 ? `₹${b.revenue >= 1000 ? `${(b.revenue / 1000).toFixed(1)}k` : b.revenue}` : '—'}
                  </span>
                  <div className="w-full max-w-[34px] flex-1 flex items-end justify-center bg-slate-900/70 rounded-lg p-0.5">
                    <div
                      className={`w-full rounded-md transition-all ${
                        b.orders > 0
                          ? 'bg-gradient-to-t from-amber-500 to-emerald-400'
                          : 'bg-slate-800'
                      }`}
                      style={{ height: `${heightPct}%` }}
                      title={`${b.dateLabel}: ${b.orders} order(s), ₹${b.revenue}`}
                    />
                  </div>
                  <span className="text-[10px] font-bold text-slate-300">{b.label}</span>
                </div>
              );
            })}
          </div>

          {/* Order Fulfillment Pipeline */}
          <div className="pt-3 border-t border-brand-border/60">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
              Fulfillment Pipeline (Tap to filter orders)
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {[
                { key: 'awaiting', label: 'Awaiting Check', count: metrics.pipeline.awaiting, color: 'text-amber-300 border-amber-500/35' },
                { key: 'processing', label: 'Processing', count: metrics.pipeline.processing, color: 'text-sky-300 border-sky-500/35' },
                { key: 'dispatched', label: 'Dispatched', count: metrics.pipeline.dispatched, color: 'text-indigo-300 border-indigo-500/35' },
                { key: 'outForDelivery', label: 'Out Delivery', count: metrics.pipeline.outForDelivery, color: 'text-purple-300 border-purple-500/35' },
                { key: 'delivered', label: 'Delivered', count: metrics.pipeline.delivered, color: 'text-emerald-300 border-emerald-500/35' }
              ].map((st) => (
                <button
                  key={st.key}
                  type="button"
                  onClick={() => onOpenOrderStatusFilter(st.key)}
                  className={`p-2 rounded-xl bg-brand-surface border ${st.color} hover:bg-slate-800 text-left transition-colors`}
                >
                  <p className="text-base font-display font-black">{st.count}</p>
                  <p className="text-[10px] text-slate-300 font-semibold truncate">{st.label}</p>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Category Stock & Sales Breakdown */}
        <div className="lg:col-span-5 bg-brand-dark/90 border border-brand-border rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display font-bold text-sm text-white uppercase tracking-wide">
                Stock by Defence Branch
              </h3>
              <p className="text-[11px] text-slate-400">Live inventory &amp; units sold</p>
            </div>
            <button
              type="button"
              onClick={() => onOpenStockFilter('all')}
              className="text-xs font-bold text-amber-400 hover:text-amber-300 flex items-center gap-1"
            >
              <span>Full Stock</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-2.5">
            {metrics.categoryStats.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">No active products in catalog.</p>
            ) : (
              metrics.categoryStats.map((cat) => {
                const maxStock = Math.max(1, metrics.totalStockUnits);
                const pct = Math.min(100, Math.round((cat.stock / maxStock) * 100));
                return (
                  <div key={cat.name} className="space-y-1">
                    <div className="flex items-center justify-between text-xs gap-2">
                      <span className="font-bold text-white truncate">{cat.name}</span>
                      <span className="text-[11px] font-mono text-slate-300 flex-shrink-0">
                        <strong className="text-emerald-300">{cat.stock}</strong> left •{' '}
                        <span className="text-sky-300">{cat.ordered}</span> sold
                      </span>
                    </div>
                    <div className="h-2 bg-slate-900 rounded-full overflow-hidden border border-brand-border/50">
                      <div
                        className="h-full bg-gradient-to-r from-amber-500 to-emerald-500 rounded-full"
                        style={{ width: `${Math.max(4, pct)}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                      <span>{cat.skus} active item(s)</span>
                      <span>Value: ₹{cat.value.toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* 4. RECENT ORDERS + LOW STOCK / TOP SELLERS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Recent Orders Panel */}
        <div className="bg-brand-dark/90 border border-brand-border rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display font-bold text-sm text-white uppercase tracking-wide flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-amber-400" />
              <span>Recent Orders</span>
            </h3>
            <button
              type="button"
              onClick={() => onNavigateTab('orders')}
              className="text-xs font-bold text-amber-400 hover:text-amber-300 flex items-center gap-1"
            >
              <span>Manage All ({orders.length})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {recentOrders.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400 border border-dashed border-brand-border rounded-xl">
              No orders recorded yet. New UPI orders will appear here in real time.
            </div>
          ) : (
            <div className="space-y-2">
              {recentOrders.map((ord) => {
                const isVerified = (ord.paymentStatus || '').toLowerCase().includes('verified');
                return (
                  <div
                    key={ord.orderNumber}
                    className="p-3 rounded-xl bg-brand-surface/80 border border-brand-border/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono font-bold text-xs text-amber-400">
                          #{ord.orderNumber}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${
                            isVerified
                              ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                              : 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                          }`}
                        >
                          {isVerified ? 'Paid & Verified' : 'Check UTR'}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-white truncate mt-0.5">
                        {ord.customer?.name} • <span className="font-mono text-slate-300">{ord.customer?.phone}</span>
                      </p>
                      <p className="text-[10px] text-slate-400 truncate">
                        {(ord.items || []).length} item(s) • UTR: {ord.paymentDetails?.utrNumber || 'Pending'}
                      </p>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-2 flex-shrink-0">
                      <span className="font-display font-bold text-sm text-emerald-300">
                        ₹{Number(ord.finalTotal || 0).toLocaleString('en-IN')}
                      </span>
                      {!isVerified ? (
                        <button
                          type="button"
                          disabled={verifyingOrderNo === ord.orderNumber}
                          onClick={() => handleQuickVerifyOrder(ord)}
                          className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] flex items-center gap-1 shadow disabled:opacity-50"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{verifyingOrderNo === ord.orderNumber ? '...' : 'Verify'}</span>
                        </button>
                      ) : (
                        <span className="text-[10px] text-slate-400 font-semibold inline-flex items-center gap-1">
                          <Truck className="w-3 h-3 text-sky-400" />
                          <span className="max-w-[95px] truncate">{ord.status}</span>
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Stock Alerts & Top Sellers Panel */}
        <div className="bg-brand-dark/90 border border-brand-border rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display font-bold text-sm text-white uppercase tracking-wide flex items-center gap-1.5">
              <Package className="w-4 h-4 text-red-400" />
              <span>
                {metrics.alertProducts.length > 0 ? 'Stock Alerts (Action Needed)' : 'Top Ordered Products'}
              </span>
            </h3>
            <button
              type="button"
              onClick={() => onOpenStockFilter(metrics.alertProducts.length > 0 ? 'low' : 'all')}
              className="text-xs font-bold text-amber-400 hover:text-amber-300 flex items-center gap-1"
            >
              <span>Open Stock Sheet</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-2">
            {(metrics.alertProducts.length > 0 ? metrics.alertProducts : metrics.topProducts).map((prod) => {
              const qty = Number(prod.stockQuantity ?? 25);
              const isOut = qty <= 0;
              const isLow = !isOut && qty <= Number(prod.lowStockThreshold ?? 5);
              const ordered = Math.max(Number(prod.soldCount ?? 0), metrics.orderedByProductId[prod.id] || 0);

              return (
                <div
                  key={prod.id}
                  className="p-2.5 rounded-xl bg-brand-surface/80 border border-brand-border/70 flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={prod.image}
                      alt={prod.name}
                      className="w-10 h-10 rounded-lg object-cover bg-slate-900 flex-shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white truncate">{prod.name}</p>
                      <div className="flex items-center gap-1.5 text-[10px] mt-0.5 flex-wrap">
                        <span
                          className={`font-bold px-1.5 py-0.5 rounded border ${
                            isOut
                              ? 'bg-red-500/20 text-red-300 border-red-500/40'
                              : isLow
                              ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                              : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                          }`}
                        >
                          {isOut ? 'OUT (0)' : `${qty} left`}
                        </span>
                        <span className="text-sky-300 font-semibold">{ordered} sold</span>
                        <span className="text-slate-400">₹{prod.price}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <button
                      type="button"
                      disabled={restockingId === prod.id}
                      onClick={() => handleQuickRestock(prod, 5)}
                      className="px-2 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-white border border-emerald-500/40 text-[11px] font-bold transition-colors"
                    >
                      +5
                    </button>
                    <button
                      type="button"
                      disabled={restockingId === prod.id}
                      onClick={() => handleQuickRestock(prod, 10)}
                      className="px-2 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500 text-amber-300 hover:text-slate-950 border border-amber-500/40 text-[11px] font-bold transition-colors"
                    >
                      +10
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenEditProduct(prod)}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-brand-border"
                      title="Edit item"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
