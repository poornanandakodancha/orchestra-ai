import React, { useState, useEffect } from 'react';
import { KeyRound, X, Sparkles, PlayCircle, ShieldCheck, ExternalLink } from 'lucide-react';

export default function ApiKeyModal({
  isOpen,
  onClose,
  currentKey,
  serverKeyConfigured,
  envKeyConfigured,
  onSaveKey,
  onUseSimulation,
}) {
  const [inputKey, setInputKey] = useState(currentKey || '');

  useEffect(() => {
    setInputKey(currentKey || '');
  }, [currentKey, isOpen]);

  if (!isOpen) return null;

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-white/15 bg-zinc-950 p-5 shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-violet-500/40 bg-violet-500/15">
              <KeyRound className="h-4.5 w-4.5 text-violet-300" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Gemini 2.5 Flash Configuration</h3>
              <p className="text-xs text-zinc-400">
                Required for live multi-agent orchestration via `@google/genai`
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-zinc-400 hover:bg-white/10 hover:text-white"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          {(serverKeyConfigured || envKeyConfigured) && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3 text-xs text-emerald-200">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>
                Environment key detected ({serverKeyConfigured ? 'Server GEMINI_API_KEY' : 'VITE_GEMINI_API_KEY'}). Live Gemini calls are enabled by default.
              </span>
            </div>
          )}

          <div>
            <label className="mb-1.5 flex items-center justify-between text-xs font-medium text-zinc-300">
              <span>Enter Google Gemini API Key</span>
              <a
                href="https://aistudio.google.com/apikey"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[11px] text-cyan-400 hover:underline"
              >
                Get free key <ExternalLink className="h-3 w-3" />
              </a>
            </label>
            <input
              type="password"
              value={inputKey}
              onChange={(e) => setInputKey(e.target.value)}
              placeholder="AIzaSy..."
              className="w-full rounded-xl border border-white/15 bg-zinc-900 px-3 py-2.5 font-mono text-xs text-white placeholder-zinc-500 outline-none focus:border-violet-500"
            />
            <p className="mt-1.5 text-[11px] text-zinc-500">
              Stored locally in your browser session only (`localStorage`) so deployed demos work seamlessly during judging.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              disabled={!inputKey.trim()}
              onClick={() => onSaveKey(inputKey.trim())}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-600 px-4 py-2.5 text-xs font-bold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Sparkles className="h-4 w-4" />
              Save Key &amp; Use Live Gemini 2.5
            </button>

            <button
              type="button"
              onClick={onUseSimulation}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/15 px-4 py-2.5 text-xs font-bold text-amber-200 transition hover:bg-amber-500/25"
            >
              <PlayCircle className="h-4 w-4" />
              Run Demo Simulation (No Key)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
