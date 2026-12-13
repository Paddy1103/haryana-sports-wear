import React, { useMemo, useState } from 'react';
import {
  Search,
  Download,
  Boxes,
  AlertTriangle,
  XCircle,
  Check,
  Edit3,
  PauseCircle,
  PlayCircle
} from 'lucide-react';

export default function AdminStockTab({
  products = [],
  orders = [],
  stockFilter = 'all',
  setStockFilter,
  updateProductStock,
  toggleProductPause,
  onOpenEditProduct,
  showSuccess,
  showError
}) {
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('lowest'); // 'lowest' | 'ordered' | 'value' | 'name'
  const [draftQty, setDraftQty] = useState({});
  const [draftThresh, setDraftThresh] = useState({});
  const [savingId, setSavingId] = useState(null);

  const orderedByProductId = useMemo(() => {
    const map = {};
    for (const ord of orders) {
      for (const it of ord.items || []) {
        if (!it.id) continue;
        map[it.id] = (map[it.id] || 0) + (Number(it.quantity) || 1);
      }
    }
    return map;
  }, [orders]);

  const summary = useMemo(() => {
    const live = products.filter(p => !p.isPaused);
    const paused = products.filter(p => Boolean(p.isPaused));
    const totalUnits = live.reduce((s, p) => s + Math.max(0, Number(p.stockQuantity ?? 25) || 0), 0);
    const totalValue = live.reduce(
      (s, p) => s + Math.max(0, Number(p.stockQuantity ?? 25) || 0) * (Number(p.price) || 0),
      0
    );
    const lowCount = live.filter(p => {
      const q = Number(p.stockQuantity ?? 25);
      const t = Number(p.lowStockThreshold ?? 5);
      return q > 0 && q <= t;
    }).length;
    const outCount = live.filter(p => Number(p.stockQuantity ?? 25) <= 0).length;
    return {
      totalSkus: products.length,
      liveCount: live.length,
      pausedCount: paused.length,
      totalUnits,
      totalValue,
      lowCount,
      outCount
    };
  }, [products]);

  const filteredProducts = useMemo(() => {
    const qLower = search.trim().toLowerCase();
    return products
      .filter((p) => {
        const qty = Number(p.stockQuantity ?? 25);
        const thresh = Number(p.lowStockThreshold ?? 5);
        const isPaused = Boolean(p.isPaused);

        if (stockFilter === 'paused') {
          if (!isPaused) return false;
        } else if (stockFilter === 'low') {
          if (isPaused || qty <= 0 || qty > thresh) return false;
        } else if (stockFilter === 'out') {
          if (isPaused || qty > 0) return false;
        } else if (stockFilter === 'in') {
          if (isPaused || qty <= 0) return false;
        } else if (stockFilter === 'ordered') {
          const ordered = Math.max(Number(p.soldCount ?? 0), orderedByProductId[p.id] || 0);
          if (ordered <= 0) return false;
        }

        if (!qLower) return true;
        return [p.name, p.sport, p.category, ...(p.sizes || [])]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
          .includes(qLower);
      })
      .sort((a, b) => {
        const qa = Number(a.stockQuantity ?? 25);
        const qb = Number(b.stockQuantity ?? 25);
        if (sortBy === 'lowest') return qa - qb;
        if (sortBy === 'ordered') {
          const oa = Math.max(Number(a.soldCount ?? 0), orderedByProductId[a.id] || 0);
          const ob = Math.max(Number(b.soldCount ?? 0), orderedByProductId[b.id] || 0);
          return ob - oa;
        }
        if (sortBy === 'value') {
          return qb * (Number(b.price) || 0) - qa * (Number(a.price) || 0);
        }
        return (a.name || '').localeCompare(b.name || '');
      });
  }, [products, search, stockFilter, sortBy, orderedByProductId]);

  const handleSaveRow = async (prod) => {
    const nextQty = draftQty[prod.id] !== undefined ? Number(draftQty[prod.id]) : Number(prod.stockQuantity ?? 25);
    const nextThresh = draftThresh[prod.id] !== undefined ? Number(draftThresh[prod.id]) : Number(prod.lowStockThreshold ?? 5);
    setSavingId(prod.id);
    try {
      await updateProductStock(prod.id, Math.max(0, nextQty || 0), Math.max(1, nextThresh || 5));
      setDraftQty(prev => {
        const copy = { ...prev };
        delete copy[prod.id];
        return copy;
      });
      setDraftThresh(prev => {
        const copy = { ...prev };
        delete copy[prod.id];
        return copy;
      });
      showSuccess(`Updated stock for "${prod.name}" to ${Math.max(0, nextQty || 0)} units.`);
    } catch (err) {
      showError(err.message || 'Could not update stock.');
    } finally {
      setSavingId(null);
    }
  };

  const handleExportCsv = () => {
    const headers = ['ID', 'Name', 'Branch/Sport', 'Category', 'Price (INR)', 'Stock Qty', 'Low Alert Threshold', 'Units Ordered', 'Stock Value (INR)', 'Status'];
    const rows = filteredProducts.map((p) => {
      const qty = Math.max(0, Number(p.stockQuantity ?? 25) || 0);
      const thresh = Math.max(1, Number(p.lowStockThreshold ?? 5) || 5);
      const ordered = Math.max(Number(p.soldCount ?? 0), orderedByProductId[p.id] || 0);
      const val = qty * (Number(p.price) || 0);
      const status = p.isPaused ? 'Paused' : qty <= 0 ? 'Out of Stock' : qty <= thresh ? 'Low Stock' : 'In Stock';
      return [
        p.id,
        `"${String(p.name || '').replace(/"/g, '""')}"`,
        `"${String(p.sport || '').replace(/"/g, '""')}"`,
        p.category || '',
        p.price || 0,
        qty,
        thresh,
        ordered,
        val,
        status
      ].join(',');
    });
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hsw-stock-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      {/* Top Inventory KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
        <button
          type="button"
          onClick={() => setStockFilter('all')}
          className={`p-3 rounded-2xl bg-brand-dark border text-left transition-all ${
            stockFilter === 'all' ? 'border-amber-400 ring-2 ring-amber-500/25' : 'border-brand-border'
          }`}
        >
          <p className="text-[10px] uppercase font-bold text-slate-400">All SKUs</p>
          <p className="text-xl font-display font-black text-white mt-0.5">{summary.totalSkus}</p>
          <p className="text-[10px] text-slate-400">{summary.liveCount} live</p>
        </button>

        <button
          type="button"
          onClick={() => setStockFilter('in')}
          className={`p-3 rounded-2xl bg-brand-dark border text-left transition-all ${
            stockFilter === 'in' ? 'border-emerald-400 ring-2 ring-emerald-500/25' : 'border-emerald-500/30'
          }`}
        >
          <p className="text-[10px] uppercase font-bold text-emerald-400">Live Units</p>
          <p className="text-xl font-display font-black text-emerald-300 mt-0.5">{summary.totalUnits}</p>
          <p className="text-[10px] text-slate-400">Tap for in-stock</p>
        </button>

        <div className="p-3 rounded-2xl bg-brand-dark border border-sky-500/30 text-left">
          <p className="text-[10px] uppercase font-bold text-sky-400">Inventory Value</p>
          <p className="text-xl font-display font-black text-sky-300 mt-0.5 truncate">
            ₹{summary.totalValue.toLocaleString('en-IN')}
          </p>
          <p className="text-[10px] text-slate-400">At selling price</p>
        </div>

        <button
          type="button"
          onClick={() => setStockFilter(stockFilter === 'low' ? 'all' : 'low')}
          className={`p-3 rounded-2xl bg-brand-dark border text-left transition-all ${
            stockFilter === 'low' ? 'border-amber-400 ring-2 ring-amber-500/25' : 'border-amber-500/30'
          }`}
        >
          <p className="text-[10px] uppercase font-bold text-amber-400 flex items-center gap-1">
            <AlertTriangle className="w-3 h-3" /> Low Stock
          </p>
          <p className="text-xl font-display font-black text-amber-300 mt-0.5">{summary.lowCount}</p>
          <p className="text-[10px] text-slate-400">Needs restock</p>
        </button>

        <button
          type="button"
          onClick={() => setStockFilter(stockFilter === 'out' ? 'all' : 'out')}
          className={`p-3 rounded-2xl bg-brand-dark border text-left transition-all col-span-2 sm:col-span-1 ${
            stockFilter === 'out' ? 'border-red-400 ring-2 ring-red-500/25' : 'border-red-500/30'
          }`}
        >
          <p className="text-[10px] uppercase font-bold text-red-400 flex items-center gap-1">
            <XCircle className="w-3 h-3" /> Out of Stock
          </p>
          <p className="text-xl font-display font-black text-red-400 mt-0.5">{summary.outCount}</p>
          <p className="text-[10px] text-slate-400">0 units left</p>
        </button>
      </div>

      {/* Search, Filter Pills, Sort & CSV Export */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 bg-brand-dark/80 p-3 rounded-2xl border border-brand-border">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search stock by item name, branch, or size..."
            className="w-full pl-9 pr-3 py-2 bg-brand-surface border border-brand-border rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:border-amber-400"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={stockFilter}
            onChange={(e) => setStockFilter(e.target.value)}
            className="px-3 py-2 bg-brand-surface border border-brand-border rounded-xl text-xs font-bold text-white focus:outline-none focus:border-amber-400"
          >
            <option value="all">All Items ({summary.totalSkus})</option>
            <option value="in">In Stock</option>
            <option value="low">Low Stock ({summary.lowCount})</option>
            <option value="out">Out of Stock ({summary.outCount})</option>
            <option value="ordered">Ordered Items</option>
            <option value="paused">Paused ({summary.pausedCount})</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-2 bg-brand-surface border border-brand-border rounded-xl text-xs font-bold text-white focus:outline-none focus:border-amber-400"
          >
            <option value="lowest">Sort: Lowest Stock First</option>
            <option value="ordered">Sort: Most Ordered</option>
            <option value="value">Sort: Highest Stock Value</option>
            <option value="name">Sort: Name (A-Z)</option>
          </select>

          <button
            type="button"
            onClick={handleExportCsv}
            className="px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Stock List */}
      {filteredProducts.length === 0 ? (
        <div className="py-10 text-center bg-brand-dark/60 border border-brand-border rounded-2xl space-y-2">
          <Boxes className="w-10 h-10 text-slate-500 mx-auto" />
          <p className="text-sm font-bold text-white uppercase">No Matching Stock Items</p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setStockFilter('all');
            }}
            className="px-4 py-1.5 bg-amber-500 text-slate-950 rounded-xl text-xs font-bold"
          >
            Show All Stock
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredProducts.map((prod) => {
            const currentQty = Math.max(0, Number(prod.stockQuantity ?? 25) || 0);
            const currentThresh = Math.max(1, Number(prod.lowStockThreshold ?? 5) || 5);
            const ordered = Math.max(Number(prod.soldCount ?? 0), orderedByProductId[prod.id] || 0);
            const qtyVal = draftQty[prod.id] !== undefined ? draftQty[prod.id] : currentQty;
            const threshVal = draftThresh[prod.id] !== undefined ? draftThresh[prod.id] : currentThresh;
            const hasPendingEdit =
              Number(qtyVal) !== currentQty || Number(threshVal) !== currentThresh;
            const isPaused = Boolean(prod.isPaused);
            const isOut = currentQty <= 0;
            const isLow = !isOut && currentQty <= currentThresh;
            const rowValue = currentQty * (Number(prod.price) || 0);

            return (
              <div
                key={prod.id}
                className="bg-brand-dark/90 border border-brand-border rounded-2xl p-3 sm:p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={prod.image}
                    alt={prod.name}
                    className={`w-14 h-14 rounded-xl object-cover bg-slate-900 border border-brand-border flex-shrink-0 ${
                      isPaused ? 'opacity-50 grayscale' : ''
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap mb-1">
                      {isPaused ? (
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded bg-amber-500 text-slate-950 uppercase">
                          Paused
                        </span>
                      ) : isOut ? (
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded bg-red-500/20 text-red-300 border border-red-500/40 uppercase">
                          Out of Stock
                        </span>
                      ) : isLow ? (
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 uppercase">
                          Low Stock
                        </span>
                      ) : (
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 uppercase">
                          In Stock
                        </span>
                      )}
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-brand-border">
                        {prod.sport}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-sky-500/15 text-sky-300 border border-sky-500/30">
                        {ordered} Sold
                      </span>
                    </div>
                    <h4 className="font-display text-sm font-bold text-white uppercase truncate">
                      {prod.name}
                    </h4>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Price: <strong className="text-white">₹{prod.price}</strong> • Stock Value:{' '}
                      <strong className="text-emerald-300">₹{rowValue.toLocaleString('en-IN')}</strong>
                    </p>
                  </div>
                </div>

                {/* Inline Stock Controls */}
                <div className="flex items-end sm:items-center gap-2 flex-wrap pt-2 lg:pt-0 border-t lg:border-t-0 border-brand-border/50 justify-between lg:justify-end">
                  <div className="flex items-center gap-2 flex-wrap">
                    <div>
                      <label className="text-[9px] font-bold uppercase text-slate-400 block mb-0.5">
                        Stock Qty
                      </label>
                      <div className="flex items-center bg-brand-surface border border-brand-border rounded-xl overflow-hidden">
                        <button
                          type="button"
                          disabled={savingId === prod.id}
                          onClick={() => updateProductStock(prod.id, Math.max(0, currentQty - 1)).catch(e => showError(e.message))}
                          className="px-2.5 py-1.5 text-xs font-bold text-slate-300 hover:bg-slate-800"
                        >
                          -1
                        </button>
                        <input
                          type="number"
                          min="0"
                          value={qtyVal}
                          onChange={(e) => setDraftQty(prev => ({ ...prev, [prod.id]: e.target.value }))}
                          className="w-14 text-center py-1.5 bg-transparent text-xs font-mono font-bold text-white border-x border-brand-border focus:outline-none"
                        />
                        <button
                          type="button"
                          disabled={savingId === prod.id}
                          onClick={() => updateProductStock(prod.id, currentQty + 5).catch(e => showError(e.message))}
                          className="px-2 py-1.5 text-xs font-bold text-emerald-400 hover:bg-slate-800"
                        >
                          +5
                        </button>
                        <button
                          type="button"
                          disabled={savingId === prod.id}
                          onClick={() => updateProductStock(prod.id, currentQty + 10).catch(e => showError(e.message))}
                          className="px-2 py-1.5 text-xs font-bold text-amber-400 hover:bg-slate-800 border-l border-brand-border"
                        >
                          +10
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="text-[9px] font-bold uppercase text-slate-400 block mb-0.5">
                        Low Alert ≤
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={threshVal}
                        onChange={(e) => setDraftThresh(prev => ({ ...prev, [prod.id]: e.target.value }))}
                        className="w-14 text-center py-1.5 bg-brand-surface border border-brand-border rounded-xl text-xs font-mono font-bold text-amber-300 focus:outline-none focus:border-amber-400"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {hasPendingEdit && (
                      <button
                        type="button"
                        disabled={savingId === prod.id}
                        onClick={() => handleSaveRow(prod)}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1 shadow"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{savingId === prod.id ? '...' : 'Save'}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        toggleProductPause(prod.id, !isPaused).catch(e => showError(e.message))
                      }
                      className={`p-2 rounded-xl border text-xs font-bold transition-colors ${
                        isPaused
                          ? 'bg-emerald-600/20 text-emerald-300 border-emerald-500/40'
                          : 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                      }`}
                      title={isPaused ? 'Activate Live' : 'Pause Product'}
                    >
                      {isPaused ? <PlayCircle className="w-4 h-4" /> : <PauseCircle className="w-4 h-4" />}
                    </button>

                    <button
                      type="button"
                      onClick={() => onOpenEditProduct(prod)}
                      className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-brand-border"
                      title="Edit Full Product"
                    >
                      <Edit3 className="w-4 h-4 text-amber-400" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
