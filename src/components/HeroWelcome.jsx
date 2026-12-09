import React from 'react';
import {
  BrainCircuit,
  Cog,
  Flame,
  Sparkles,
  Rocket,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import SafeEventImage from './SafeEventImage.jsx';
import { formatCurrency } from '../data/presets.js';

const HERO_IMAGE_URL =
  'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1400&q=80';

const AGENT_STEPS = [
  {
    id: 'mastermind',
    step: '01',
    name: 'The Mastermind',
    role: 'Task Architect & Strategist',
    description:
      'Calculates per-guest constraints, flags date lead-time bottlenecks, and delegates an execution blueprint.',
    icon: BrainCircuit,
    accent: 'border-violet-500/35 bg-violet-500/10 text-violet-300',
    iconColor: 'text-violet-300',
  },
  {
    id: 'workhorse',
    step: '02',
    name: 'The Workhorse',
    role: 'Execution & Logistics Engine',
    description:
      'Builds the minute-by-minute schedule, exact 100% budget split, and role-based checklist — then patches v2.',
    icon: Cog,
    accent: 'border-cyan-500/35 bg-cyan-500/10 text-cyan-300',
    iconColor: 'text-cyan-300',
  },
  {
    id: 'auditor',
    step: '03',
    name: "Devil's Advocate",
    role: 'Adversarial Quality Gate',
    description:
      'Stress-tests Draft v1, rejects flaws (~68/100), forces Pass 2 hardening, and certifies 95+/100 readiness.',
    icon: Flame,
    accent: 'border-rose-500/35 bg-rose-500/10 text-rose-300',
    iconColor: 'text-rose-300',
  },
];

export default function HeroWelcome({ form, selectedPreset, onLaunch, isRunning }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-zinc-950/80 shadow-2xl">
      {/* Cinematic Hero Banner */}
      <div className="group relative min-h-[250px] w-full overflow-hidden sm:min-h-[270px]">
        <div className="pointer-events-none absolute inset-0">
          <SafeEventImage
            src={HERO_IMAGE_URL}
            alt="OrchestraAI Autonomous Event Command Center stage"
            className="h-full w-full"
            fallbackClassName="bg-gradient-to-br from-violet-950 via-zinc-950 to-cyan-950"
          />
        </div>

        {/* Dark Gradient Overlays */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090B] via-[#09090B]/75 to-transparent" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#09090B]/95 via-[#09090B]/65 to-transparent" />

        {/* Overlay Content */}
        <div className="relative z-10 flex h-full flex-col justify-end p-5 sm:p-7">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/40 bg-violet-500/20 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-violet-200 backdrop-blur-md">
              <Sparkles className="h-3 w-3 text-cyan-300" />
              AUTONOMOUS MULTI-AGENT ORCHESTRATION
            </span>
            {selectedPreset && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/50 px-2.5 py-1 font-mono text-[10px] text-zinc-200 backdrop-blur-md">
                Preset Ready: {selectedPreset.name}
              </span>
            )}
          </div>

          <h3 className="mt-3 max-w-2xl text-xl font-extrabold tracking-tight text-white sm:text-2xl lg:text-3xl">
            Turn Complex Event Chaos Into an Audited Execution Plan
          </h3>

          <p className="mt-2 max-w-xl text-xs leading-relaxed text-zinc-300 sm:text-sm">
            Armed with strict Gemini structured JSON outputs and a mandatory adversarial audit loop, OrchestraAI plans, stress-tests, and hardens your{' '}
            <span className="font-semibold text-white">{form.eventType}</span> ({form.guestCount} guests •{' '}
            {formatCurrency(form.totalBudget, form.currency)}) before doors open.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={isRunning}
              onClick={onLaunch}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-cyan-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-violet-950/60 transition hover:brightness-110 active:scale-[0.99] disabled:opacity-60"
            >
              <Rocket className="h-3.5 w-3.5" />
              <span>Launch Agent Pipeline</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>

            <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1.5 font-mono text-[11px] text-emerald-300 backdrop-blur-md">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              Mandatory Pass 1 &rarr; Pass 2 Quality Gate
            </span>
          </div>
        </div>
      </div>

      {/* 3 Quick-Start Agent Collaboration Cards */}
      <div className="grid gap-3 border-t border-white/10 bg-[#09090B]/90 p-4 sm:grid-cols-3 sm:p-5">
        {AGENT_STEPS.map((agent) => {
          const Icon = agent.icon;
          return (
            <div
              key={agent.id}
              className="flex flex-col justify-between rounded-xl border border-white/10 bg-zinc-900/60 p-3.5 transition hover:border-white/20"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border ${agent.accent}`}>
                    <Icon className={`h-4 w-4 ${agent.iconColor}`} />
                  </div>
                  <span className="font-mono text-[10px] font-bold tracking-wider text-zinc-500">
                    AGENT {agent.step}
                  </span>
                </div>
                <h4 className="mt-2.5 text-xs font-bold text-white">{agent.name}</h4>
                <div className="text-[11px] font-medium text-zinc-400">{agent.role}</div>
                <p className="mt-1.5 text-[11px] leading-relaxed text-zinc-400">
                  {agent.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
