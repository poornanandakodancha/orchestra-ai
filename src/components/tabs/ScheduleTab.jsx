import React, { useState } from 'react';
import {
  Clock,
  ShieldAlert,
  Sparkles,
  UserCheck,
  AlertTriangle,
  CheckCircle2,
  GitCompare,
} from 'lucide-react';

const PHASE_BADGE = {
  'Pre-Event Setup': 'border-violet-500/35 bg-violet-500/10 text-violet-300',
  'Main Event': 'border-cyan-500/35 bg-cyan-500/10 text-cyan-300',
  'Buffer Window': 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
  Teardown: 'border-zinc-600/50 bg-zinc-800/70 text-zinc-300',
};

const BUFFER_BADGE = {
  OK: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
  TIGHT: 'border-amber-500/40 bg-amber-500/10 text-amber-300',
  CRITICAL: 'border-rose-500/50 bg-rose-500/15 text-rose-300',
};

export default function ScheduleTab({ draftV1, finalV2 }) {
  const [viewVersion, setViewVersion] = useState('v2');
  const activePlan = viewVersion === 'v1' && draftV1 ? draftV1 : finalV2 || draftV1;

  if (!activePlan) return null;

  const changedCount = (finalV2?.schedule || []).filter((b) => b.changedInV2).length;

  return (
    <div className="space-y-4">
      {/* Controls & Diff Summary Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-zinc-950/60 p-3">
        <div className="flex items-center gap-2.5">
          <Clock className="h-4 w-4 text-cyan-400" />
          <div>
            <div className="text-xs font-bold text-white">
              Minute-by-Minute Run-of-Show ({activePlan.schedule.length} Blocks)
            </div>
            <div className="text-[11px] text-zinc-400">
              {finalV2
                ? `${changedCount} block(s) hardened or added after Devil's Advocate Pass 1 audit`
                : 'Initial Draft v1.0 — awaiting Devil\'s Advocate audit'}
            </div>
          </div>
        </div>

        {draftV1 && finalV2 && (
          <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-zinc-900 p-1">
            <button
              type="button"
              onClick={() => setViewVersion('v1')}
              className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold transition ${
                viewVersion === 'v1'
                  ? 'bg-rose-500/20 text-rose-200'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Draft v1 (Before Audit)
            </button>
            <button
              type="button"
              onClick={() => setViewVersion('v2')}
              className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold transition ${
                viewVersion === 'v2'
                  ? 'bg-emerald-500/20 text-emerald-200'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Final v2 (After Audit)
            </button>
          </div>
        )}
      </div>

      {/* Timeline List */}
      <div className="relative space-y-3 pl-4 before:absolute before:bottom-3 before:left-[7px] before:top-3 before:w-px before:bg-white/10">
        {activePlan.schedule.map((block) => {
          const isDiff = viewVersion === 'v2' && block.changedInV2;
          const isNewInV2 =
            isDiff && !(draftV1?.schedule || []).some((v1Block) => v1Block.id === block.id);
          return (
            <div
              key={block.id}
              className={`relative rounded-xl border p-3.5 transition ${
                isDiff
                  ? 'border-emerald-500/40 bg-gradient-to-r from-emerald-950/35 via-zinc-900/80 to-zinc-900/70'
                  : block.bufferStatus === 'CRITICAL'
                  ? 'border-rose-500/40 bg-rose-950/20'
                  : 'border-white/10 bg-zinc-950/60'
              }`}
            >
              {/* Timeline node dot */}
              <span
                className={`absolute -left-[13px] top-5 h-2.5 w-2.5 rounded-full border-2 border-[#09090B] ${
                  isDiff
                    ? 'bg-emerald-400'
                    : block.bufferStatus === 'CRITICAL'
                    ? 'bg-rose-400'
                    : 'bg-cyan-400'
                }`}
              />

              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md border border-white/10 bg-black/40 px-2 py-0.5 font-mono text-xs font-bold text-white">
                    {block.startTime} &ndash; {block.endTime}
                  </span>
                  <span className="rounded-md bg-white/5 px-2 py-0.5 font-mono text-[11px] text-zinc-300">
                    {block.durationMinutes}m
                  </span>
                  <span
                    className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                      PHASE_BADGE[block.phase] || PHASE_BADGE['Main Event']
                    }`}
                  >
                    {block.phase}
                  </span>
                  {isDiff && (
                    <span className="inline-flex items-center gap-1 rounded-md border border-emerald-400/40 bg-emerald-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-200">
                      <GitCompare className="h-3 w-3" />
                      {isNewInV2 ? "ADDED BY DEVIL'S ADVOCATE" : "PATCHED BY DEVIL'S ADVOCATE"}
                    </span>
                  )}
                </div>

                {/* Buffer warning badge */}
                <span
                  className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold ${
                    BUFFER_BADGE[block.bufferStatus] || BUFFER_BADGE.OK
                  }`}
                >
                  {block.bufferStatus === 'CRITICAL' ? (
                    <ShieldAlert className="h-3 w-3" />
                  ) : block.bufferStatus === 'TIGHT' ? (
                    <AlertTriangle className="h-3 w-3" />
                  ) : (
                    <CheckCircle2 className="h-3 w-3" />
                  )}
                  Buffer: {block.bufferMinutes}m ({block.bufferStatus})
                </span>
              </div>

              <h4 className="mt-2 text-sm font-bold text-white">{block.title}</h4>
              <p className="mt-1 text-xs leading-relaxed text-zinc-400">{block.notes}</p>

              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-white/5 pt-2 text-[11px]">
                <span className="inline-flex items-center gap-1.5 text-zinc-300">
                  <UserCheck className="h-3.5 w-3.5 text-violet-400" />
                  Owner: <span className="font-semibold text-white">{block.ownerRole}</span>
                </span>

                {isDiff && block.changeReason && (
                  <span className="inline-flex items-center gap-1 text-emerald-300">
                    <Sparkles className="h-3 w-3" />
                    {block.changeReason}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
