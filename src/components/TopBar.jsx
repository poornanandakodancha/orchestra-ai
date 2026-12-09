import React, { useState, useRef, useEffect } from 'react';
import {
  Cpu,
  KeyRound,
  FileDown,
  Printer,
  Copy,
  Check,
  ShieldCheck,
  Sparkles,
  ChevronDown,
} from 'lucide-react';

export default function TopBar({
  hasPlan,
  isRunning,
  apiKeySource, // 'env' | 'server' | 'custom' | 'simulation' | 'none'
  audit1,
  auditFinal,
  onOpenApiKeyModal,
  onExportMarkdown,
  onPrintPdf,
  onCopyJson,
}) {
  const [copied, setCopied] = useState(false);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    function handleOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setExportMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleCopy = async () => {
    const ok = await onCopyJson();
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const modeBadge = (() => {
    if (apiKeySource === 'env' || apiKeySource === 'server' || apiKeySource === 'custom') {
      return {
        label: 'LIVE • gemini-2.5-flash',
        cls: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
        dot: 'bg-emerald-400',
      };
    }
    if (apiKeySource === 'simulation') {
      return {
        label: 'DEMO SIMULATION',
        cls: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
        dot: 'bg-amber-400',
      };
    }
    return {
      label: 'API KEY NEEDED',
      cls: 'border-zinc-700 bg-zinc-800/70 text-zinc-300',
      dot: 'bg-zinc-400',
    };
  })();

  return (
    <header className="no-print sticky top-0 z-30 border-b border-white/10 bg-[#09090B]/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-violet-500/40 bg-gradient-to-br from-violet-600/30 via-fuchsia-600/20 to-cyan-500/20 shadow-lg shadow-violet-950/40">

            <img
  src="/logo.png.png"
  alt="OrchestraAI Logo"
  className="h-full w-full rounded-xl object-cover"
/>
            {isRunning && (
              <span className="absolute -right-1 -top-1 flex h-3 w-3">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-75" />
                <span className="relative inline-flex h-3 w-3 rounded-full bg-cyan-400" />
              </span>
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold tracking-tight text-white sm:text-lg">
                OrchestraAI
              </h1>
              <span className="hidden rounded-md border border-violet-500/30 bg-violet-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-violet-300 sm:inline-block">
                3-Agent Command Center
              </span>
            </div>
            <p className="text-xs text-zinc-400">
              Mastermind &rarr; Workhorse &#8644; Devil&apos;s Advocate Autonomous Pipeline
            </p>
          </div>
        </div>

        {/* Utility & Export Actions */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Quality Gate Score Pill */}
          {auditFinal ? (
            <div className="flex items-center gap-1.5 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-1.5 font-mono text-xs font-semibold text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              <span>
                {audit1?.critiqueScore || 67} &rarr; {auditFinal.readinessScore}/100 APPROVED
              </span>
            </div>
          ) : audit1 ? (
            <div className="flex items-center gap-1.5 rounded-lg border border-rose-500/35 bg-rose-500/10 px-2.5 py-1.5 font-mono text-xs font-semibold text-rose-300">
              <span>PASS 1: {audit1.critiqueScore}/100 REJECTED</span>
            </div>
          ) : null}

          {/* API Mode / Key Button */}
          <button
            type="button"
            onClick={onOpenApiKeyModal}
            className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition hover:brightness-110 ${modeBadge.cls}`}
            title="Configure Gemini API Key or Simulation Mode"
          >
            <span className={`h-2 w-2 rounded-full ${modeBadge.dot}`} />
            <KeyRound className="h-3.5 w-3.5" />
            <span className="font-mono text-[11px]">{modeBadge.label}</span>
          </button>

          {/* Copy JSON */}
          <button
            type="button"
            disabled={!hasPlan}
            onClick={handleCopy}
            className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-zinc-900/90 px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-white/20 hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span className="text-emerald-300">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-zinc-400" />
                <span>Copy JSON</span>
              </>
            )}
          </button>

          {/* Export Event Bible Dropdown */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              disabled={!hasPlan}
              onClick={() => setExportMenuOpen((prev) => !prev)}
              className="flex items-center gap-1.5 rounded-lg border border-violet-500/40 bg-violet-600/20 px-3 py-1.5 text-xs font-semibold text-violet-100 transition hover:bg-violet-600/35 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Sparkles className="h-3.5 w-3.5 text-violet-300" />
              <span>Export Complete Event Bible (.MD / Print PDF)</span>
              <ChevronDown className="h-3.5 w-3.5 text-violet-300" />
            </button>

            {exportMenuOpen && hasPlan && (
              <div className="absolute right-0 mt-2 w-60 rounded-xl border border-white/15 bg-zinc-950/95 p-1.5 shadow-2xl backdrop-blur-xl">
                <button
                  type="button"
                  onClick={() => {
                    setExportMenuOpen(false);
                    onExportMarkdown();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-zinc-200 transition hover:bg-white/10"
                >
                  <FileDown className="h-4 w-4 text-cyan-400" />
                  <div>
                    <div className="font-semibold">Download Markdown (.MD)</div>
                    <div className="text-[11px] text-zinc-400">Complete Event Bible document</div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setExportMenuOpen(false);
                    onPrintPdf();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-zinc-200 transition hover:bg-white/10"
                >
                  <Printer className="h-4 w-4 text-violet-400" />
                  <div>
                    <div className="font-semibold">Print / Save as PDF</div>
                    <div className="text-[11px] text-zinc-400">Formatted print-ready view</div>
                  </div>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
