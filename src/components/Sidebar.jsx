import React from 'react';
import {
  Rocket,
  Zap,
  Calendar,
  Users,
  Wallet,
  Sparkles,
  FileText,
  Loader2,
  AlertTriangle,
  Play,
} from 'lucide-react';
import {
  DEMO_PRESETS,
  EVENT_TYPES,
  formatCurrency,
  getDaysUntil,
  getFutureDateString,
} from '../data/presets.js';
import SafeEventImage from './SafeEventImage.jsx';

export default function Sidebar({
  form,
  onChange,
  onApplyPreset,
  onQuickRunPreset,
  onLaunch,
  isRunning,
  activePresetId,
}) {
  const daysUntil = getDaysUntil(form.eventDate);
  const perGuest = Math.round(
    (Number(form.totalBudget) || 0) / Math.max(1, Number(form.guestCount) || 1)
  );
  const selectedPreset = DEMO_PRESETS.find((p) => p.id === activePresetId) || null;

  const urgencyColor =
    daysUntil <= 14
      ? 'text-rose-400 bg-rose-500/10 border-rose-500/30'
      : daysUntil <= 30
      ? 'text-amber-300 bg-amber-500/10 border-amber-500/30'
      : 'text-emerald-300 bg-emerald-500/10 border-emerald-500/30';

  return (
    <aside className="no-print flex flex-col gap-4">
      {/* Quick Demo Presets */}
      <div className="rounded-2xl border border-white/10 bg-zinc-900/60 p-4 backdrop-blur-md">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="h-4 w-4 text-amber-400" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-200">
              Quick Demo Presets
            </h2>
          </div>
          <span className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
            1-CLICK FILL
          </span>
        </div>

        <div className="grid gap-2">
          {DEMO_PRESETS.map((preset) => {
            const isSelected = activePresetId === preset.id;
            const ringMap = {
              violet: isSelected
                ? 'border-violet-400/70 bg-violet-500/15'
                : 'border-white/10 bg-zinc-950/60 hover:border-violet-500/40',
              amber: isSelected
                ? 'border-amber-400/70 bg-amber-500/15'
                : 'border-white/10 bg-zinc-950/60 hover:border-amber-500/40',
              cyan: isSelected
                ? 'border-cyan-400/70 bg-cyan-500/15'
                : 'border-white/10 bg-zinc-950/60 hover:border-cyan-500/40',
            };
            const presetPayload = {
              id: preset.id,
              eventType: preset.eventType,
              eventDate: getFutureDateString(preset.daysAhead),
              totalBudget: preset.totalBudget,
              currency: preset.currency,
              guestCount: preset.guestCount,
              specialNotes: preset.specialNotes,
            };
            return (
              <div
                key={preset.id}
                role="button"
                tabIndex={0}
                onClick={() => !isRunning && onApplyPreset(presetPayload)}
                onKeyDown={(e) => {
                  if (!isRunning && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    onApplyPreset(presetPayload);
                  }
                }}
                className={`group flex cursor-pointer flex-col overflow-hidden rounded-xl border text-left transition ${
                  isRunning ? 'pointer-events-none opacity-50' : ''
                } ${ringMap[preset.badgeColor]}`}
              >
                {/* Preset Thumbnail Banner */}
                <div className="relative h-14 w-full overflow-hidden">
                  <SafeEventImage
                    src={preset.imageUrl}
                    alt={preset.name}
                    className="h-full w-full"
                    fallbackClassName={preset.fallbackGradient}
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/55 to-transparent" />
                  <div className="absolute inset-x-2.5 bottom-1.5 flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-bold text-white drop-shadow group-hover:text-violet-200">
                      {preset.name}
                    </span>
                    <span className="shrink-0 rounded bg-black/60 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-zinc-200 backdrop-blur-sm">
                      {formatCurrency(preset.totalBudget, preset.currency)}
                    </span>
                  </div>
                </div>

                {/* Preset Meta & Quick Run */}
                <div className="flex w-full items-center justify-between gap-2 px-2.5 py-2">
                  <div className="flex min-w-0 items-center gap-1.5 truncate text-[11px] text-zinc-400">
                    <span>{preset.guestCount} guests</span>
                    <span>•</span>
                    <span className="truncate">{preset.tag}</span>
                  </div>
                  {onQuickRunPreset && (
                    <button
                      type="button"
                      disabled={isRunning}
                      onClick={(e) => {
                        e.stopPropagation();
                        onQuickRunPreset(presetPayload);
                      }}
                      title="1-Click Fill & Run Pipeline"
                      className="inline-flex shrink-0 items-center gap-1 rounded-md border border-violet-400/40 bg-violet-500/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-violet-200 transition hover:bg-violet-500/40"
                    >
                      <Play className="h-2.5 w-2.5 fill-current" />
                      Run
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mission Parameters Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onLaunch();
        }}
        className="flex flex-col gap-3.5 overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/60 p-4 backdrop-blur-md"
      >
        {selectedPreset && (
          <div className="group relative -mx-4 -mt-4 mb-1 h-24 overflow-hidden border-b border-white/10">
            <SafeEventImage
              src={selectedPreset.imageUrl}
              alt={selectedPreset.name}
              className="h-full w-full"
              fallbackClassName={selectedPreset.fallbackGradient}
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/80 to-zinc-950/25" />
            <div className="absolute inset-x-4 bottom-2.5 flex flex-col gap-0.5">
              <div className="font-mono text-[9px] font-bold uppercase tracking-wider text-cyan-300">
                Selected Event Cover
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-xs font-bold text-white">{selectedPreset.name}</span>
                <span className="shrink-0 rounded bg-black/65 px-1.5 py-0.5 font-mono text-[9px] text-zinc-200 backdrop-blur-sm">
                  {selectedPreset.tag}
                </span>
              </div>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-violet-400" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-200">
              Mission Parameters
            </h2>
          </div>
          <span className={`rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold ${urgencyColor}`}>
            T-{daysUntil}d
          </span>
        </div>

        {/* Event Type */}
        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-300">
            Event Type
          </label>
          <input
            type="text"
            list="event-type-options"
            required
            value={form.eventType}
            onChange={(e) => onChange({ eventType: e.target.value })}
            placeholder="e.g., Tech Hackathon, Wedding..."
            className="w-full rounded-xl border border-white/10 bg-zinc-950/80 px-3 py-2 text-sm text-white placeholder-zinc-500 outline-none transition focus:border-violet-500 focus:ring-1 focus:ring-violet-500/40"
          />
          <datalist id="event-type-options">
            {EVENT_TYPES.map((t) => (
              <option key={t} value={t} />
            ))}
          </datalist>
        </div>

        {/* Event Date */}
        <div>
          <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-zinc-300">
            <Calendar className="h-3.5 w-3.5 text-zinc-400" />
            Event Date
          </label>
          <input
            type="date"
            required
            value={form.eventDate}
            onChange={(e) => onChange({ eventDate: e.target.value })}
            className="w-full rounded-xl border border-white/10 bg-zinc-950/80 px-3 py-2 font-mono text-sm text-white outline-none transition focus:border-violet-500 focus:ring-1 focus:ring-violet-500/40"
          />
          {daysUntil <= 14 && (
            <p className="mt-1 flex items-center gap-1 text-[11px] text-rose-400">
              <AlertTriangle className="h-3 w-3" />
              Compressed lead time detected ({daysUntil} days)
            </p>
          )}
        </div>

        {/* Total Budget + Currency */}
        <div>
          <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-zinc-300">
            <Wallet className="h-3.5 w-3.5 text-zinc-400" />
            Total Budget
          </label>
          <div className="flex gap-2">
            <select
              value={form.currency}
              onChange={(e) => onChange({ currency: e.target.value })}
              aria-label="Currency"
              className="shrink-0 whitespace-nowrap min-w-[88px] rounded-xl border border-white/10 bg-zinc-950/80 px-2.5 py-2 font-mono text-xs font-semibold text-zinc-200 outline-none transition focus:border-violet-500"
            >
              <option value="INR">&#8377; INR</option>
              <option value="USD">$ USD</option>
            </select>
            <input
              type="number"
              min={1000}
              step={500}
              required
              value={form.totalBudget}
              onChange={(e) => onChange({ totalBudget: Number(e.target.value) })}
              className="w-full rounded-xl border border-white/10 bg-zinc-950/80 px-3 py-2 font-mono text-sm text-white outline-none transition focus:border-violet-500 focus:ring-1 focus:ring-violet-500/40"
            />
          </div>
        </div>

        {/* Guest Count */}
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="flex items-center gap-1.5 text-xs font-medium text-zinc-300">
              <Users className="h-3.5 w-3.5 text-zinc-400" />
              Number of Guests
            </label>
            <span className="font-mono text-[11px] text-cyan-300">
              {formatCurrency(perGuest, form.currency)}/guest
            </span>
          </div>
          <input
            type="number"
            min={5}
            max={50000}
            required
            value={form.guestCount}
            onChange={(e) => onChange({ guestCount: Number(e.target.value) })}
            className="w-full rounded-xl border border-white/10 bg-zinc-950/80 px-3 py-2 font-mono text-sm text-white outline-none transition focus:border-violet-500 focus:ring-1 focus:ring-violet-500/40"
          />
        </div>

        {/* Special Constraints / Theme */}
        <div>
          <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-zinc-300">
            <FileText className="h-3.5 w-3.5 text-zinc-400" />
            Special Constraints / Theme
          </label>
          <textarea
            rows={3}
            value={form.specialNotes}
            onChange={(e) => onChange({ specialNotes: e.target.value })}
            placeholder="e.g., Outdoor weather risk, AV-heavy keynote, overnight catering..."
            className="w-full resize-none rounded-xl border border-white/10 bg-zinc-950/80 px-3 py-2 text-xs leading-relaxed text-zinc-100 placeholder-zinc-500 outline-none transition focus:border-violet-500 focus:ring-1 focus:ring-violet-500/40"
          />
        </div>

        {/* Primary CTA */}
        <button
          type="submit"
          disabled={isRunning}
          className="group relative mt-1 flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-cyan-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-violet-950/50 transition hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isRunning ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Agents Orchestrating...</span>
            </>
          ) : (
            <>
              <Rocket className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              <span>Launch Agent Pipeline</span>
            </>
          )}
        </button>
      </form>
    </aside>
  );
}
