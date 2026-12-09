import React, { useState } from 'react';
import { CheckSquare, Square, ShieldPlus, User, Filter } from 'lucide-react';

const PRIORITY_STYLE = {
  'P0 - Critical': 'border-rose-500/40 bg-rose-500/15 text-rose-300',
  'P1 - High': 'border-amber-500/40 bg-amber-500/15 text-amber-300',
  'P2 - Standard': 'border-zinc-600/50 bg-zinc-800 text-zinc-300',
};

export default function ChecklistTab({ items, checkedIds, onToggleItem }) {
  const [phaseFilter, setPhaseFilter] = useState('All');

  const phases = ['All', 'Pre-Event', 'Day-Of', 'Wrap-up'];
  const filtered =
    phaseFilter === 'All' ? items : items.filter((item) => item.phaseGroup === phaseFilter);

  const completedCount = items.filter((i) => checkedIds.has(i.id)).length;
  const pct = items.length ? Math.round((completedCount / items.length) * 100) : 0;

  return (
    <div className="space-y-4">
      {/* Progress & Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-zinc-950/60 p-3.5">
        <div className="min-w-[220px] flex-1">
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="font-bold text-white">Operational Readiness Progress</span>
            <span className="font-mono font-semibold text-cyan-300">
              {completedCount}/{items.length} ({pct}%)
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-zinc-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-500 via-cyan-500 to-emerald-400 transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Filter className="mr-1 h-3.5 w-3.5 text-zinc-400" />
          {phases.map((phase) => (
            <button
              key={phase}
              type="button"
              onClick={() => setPhaseFilter(phase)}
              className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                phaseFilter === phase
                  ? 'border-cyan-400/60 bg-cyan-500/15 text-cyan-200'
                  : 'border-white/10 bg-zinc-900 text-zinc-400 hover:text-white'
              }`}
            >
              {phase}
            </button>
          ))}
        </div>
      </div>

      {/* Checklist Items */}
      <div className="space-y-2">
        {filtered.map((item) => {
          const checked = checkedIds.has(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onToggleItem(item.id)}
              className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left transition ${
                checked
                  ? 'border-emerald-500/30 bg-emerald-950/15 opacity-75'
                  : item.changedInV2
                  ? 'border-cyan-500/35 bg-cyan-950/15 hover:border-cyan-400/50'
                  : 'border-white/10 bg-zinc-950/60 hover:border-white/20'
              }`}
            >
              <div className="mt-0.5 shrink-0">
                {checked ? (
                  <CheckSquare className="h-4.5 w-4.5 text-emerald-400" />
                ) : (
                  <Square className="h-4.5 w-4.5 text-zinc-500" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-zinc-300">
                    {item.timeline}
                  </span>
                  <span
                    className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                      PRIORITY_STYLE[item.priority] || PRIORITY_STYLE['P2 - Standard']
                    }`}
                  >
                    {item.priority}
                  </span>
                  {item.changedInV2 && (
                    <span className="inline-flex items-center gap-1 rounded border border-emerald-500/40 bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
                      <ShieldPlus className="h-3 w-3" />
                      Added by Devil&apos;s Advocate{item.preventiveTag ? ` • ${item.preventiveTag}` : ''}
                    </span>
                  )}
                </div>

                <div
                  className={`mt-1.5 text-xs font-semibold ${
                    checked ? 'text-zinc-400 line-through' : 'text-white'
                  }`}
                >
                  {item.task}
                </div>

                <div className="mt-1 flex items-center gap-1.5 text-[11px] text-zinc-400">
                  <User className="h-3 w-3 text-violet-400" />
                  <span>Owner: {item.ownerRole}</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
