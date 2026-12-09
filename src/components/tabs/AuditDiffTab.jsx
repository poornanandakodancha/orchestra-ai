import React from 'react';
import {
  AlertOctagon,
  CheckCircle2,
  ArrowRight,
  GitCompare,
  ShieldCheck,
} from 'lucide-react';
import { formatCurrency } from '../../data/presets.js';

export default function AuditDiffTab({ draftV1, audit1, finalV2, auditFinal, currency }) {
  if (!audit1) {
    return (
      <div className="rounded-xl border border-white/10 bg-zinc-950/60 p-8 text-center text-xs text-zinc-400">
        Audit Diff Log unlocks once Devil&apos;s Advocate completes Pass 1 critique.
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Score Transformation Banner */}
      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-xl border border-rose-500/40 bg-rose-950/25 p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-bold uppercase text-rose-300">
              Draft v1.0 (Flawed)
            </span>
            <span className="rounded-md border border-rose-500/40 bg-rose-500/20 px-2 py-0.5 font-mono text-xs font-bold text-rose-200">
              REJECTED • {audit1.critiqueScore}/100
            </span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-rose-100/85">{audit1.auditSummary}</p>
        </div>

        <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/25 p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-bold uppercase text-emerald-300">
              Final v2.0 (Hardened)
            </span>
            <span className="rounded-md border border-emerald-500/40 bg-emerald-500/20 px-2 py-0.5 font-mono text-xs font-bold text-emerald-200">
              {auditFinal ? `APPROVED • ${auditFinal.readinessScore}/100` : 'PATCHING...'}
            </span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-emerald-100/85">
            {auditFinal?.finalVerdictSummary || finalV2?.summary || 'Applying Workhorse v2 patches...'}
          </p>
        </div>
      </div>

      {/* Flaw-by-Flaw Side-by-Side Comparison */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <GitCompare className="h-4 w-4 text-violet-400" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-200">
            Flaws Caught by Devil&apos;s Advocate &rarr; Verified Resolutions
          </h3>
        </div>

        <div className="space-y-3">
          {audit1.flaws.map((flaw) => {
            const patch = finalV2?.revisionsApplied?.find((r) => r.flawId === flaw.id);
            const verified = auditFinal?.verifiedFixes?.find((v) => v.flawId === flaw.id);

            return (
              <div
                key={flaw.id}
                className="grid gap-3 rounded-xl border border-white/10 bg-zinc-950/70 p-3.5 lg:grid-cols-2"
              >
                {/* Left: Draft v1 Flaw */}
                <div className="rounded-lg border border-rose-500/25 bg-rose-950/20 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold text-rose-300">
                      <AlertOctagon className="h-3.5 w-3.5" />
                      {flaw.id} • {flaw.category}
                    </span>
                    <span className="rounded bg-rose-500/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-rose-200">
                      {flaw.severity}
                    </span>
                  </div>
                  <div className="mt-1.5 text-xs font-bold text-white">{flaw.title}</div>
                  <div className="mt-1 text-[11px] text-zinc-300">
                    <span className="font-semibold text-rose-300">Evidence in v1: </span>
                    {flaw.evidenceInDraft}
                  </div>
                  <div className="mt-1 text-[11px] text-zinc-400">
                    <span className="font-semibold text-zinc-300">Failure Mode: </span>
                    {flaw.realWorldFailureMode}
                  </div>
                </div>

                {/* Right: Hardened v2 Resolution */}
                <div className="rounded-lg border border-emerald-500/25 bg-emerald-950/20 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold text-emerald-300">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      v2.0 HARDENED PATCH
                    </span>
                    <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-emerald-200">
                      {verified?.verificationStatus || 'RESOLVED'}
                    </span>
                  </div>
                  <div className="mt-1.5 text-xs font-semibold text-white">
                    {patch?.patchSummary || flaw.requiredFix}
                  </div>
                  <div className="mt-1.5 flex items-start gap-1.5 text-[11px] text-emerald-200/90">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                    <span>{verified?.auditorNote || 'Verified resolved in Final v2.0 deliverable.'}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Budget v1 vs v2 Side-by-Side Comparison */}
      {draftV1 && finalV2 && (
        <div className="rounded-xl border border-white/10 bg-zinc-950/60 p-4">
          <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-zinc-200">
            Budget Rebalance Diff (v1 Draft &rarr; v2 Hardened)
          </h3>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {finalV2.budget.items.map((v2Item) => {
              const v1Match = draftV1.budget.items.find((i) => i.category === v2Item.category);
              const v1Amt = v1Match?.allocatedAmount || 0;
              const delta = v2Item.allocatedAmount - v1Amt;
              return (
                <div
                  key={v2Item.id}
                  className="rounded-lg border border-white/10 bg-zinc-900/70 p-2.5 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-zinc-200">{v2Item.category}</span>
                    {delta !== 0 && (
                      <span
                        className={`font-mono text-[10px] font-bold ${
                          delta > 0 ? 'text-emerald-300' : 'text-amber-300'
                        }`}
                      >
                        {delta > 0 ? '+' : ''}
                        {formatCurrency(delta, currency)}
                      </span>
                    )}
                  </div>
                  <div className="mt-1.5 flex items-center gap-2 font-mono text-[11px]">
                    <span className="text-zinc-500 line-through">
                      {formatCurrency(v1Amt, currency)}
                    </span>
                    <ArrowRight className="h-3 w-3 text-zinc-500" />
                    <span className="font-bold text-white">
                      {formatCurrency(v2Item.allocatedAmount, currency)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
