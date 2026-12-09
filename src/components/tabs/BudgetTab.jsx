import React, { useState, useMemo } from 'react';
import {
  PieChart,
  RotateCcw,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  Users,
  Wallet,
} from 'lucide-react';
import { formatCurrency } from '../../data/presets.js';

const CATEGORY_COLORS = {
  Venue: { stroke: '#8b5cf6', bg: 'bg-violet-500', text: 'text-violet-300', badge: 'border-violet-500/40 bg-violet-500/15 text-violet-200' },
  Catering: { stroke: '#06b6d4', bg: 'bg-cyan-500', text: 'text-cyan-300', badge: 'border-cyan-500/40 bg-cyan-500/15 text-cyan-200' },
  'AV/Tech': { stroke: '#3b82f6', bg: 'bg-blue-500', text: 'text-blue-300', badge: 'border-blue-500/40 bg-blue-500/15 text-blue-200' },
  'Marketing/Decor': { stroke: '#ec4899', bg: 'bg-pink-500', text: 'text-pink-300', badge: 'border-pink-500/40 bg-pink-500/15 text-pink-200' },
  Logistics: { stroke: '#f59e0b', bg: 'bg-amber-500', text: 'text-amber-300', badge: 'border-amber-500/40 bg-amber-500/15 text-amber-200' },
  Contingency: { stroke: '#10b981', bg: 'bg-emerald-500', text: 'text-emerald-300', badge: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200' },
};

export default function BudgetTab({
  totalBudget,
  currency,
  guestCount,
  items,
  draftV1,
  finalV2,
  onUpdateItemAmount,
  onResetBudget,
  isEdited,
}) {
  const [hoveredCat, setHoveredCat] = useState(null);

  const safeTotal = Math.max(1, Number(totalBudget) || 1);
  const safeGuests = Math.max(1, Number(guestCount) || 1);

  const categoryTotals = useMemo(() => {
    const map = {};
    for (const item of items) {
      map[item.category] = (map[item.category] || 0) + (Number(item.allocatedAmount) || 0);
    }
    return Object.entries(map)
      .map(([category, amount]) => ({
        category,
        amount,
        percent: (amount / safeTotal) * 100,
      }))
      .sort((a, b) => b.amount - a.amount);
  }, [items, safeTotal]);

  const allocatedSum = items.reduce((s, i) => s + (Number(i.allocatedAmount) || 0), 0);
  const contingencyTotal = items
    .filter((i) => i.category === 'Contingency')
    .reduce((s, i) => s + (Number(i.allocatedAmount) || 0), 0);
  const contingencyPct = ((contingencyTotal / safeTotal) * 100).toFixed(1);
  const perGuestCost = Math.round(allocatedSum / safeGuests);
  const variance = safeTotal - allocatedSum;

  // Build SVG donut segments
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  let cumulativeOffset = 0;

  return (
    <div className="space-y-4">
      {/* Top KPI Strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-white/10 bg-zinc-950/60 p-3">
          <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
            <Wallet className="h-3.5 w-3.5 text-violet-400" />
            Target Total Budget
          </div>
          <div className="mt-1 font-mono text-lg font-bold text-white">
            {formatCurrency(safeTotal, currency)}
          </div>
          <div className="mt-0.5 font-mono text-[10px] text-emerald-400">
            {variance === 0
              ? 'Exact 100% Parity Verified'
              : `Variance: ${formatCurrency(variance, currency)}`}
          </div>
        </div>

        <div className="rounded-xl border border-white/10 bg-zinc-950/60 p-3">
          <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
            <Users className="h-3.5 w-3.5 text-cyan-400" />
            Per-Guest Cost
          </div>
          <div className="mt-1 font-mono text-lg font-bold text-cyan-300">
            {formatCurrency(perGuestCost, currency)}
          </div>
          <div className="mt-0.5 text-[10px] text-zinc-400">Across {safeGuests} guests</div>
        </div>

        <div className="rounded-xl border border-white/10 bg-zinc-950/60 p-3">
          <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
            <PieChart className="h-3.5 w-3.5 text-emerald-400" />
            Contingency Reserve
          </div>
          <div
            className={`mt-1 font-mono text-lg font-bold ${
              Number(contingencyPct) < 5
                ? 'text-rose-400'
                : Number(contingencyPct) < 10
                ? 'text-amber-300'
                : 'text-emerald-300'
            }`}
          >
            {formatCurrency(contingencyTotal, currency)}
          </div>
          <div className="mt-0.5 font-mono text-[10px] text-zinc-400">
            {contingencyPct}% of budget {Number(contingencyPct) < 8 ? '(Low!)' : '(Healthy)'}
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-white/10 bg-zinc-950/60 p-3">
          <div className="text-[11px] text-zinc-400">Interactive Inline Mode</div>
          <div className="text-[11px] leading-snug text-zinc-300">
            Edit any line item below — Contingency auto-recalculates in real time.
          </div>
          {isEdited && (
            <button
              type="button"
              onClick={onResetBudget}
              className="mt-1.5 inline-flex w-fit items-center gap-1 rounded-md border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-200 hover:bg-amber-500/20"
            >
              <RotateCcw className="h-3 w-3" />
              Reset to Agent Split
            </button>
          )}
        </div>
      </div>

      {/* Visual Breakdown: Donut Chart + Category Bars */}
      <div className="grid gap-4 rounded-xl border border-white/10 bg-zinc-950/60 p-4 md:grid-cols-[220px_1fr]">
        {/* SVG Donut */}
        <div className="flex flex-col items-center justify-center">
          <div className="relative flex h-44 w-44 items-center justify-center">
            <svg viewBox="0 0 160 160" className="h-full w-full -rotate-90">
              <circle
                cx="80"
                cy="80"
                r={radius}
                fill="transparent"
                stroke="rgba(255,255,255,0.06)"
                strokeWidth="18"
              />
              {categoryTotals.map((cat) => {
                const dashLength = Math.max(0, (cat.percent / 100) * circumference);
                const offset = cumulativeOffset;
                cumulativeOffset += dashLength;
                const color = CATEGORY_COLORS[cat.category]?.stroke || '#a1a1aa';
                const dimmed = hoveredCat && hoveredCat !== cat.category;

                return (
                  <circle
                    key={cat.category}
                    cx="80"
                    cy="80"
                    r={radius}
                    fill="transparent"
                    stroke={color}
                    strokeWidth={hoveredCat === cat.category ? '22' : '18'}
                    strokeDasharray={`${dashLength} ${circumference}`}
                    strokeDashoffset={-offset}
                    className="cursor-pointer transition-all duration-200"
                    style={{ opacity: dimmed ? 0.35 : 1 }}
                    onMouseEnter={() => setHoveredCat(cat.category)}
                    onMouseLeave={() => setHoveredCat(null)}
                  />
                );
              })}
            </svg>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-[10px] uppercase tracking-wider text-zinc-400">
                {hoveredCat || 'Allocated'}
              </span>
              <span className="font-mono text-sm font-bold text-white">
                {hoveredCat
                  ? formatCurrency(
                      categoryTotals.find((c) => c.category === hoveredCat)?.amount || 0,
                      currency
                    )
                  : formatCurrency(allocatedSum, currency)}
              </span>
            </div>
          </div>
        </div>

        {/* Category Progress Bars */}
        <div className="flex flex-col justify-center space-y-2.5">
          {categoryTotals.map((cat) => {
            const style = CATEGORY_COLORS[cat.category] || CATEGORY_COLORS.Venue;
            return (
              <div
                key={cat.category}
                onMouseEnter={() => setHoveredCat(cat.category)}
                onMouseLeave={() => setHoveredCat(null)}
                className="cursor-default rounded-lg px-2 py-1 transition hover:bg-white/5"
              >
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className={`font-semibold ${style.text}`}>{cat.category}</span>
                  <div className="flex items-center gap-2 font-mono">
                    <span className="text-zinc-400">{cat.percent.toFixed(1)}%</span>
                    <span className="font-bold text-white">
                      {formatCurrency(cat.amount, currency)}
                    </span>
                  </div>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-800">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${style.bg}`}
                    style={{ width: `${Math.min(100, Math.max(0, cat.percent))}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Inline Editable Line-Item Table */}
      <div className="overflow-x-auto rounded-xl border border-white/10 bg-zinc-950/60">
        <table className="w-full min-w-[680px] text-left text-xs">
          <thead className="border-b border-white/10 bg-white/[0.03] font-mono text-[10px] uppercase tracking-wider text-zinc-400">
            <tr>
              <th className="px-3.5 py-2.5">Category</th>
              <th className="px-3.5 py-2.5">Line Item &amp; Rationale</th>
              <th className="px-3.5 py-2.5">Audit Flag</th>
              <th className="px-3.5 py-2.5 text-right">Share</th>
              <th className="px-3.5 py-2.5 text-right">Allocation ({currency})</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {items.map((item) => {
              const style = CATEGORY_COLORS[item.category] || CATEGORY_COLORS.Venue;
              const isContingency = item.category === 'Contingency';
              const sharePct = ((Number(item.allocatedAmount || 0) / safeTotal) * 100).toFixed(1);
              const v1Match = draftV1?.budget?.items?.find(
                (i) => i.id === item.id || i.category === item.category
              );
              const v2AgentMatch = finalV2?.budget?.items?.find(
                (i) => i.id === item.id || i.category === item.category
              );
              const v2AgentAmount = v2AgentMatch?.allocatedAmount ?? item.allocatedAmount;
              const isNewInV2 = item.changedInV2 && draftV1 && !v1Match;

              return (
                <tr
                  key={item.id}
                  className={`transition hover:bg-white/[0.02] ${
                    item.changedInV2 ? 'bg-emerald-950/15' : ''
                  }`}
                >
                  <td className="px-3.5 py-3 align-top">
                    <span className={`inline-block rounded-md border px-2 py-0.5 text-[11px] font-semibold ${style.badge}`}>
                      {item.category}
                    </span>
                  </td>
                  <td className="px-3.5 py-3 align-top">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-white">{item.lineItem}</span>
                      {item.changedInV2 && (
                        <span className="inline-flex items-center rounded border border-emerald-400/40 bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-emerald-200">
                          {isNewInV2 ? "Added by Devil's Advocate" : "Patched by Devil's Advocate"}
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 text-[11px] text-zinc-400">{item.rationale}</div>
                    {item.changedInV2 && item.changeReason && (
                      <div className="mt-1 text-[10px] font-medium text-emerald-300">
                        v2 Adjustment
                        {v1Match && v1Match.allocatedAmount !== v2AgentAmount
                          ? ` (${formatCurrency(v1Match.allocatedAmount, currency)} → ${formatCurrency(v2AgentAmount, currency)})`
                          : ''}
                        : {item.changeReason}
                      </div>
                    )}
                  </td>
                  <td className="px-3.5 py-3 align-top">
                    {item.auditFlag === 'CRITICAL' ? (
                      <span className="inline-flex items-center gap-1 rounded border border-rose-500/40 bg-rose-500/15 px-1.5 py-0.5 font-mono text-[10px] text-rose-300">
                        <ShieldAlert className="h-3 w-3" /> CRITICAL
                      </span>
                    ) : item.auditFlag === 'WARNING' ? (
                      <span className="inline-flex items-center gap-1 rounded border border-amber-500/40 bg-amber-500/15 px-1.5 py-0.5 font-mono text-[10px] text-amber-300">
                        <AlertTriangle className="h-3 w-3" /> WARNING
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[10px] text-emerald-300">
                        <CheckCircle2 className="h-3 w-3" /> OK
                      </span>
                    )}
                  </td>
                  <td className="px-3.5 py-3 text-right align-top font-mono text-zinc-300">
                    {sharePct}%
                  </td>
                  <td className="px-3.5 py-3 text-right align-top">
                    {isContingency ? (
                      <div className="inline-flex flex-col items-end">
                        <span
                          className={`rounded-lg border px-2.5 py-1 font-mono text-xs font-bold ${
                            item.allocatedAmount <= 0
                              ? 'border-rose-500/50 bg-rose-500/15 text-rose-300'
                              : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                          }`}
                        >
                          {formatCurrency(item.allocatedAmount, currency)}
                        </span>
                        <span className="mt-0.5 text-[10px] text-zinc-500">Auto-balanced</span>
                      </div>
                    ) : (
                      <input
                        type="number"
                        min={0}
                        step={currency === 'INR' ? 500 : 50}
                        value={item.allocatedAmount}
                        onChange={(e) => onUpdateItemAmount(item.id, Number(e.target.value))}
                        aria-label={`Allocated amount for ${item.lineItem}`}
                        className="w-28 rounded-lg border border-white/15 bg-zinc-900 px-2.5 py-1 text-right font-mono text-xs font-semibold text-white outline-none transition focus:border-cyan-400"
                      />
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
