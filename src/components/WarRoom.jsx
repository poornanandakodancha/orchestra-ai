import React, { useState, useEffect, useRef } from 'react';
import {
  BrainCircuit,
  Cog,
  Flame,
  ArrowRight,
  ArrowLeftRight,
  AlertOctagon,
  CheckCircle2,
  Terminal,
  ChevronDown,
  ChevronUp,
  Network,
} from 'lucide-react';

export default function WarRoom({
  pipelineState,
  logs,
  mastermind,
  draftV1,
  audit1,
  finalV2,
  auditFinal,
  errorMsg,
  onFallbackToSimulation,
  onOpenApiKeyModal,
}) {
  const [showBlueprint, setShowBlueprint] = useState(false);
  const feedEndRef = useRef(null);

  useEffect(() => {
    if (feedEndRef.current) {
      feedEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [logs.length]);

  const { activeAgent, phaseLabel, loopStatus } = pipelineState;

  const mastermindStatus = (() => {
    if (activeAgent === 'mastermind') return { label: 'ANALYZING', tone: 'violet', active: true };
    if (mastermind) return { label: `LOCKED • ${mastermind.riskPriorityLevel}`, tone: 'emerald', active: false };
    return { label: 'STANDBY', tone: 'zinc', active: false };
  })();

  const workhorseStatus = (() => {
    if (activeAgent === 'workhorse' && loopStatus === 'patching') {
      return { label: 'PATCHING v2.0', tone: 'cyan', active: true };
    }
    if (activeAgent === 'workhorse') return { label: 'BUILDING v1.0', tone: 'cyan', active: true };
    if (finalV2) return { label: 'v2.0 HARDENED', tone: 'emerald', active: false };
    if (draftV1) return { label: 'v1.0 DRAFTED', tone: 'amber', active: false };
    return { label: 'STANDBY', tone: 'zinc', active: false };
  })();

  const auditorStatus = (() => {
    if (activeAgent === 'devils_advocate' && loopStatus === 'verifying') {
      return { label: 'VERIFYING FIXES', tone: 'amber', active: true };
    }
    if (activeAgent === 'devils_advocate') return { label: 'AUDITING v1.0', tone: 'rose', active: true };
    if (auditFinal) {
      return { label: `APPROVED • ${auditFinal.readinessScore}/100`, tone: 'emerald', active: false };
    }
    if (loopStatus === 'rejected' || (audit1 && !auditFinal)) {
      return { label: `REJECTED • ${audit1?.critiqueScore}/100`, tone: 'rose', active: false };
    }
    return { label: 'STANDBY', tone: 'zinc', active: false };
  })();

  const toneStyles = {
    violet: 'border-violet-500/50 bg-violet-500/10 text-violet-200',
    cyan: 'border-cyan-500/50 bg-cyan-500/10 text-cyan-200',
    amber: 'border-amber-500/50 bg-amber-500/10 text-amber-200',
    rose: 'border-rose-500/60 bg-rose-500/15 text-rose-200',
    emerald: 'border-emerald-500/50 bg-emerald-500/10 text-emerald-200',
    zinc: 'border-white/10 bg-zinc-950/60 text-zinc-400',
  };

  const badgeStyles = {
    violet: 'bg-violet-500/20 text-violet-300 border-violet-500/40',
    cyan: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
    amber: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    rose: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
    emerald: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    zinc: 'bg-zinc-800 text-zinc-400 border-zinc-700',
  };

  return (
    <section className="no-print flex flex-col gap-4 rounded-2xl border border-white/10 bg-zinc-900/65 p-4 backdrop-blur-md sm:p-5">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="flex h-2.5 w-2.5 rounded-full bg-cyan-400 shadow-[0_0_10px_#22d3ee]" />
          <h2 className="text-sm font-bold uppercase tracking-wider text-white">
            Live Agent War Room
          </h2>
          <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[11px] text-zinc-300">
            {phaseLabel || 'Ready to orchestrate'}
          </span>
        </div>

        {mastermind && (
          <button
            type="button"
            onClick={() => setShowBlueprint((s) => !s)}
            className="flex items-center gap-1.5 rounded-lg border border-violet-500/30 bg-violet-500/10 px-2.5 py-1 text-xs font-medium text-violet-200 transition hover:bg-violet-500/20"
          >
            <Network className="h-3.5 w-3.5" />
            <span>Mastermind Graph ({mastermind.criticalDependencies?.length || 0} deps)</span>
            {showBlueprint ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>
        )}
      </div>

      {/* Visual Node Pipeline: Mastermind -> Workhorse <-> Devil's Advocate */}
      <div className="grid grid-cols-1 items-center gap-3 lg:grid-cols-[1fr_auto_1fr_auto_1fr]">
        {/* Node 1: Mastermind */}
        <div className={`relative rounded-xl border p-3.5 transition-all ${toneStyles[mastermindStatus.tone]}`}>
          {mastermindStatus.active && (
            <div className="animate-pulse-ring pointer-events-none absolute inset-0 rounded-xl border border-violet-400/60" />
          )}
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-black/30">
                <BrainCircuit className="h-5 w-5 text-violet-300" />
              </div>
              <div>
                <div className="text-xs font-bold text-white">1. The Mastermind</div>
                <div className="text-[11px] text-zinc-400">Architect &amp; Strategist</div>
              </div>
            </div>
            <span className={`rounded-md border px-2 py-0.5 font-mono text-[10px] font-bold ${badgeStyles[mastermindStatus.tone]}`}>
              {mastermindStatus.label}
            </span>
          </div>
        </div>

        {/* Connector 1 -> 2 */}
        <div className="hidden items-center justify-center lg:flex">
          <div className="flex items-center gap-1 text-zinc-500">
            <div className={`h-0.5 w-6 rounded ${mastermind ? 'bg-violet-400' : 'bg-zinc-700'}`} />
            <ArrowRight className={`h-4 w-4 ${mastermind ? 'text-violet-400' : 'text-zinc-600'}`} />
          </div>
        </div>

        {/* Node 2: Workhorse */}
        <div className={`relative rounded-xl border p-3.5 transition-all ${toneStyles[workhorseStatus.tone]}`}>
          {workhorseStatus.active && (
            <div className="animate-pulse-ring pointer-events-none absolute inset-0 rounded-xl border border-cyan-400/60" />
          )}
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-black/30">
                <Cog className={`h-5 w-5 text-cyan-300 ${workhorseStatus.active ? 'animate-spin' : ''}`} />
              </div>
              <div>
                <div className="text-xs font-bold text-white">2. The Workhorse</div>
                <div className="text-[11px] text-zinc-400">Execution &amp; Logistics</div>
              </div>
            </div>
            <span className={`rounded-md border px-2 py-0.5 font-mono text-[10px] font-bold ${badgeStyles[workhorseStatus.tone]}`}>
              {workhorseStatus.label}
            </span>
          </div>
        </div>

        {/* Connector 2 <-> 3 (Feedback Loop) */}
        <div className="hidden flex-col items-center justify-center gap-0.5 lg:flex">
          <ArrowLeftRight
            className={`h-5 w-5 ${
              loopStatus === 'rejected' || loopStatus === 'patching'
                ? 'text-rose-400'
                : auditFinal
                ? 'text-emerald-400'
                : 'text-zinc-600'
            }`}
          />
          <span className="font-mono text-[9px] uppercase tracking-wider text-zinc-500">
            {loopStatus === 'rejected' || loopStatus === 'patching' ? 'RETRY' : 'AUDIT'}
          </span>
        </div>

        {/* Node 3: Devil's Advocate */}
        <div className={`relative rounded-xl border p-3.5 transition-all ${toneStyles[auditorStatus.tone]}`}>
          {auditorStatus.active && (
            <div className="animate-pulse-ring pointer-events-none absolute inset-0 rounded-xl border border-rose-400/60" />
          )}
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-black/30">
                <Flame className="h-5 w-5 text-rose-300" />
              </div>
              <div>
                <div className="text-xs font-bold text-white">3. Devil&apos;s Advocate</div>
                <div className="text-[11px] text-zinc-400">Adversarial Quality Gate</div>
              </div>
            </div>
            <span className={`rounded-md border px-2 py-0.5 font-mono text-[10px] font-bold ${badgeStyles[auditorStatus.tone]}`}>
              {auditorStatus.label}
            </span>
          </div>
        </div>
      </div>

      {/* Collapsible Mastermind Delegation & Dependencies Drawer */}
      {showBlueprint && mastermind && (
        <div className="grid gap-3 rounded-xl border border-violet-500/25 bg-zinc-950/70 p-3.5 md:grid-cols-2">
          <div>
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-violet-300">
              Critical Lead-Time Dependencies
            </h3>
            <div className="space-y-2">
              {mastermind.criticalDependencies?.map((dep) => (
                <div key={dep.id} className="rounded-lg border border-white/5 bg-zinc-900/70 p-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-white">{dep.title}</span>
                    <span className="font-mono text-[10px] text-amber-300">T-{dep.leadTimeDays}d</span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-zinc-400">{dep.dependencyReason}</p>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-cyan-300">
              Task Delegation Graph &rarr; Workhorse
            </h3>
            <div className="space-y-2">
              {mastermind.taskDelegationGraph?.map((node) => (
                <div key={node.taskId} className="rounded-lg border border-white/5 bg-zinc-900/70 p-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-white">{node.title}</span>
                    <span className="font-mono text-[10px] text-cyan-300">{node.taskId}</span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-zinc-400">{node.objective}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Error Recovery Banner */}
      {errorMsg && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-500/40 bg-rose-950/40 p-3 text-xs text-rose-200">
          <div>
            <span className="font-bold">Pipeline Halted:</span> {errorMsg}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenApiKeyModal}
              className="rounded-lg border border-white/15 bg-white/10 px-2.5 py-1 font-semibold text-white hover:bg-white/20"
            >
              Update API Key
            </button>
            <button
              type="button"
              onClick={onFallbackToSimulation}
              className="rounded-lg bg-amber-500 px-2.5 py-1 font-semibold text-zinc-950 hover:bg-amber-400"
            >
              Run Demo Simulation Instead
            </button>
          </div>
        </div>
      )}

      {/* Live Streaming Agent Thought & Debate Feed */}
      <div className="rounded-xl border border-white/10 bg-[#070709] p-3">
        <div className="mb-2 flex items-center justify-between border-b border-white/5 pb-2">
          <div className="flex items-center gap-2">
            <Terminal className="h-3.5 w-3.5 text-zinc-400" />
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              Agent Thought &amp; Debate Stream
            </span>
          </div>
          <span className="font-mono text-[10px] text-zinc-500">
            {logs.length} {logs.length === 1 ? 'event' : 'events'}
          </span>
        </div>

        <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
          {logs.length === 0 ? (
            <div className="py-6 text-center text-xs text-zinc-500">
              Select a Quick Demo Preset or fill mission parameters, then click{' '}
              <span className="font-semibold text-zinc-300">Launch Agent Pipeline</span> to watch the 3-agent orchestration live.
            </div>
          ) : (
            logs.map((entry) => {
              if (entry.type === 'rejection') {
                return (
                  <div
                    key={entry.id}
                    className="rounded-xl border border-rose-500/50 bg-gradient-to-r from-rose-950/75 to-rose-900/20 p-3 shadow-lg shadow-rose-950/30"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <AlertOctagon className="h-4 w-4 text-rose-400" />
                        <span className="font-mono text-xs font-bold text-rose-200">
                          {entry.title}
                        </span>
                      </div>
                      <span className="font-mono text-[10px] text-rose-300/80">{entry.timestamp}</span>
                    </div>
                    {Array.isArray(entry.flaws) && entry.flaws.length > 0 ? (
                      <div className="mt-2 space-y-1.5">
                        {entry.flaws.map((flaw) => (
                          <div
                            key={flaw.id}
                            className="rounded-lg border border-rose-500/25 bg-black/30 px-2.5 py-1.5 text-[11px]"
                          >
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="rounded bg-rose-500/25 px-1.5 py-0.5 font-mono text-[10px] font-bold text-rose-200">
                                {flaw.severity} • {flaw.category}
                              </span>
                              <span className="font-semibold text-white">{flaw.title}</span>
                            </div>
                            <div className="mt-0.5 text-rose-100/80">{flaw.evidenceInDraft}</div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-1.5 text-xs text-rose-100/90">{entry.detail}</p>
                    )}
                  </div>
                );
              }

              if (entry.type === 'approved') {
                return (
                  <div
                    key={entry.id}
                    className="rounded-xl border border-emerald-500/50 bg-gradient-to-r from-emerald-950/70 to-emerald-900/20 p-3 shadow-lg shadow-emerald-950/30"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                        <span className="font-mono text-xs font-bold text-emerald-200">
                          {entry.title}
                        </span>
                      </div>
                      <span className="font-mono text-[10px] text-emerald-300/80">{entry.timestamp}</span>
                    </div>
                    <p className="mt-1.5 text-xs text-emerald-100/90">{entry.detail}</p>
                  </div>
                );
              }

              const agentTagColor =
                entry.agent === 'Mastermind'
                  ? 'text-violet-300 bg-violet-500/15 border-violet-500/30'
                  : entry.agent === 'Workhorse'
                  ? 'text-cyan-300 bg-cyan-500/15 border-cyan-500/30'
                  : 'text-amber-300 bg-amber-500/15 border-amber-500/30';

              return (
                <div
                  key={entry.id}
                  className="rounded-lg border border-white/5 bg-zinc-900/50 px-3 py-2 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold ${agentTagColor}`}>
                        {entry.agent}
                      </span>
                      <span className="font-semibold text-zinc-100">{entry.title}</span>
                    </div>
                    <span className="font-mono text-[10px] text-zinc-500">{entry.timestamp}</span>
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-zinc-400">{entry.detail}</p>
                </div>
              );
            })
          )}
          <div ref={feedEndRef} />
        </div>
      </div>
    </section>
  );
}
