import React, { useState, useEffect, useCallback } from 'react';
import {
  CalendarClock,
  PieChart,
  ListChecks,
  GitCompare,
  Sparkles,
  BrainCircuit,
} from 'lucide-react';
import TopBar from './components/TopBar.jsx';
import Sidebar from './components/Sidebar.jsx';
import WarRoom from './components/WarRoom.jsx';
import ScheduleTab from './components/tabs/ScheduleTab.jsx';
import BudgetTab from './components/tabs/BudgetTab.jsx';
import ChecklistTab from './components/tabs/ChecklistTab.jsx';
import AuditDiffTab from './components/tabs/AuditDiffTab.jsx';
import ApiKeyModal from './components/ApiKeyModal.jsx';
import PrintView from './components/PrintView.jsx';
import { DEMO_PRESETS, getDaysUntil, getFutureDateString } from './data/presets.js';
import { checkBackendHealth, runOrchestrationPipeline } from './services/orchestrator.js';
import { buildMarkdownEventBible, downloadTextFile } from './utils/exportUtils.js';

const STORAGE_KEY = 'orchestra_gemini_api_key';

const INITIAL_PIPELINE_STATE = {
  activeAgent: 'idle',
  phaseLabel: 'Standby — Configure mission parameters to begin',
  edgeState: 'idle',
  loopStatus: 'idle',
};

function makeTimestamp() {
  return new Date().toLocaleTimeString('en-US', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export default function App() {
  const defaultPreset = DEMO_PRESETS[0];
  const [activePresetId, setActivePresetId] = useState(defaultPreset.id);
  const [form, setForm] = useState({
    eventType: defaultPreset.eventType,
    eventDate: getFutureDateString(defaultPreset.daysAhead),
    totalBudget: defaultPreset.totalBudget,
    currency: defaultPreset.currency,
    guestCount: defaultPreset.guestCount,
    specialNotes: defaultPreset.specialNotes,
  });

  // API key & execution mode state
  const envKey = (import.meta.env.VITE_GEMINI_API_KEY || '').trim();
  const [customKey, setCustomKey] = useState(() => localStorage.getItem(STORAGE_KEY) || '');
  const [serverHealth, setServerHealth] = useState({ available: false, serverKeyConfigured: false });
  const [preferSimulation, setPreferSimulation] = useState(false);
  const [apiKeyModalOpen, setApiKeyModalOpen] = useState(false);
  const [pendingLaunchAfterModal, setPendingLaunchAfterModal] = useState(false);

  // Orchestration results & logs
  const [isRunning, setIsRunning] = useState(false);
  const [pipelineState, setPipelineState] = useState(INITIAL_PIPELINE_STATE);
  const [logs, setLogs] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');
  const [lastEventInput, setLastEventInput] = useState(null);

  const [mastermind, setMastermind] = useState(null);
  const [draftV1, setDraftV1] = useState(null);
  const [audit1, setAudit1] = useState(null);
  const [finalV2, setFinalV2] = useState(null);
  const [auditFinal, setAuditFinal] = useState(null);

  // Interactive deliverable states
  const [activeTab, setActiveTab] = useState('schedule');
  const [budgetItems, setBudgetItems] = useState([]);
  const [budgetEdited, setBudgetEdited] = useState(false);
  const [checkedIds, setCheckedIds] = useState(() => new Set());

  useEffect(() => {
    checkBackendHealth().then(setServerHealth);
  }, []);

  const apiKeySource = (() => {
    if (preferSimulation) return 'simulation';
    if (customKey.trim()) return 'custom';
    if (envKey) return 'env';
    if (serverHealth.serverKeyConfigured) return 'server';
    return 'none';
  })();

  const appendLog = useCallback((entry) => {
    setLogs((prev) => [
      ...prev,
      {
        ...entry,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp: makeTimestamp(),
      },
    ]);
  }, []);

  const executePipeline = useCallback(
    async ({ overrideMode, overrideKey, overrideForm } = {}) => {
      const targetForm = overrideForm || form;
      const effectiveKey = (overrideKey ?? (customKey.trim() || envKey)).trim();
      const useServerProxy =
        !effectiveKey && serverHealth.available && serverHealth.serverKeyConfigured;
      const mode =
        overrideMode ||
        (preferSimulation ? 'simulation' : effectiveKey || useServerProxy ? 'live' : null);

      if (!mode) {
        setPendingLaunchAfterModal(true);
        setApiKeyModalOpen(true);
        return;
      }

      const eventInput = {
        ...targetForm,
        totalBudget: Math.max(1000, Number(targetForm.totalBudget) || 1000),
        guestCount: Math.max(5, Number(targetForm.guestCount) || 5),
        daysUntilEvent: getDaysUntil(targetForm.eventDate),
      };

      setIsRunning(true);
      setErrorMsg('');
      setLogs([]);
      setMastermind(null);
      setDraftV1(null);
      setAudit1(null);
      setFinalV2(null);
      setAuditFinal(null);
      setBudgetItems([]);
      setBudgetEdited(false);
      setCheckedIds(new Set());
      setLastEventInput(eventInput);

      try {
        await runOrchestrationPipeline({
          eventInput,
          mode,
          apiKey: effectiveKey,
          useServerProxy,
          onStageChange: setPipelineState,
          onLog: appendLog,
          onPartialResult: (partial) => {
            if (partial.mastermind) setMastermind(partial.mastermind);
            if (partial.draftV1) setDraftV1(partial.draftV1);
            if (partial.audit1) setAudit1(partial.audit1);
            if (partial.finalV2) setFinalV2(partial.finalV2);
            if (partial.auditFinal) setAuditFinal(partial.auditFinal);
            if (partial.activePlan?.budget?.items) {
              setBudgetItems(partial.activePlan.budget.items);
              setBudgetEdited(false);
            }
          },
        });
      } catch (err) {
        console.error('Orchestration failed:', err);
        setErrorMsg(err?.message || 'Unexpected error calling Gemini API.');
        setPipelineState({
          activeAgent: 'idle',
          phaseLabel: 'Error encountered — recover or switch to simulation',
          edgeState: 'error',
          loopStatus: 'error',
        });
      } finally {
        setIsRunning(false);
      }
    },
    [appendLog, customKey, envKey, form, preferSimulation, serverHealth]
  );

  const handleFormChange = (patch) => {
    setActivePresetId(null);
    setForm((prev) => ({ ...prev, ...patch }));
  };

  const handleApplyPreset = (presetData) => {
    setActivePresetId(presetData.id);
    setForm({
      eventType: presetData.eventType,
      eventDate: presetData.eventDate,
      totalBudget: presetData.totalBudget,
      currency: presetData.currency,
      guestCount: presetData.guestCount,
      specialNotes: presetData.specialNotes,
    });
  };

  const handleQuickRunPreset = (presetData) => {
    handleApplyPreset(presetData);
    executePipeline({ overrideForm: presetData });
  };

  const handleUpdateBudgetItem = (itemId, newAmount) => {
    const targetTotal = lastEventInput?.totalBudget || Number(form.totalBudget) || 0;
    const sanitized = Math.max(0, Math.round(Number(newAmount) || 0));

    setBudgetItems((prev) => {
      const updated = prev.map((item) =>
        item.id === itemId ? { ...item, allocatedAmount: sanitized } : item
      );
      const nonContingencySum = updated
        .filter((item) => item.category !== 'Contingency')
        .reduce((sum, item) => sum + item.allocatedAmount, 0);
      const remainingContingency = targetTotal - nonContingencySum;

      return updated.map((item) =>
        item.category === 'Contingency'
          ? { ...item, allocatedAmount: remainingContingency }
          : item
      );
    });
    setBudgetEdited(true);
  };

  const handleResetBudget = () => {
    const sourcePlan = finalV2 || draftV1;
    if (sourcePlan?.budget?.items) {
      setBudgetItems(sourcePlan.budget.items);
      setBudgetEdited(false);
    }
  };

  const handleToggleChecklistItem = (id) => {
    setCheckedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const activePlan = finalV2 || draftV1;
  const activeEventInput = lastEventInput || {
    ...form,
    daysUntilEvent: getDaysUntil(form.eventDate),
  };

  const handleExportMarkdown = () => {
    if (!activePlan) return;
    const md = buildMarkdownEventBible({
      eventInput: activeEventInput,
      mastermind,
      draftV1,
      audit1,
      finalV2,
      auditFinal,
      budgetItems,
      checkedIds,
    });
    const slug = activeEventInput.eventType.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    downloadTextFile(`orchestra-ai-${slug}-event-bible.md`, md);
  };

  const handleCopyJson = async () => {
    if (!activePlan) return false;
    const payload = {
      eventInput: activeEventInput,
      mastermind,
      draftV1,
      audit1,
      finalV2: finalV2 ? { ...finalV2, budget: { ...finalV2.budget, items: budgetItems } } : null,
      auditFinal,
    };
    try {
      await navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
      return true;
    } catch {
      return false;
    }
  };

  const tabs = [
    {
      id: 'schedule',
      label: 'Master Schedule',
      icon: CalendarClock,
      badge: activePlan?.schedule?.length || 0,
    },
    {
      id: 'budget',
      label: 'Smart Budget Split',
      icon: PieChart,
      badge: budgetItems.length || 0,
    },
    {
      id: 'checklist',
      label: 'Action Checklist',
      icon: ListChecks,
      badge: activePlan?.checklist?.length || 0,
    },
    {
      id: 'audit',
      label: 'Audit Diff Log',
      icon: GitCompare,
      badge: audit1?.flaws?.length ? `${audit1.flaws.length} fixes` : 0,
    },
  ];

  return (
    <div className="mission-grid-bg min-h-screen bg-[#09090B] text-zinc-100">
      <TopBar
        hasPlan={Boolean(activePlan)}
        isRunning={isRunning}
        apiKeySource={apiKeySource}
        audit1={audit1}
        auditFinal={auditFinal}
        onOpenApiKeyModal={() => {
          setPendingLaunchAfterModal(false);
          setApiKeyModalOpen(true);
        }}
        onExportMarkdown={handleExportMarkdown}
        onPrintPdf={() => window.print()}
        onCopyJson={handleCopyJson}
      />

      <main className="no-print mx-auto grid max-w-[1600px] grid-cols-1 gap-5 px-4 py-5 sm:px-6 lg:grid-cols-[340px_1fr]">
        {/* Left Sidebar */}
        <Sidebar
          form={form}
          onChange={handleFormChange}
          onApplyPreset={handleApplyPreset}
          onQuickRunPreset={handleQuickRunPreset}
          onLaunch={() => executePipeline()}
          isRunning={isRunning}
          activePresetId={activePresetId}
        />

        {/* Right Main Column: War Room + Tabbed Deliverables */}
        <div className="flex min-w-0 flex-col gap-5">
          <WarRoom
            pipelineState={pipelineState}
            logs={logs}
            mastermind={mastermind}
            draftV1={draftV1}
            audit1={audit1}
            finalV2={finalV2}
            auditFinal={auditFinal}
            errorMsg={errorMsg}
            onFallbackToSimulation={() => {
              setPreferSimulation(true);
              executePipeline({ overrideMode: 'simulation' });
            }}
            onOpenApiKeyModal={() => {
              setPendingLaunchAfterModal(false);
              setApiKeyModalOpen(true);
            }}
          />

          {/* Main Workspace: Tabbed Interactive Deliverables */}
          <section className="rounded-2xl border border-white/10 bg-zinc-900/65 p-4 backdrop-blur-md sm:p-5">
            {/* Tab Navigation */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
              <div className="flex flex-wrap gap-1.5">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                        active
                          ? 'border-violet-500/50 bg-violet-600/20 text-white shadow-sm'
                          : 'border-white/5 bg-zinc-950/60 text-zinc-400 hover:border-white/15 hover:text-zinc-200'
                      }`}
                    >
                      <Icon className={`h-3.5 w-3.5 ${active ? 'text-violet-300' : 'text-zinc-500'}`} />
                      <span>{tab.label}</span>
                      {Boolean(tab.badge) && (
                        <span
                          className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] ${
                            active
                              ? 'bg-violet-500/30 text-violet-200'
                              : 'bg-white/5 text-zinc-400'
                          }`}
                        >
                          {tab.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {activePlan && (
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-zinc-950/80 px-2.5 py-1 font-mono text-[11px] text-zinc-300">
                  <Sparkles className="h-3 w-3 text-cyan-400" />
                  Active Deliverable: {activePlan.versionTag}
                </span>
              )}
            </div>

            {/* Tab Content */}
            {!activePlan ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-zinc-950/40 px-6 py-16 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-violet-500/30 bg-violet-500/10">
                  <BrainCircuit className="h-6 w-6 text-violet-300" />
                </div>
                <h3 className="mt-4 text-sm font-bold text-white">
                  Awaiting Mission Launch
                </h3>
                <p className="mt-1.5 max-w-md text-xs leading-relaxed text-zinc-400">
                  Choose a Quick Demo Preset on the left or customize your event constraints, then click{' '}
                  <span className="font-semibold text-violet-300">Launch Agent Pipeline</span> to generate your audited Schedule, Budget Split, Checklist, and Audit Diff Log.
                </p>
              </div>
            ) : activeTab === 'schedule' ? (
              <ScheduleTab draftV1={draftV1} finalV2={finalV2} />
            ) : activeTab === 'budget' ? (
              <BudgetTab
                totalBudget={activeEventInput.totalBudget}
                currency={activeEventInput.currency}
                guestCount={activeEventInput.guestCount}
                items={budgetItems}
                draftV1={draftV1}
                finalV2={finalV2}
                onUpdateItemAmount={handleUpdateBudgetItem}
                onResetBudget={handleResetBudget}
                isEdited={budgetEdited}
              />
            ) : activeTab === 'checklist' ? (
              <ChecklistTab
                items={activePlan.checklist || []}
                checkedIds={checkedIds}
                onToggleItem={handleToggleChecklistItem}
              />
            ) : (
              <AuditDiffTab
                draftV1={draftV1}
                audit1={audit1}
                finalV2={finalV2}
                auditFinal={auditFinal}
                currency={activeEventInput.currency}
              />
            )}
          </section>
        </div>
      </main>

      {/* Print-Only Complete Event Bible */}
      <PrintView
        eventInput={activeEventInput}
        mastermind={mastermind}
        activePlan={activePlan}
        audit1={audit1}
        auditFinal={auditFinal}
        budgetItems={budgetItems}
        checkedIds={checkedIds}
      />

      {/* API Key & Simulation Fallback Modal */}
      <ApiKeyModal
        isOpen={apiKeyModalOpen}
        onClose={() => {
          setApiKeyModalOpen(false);
          setPendingLaunchAfterModal(false);
        }}
        currentKey={customKey}
        serverKeyConfigured={serverHealth.serverKeyConfigured}
        envKeyConfigured={Boolean(envKey)}
        onSaveKey={(key) => {
          localStorage.setItem(STORAGE_KEY, key);
          setCustomKey(key);
          setPreferSimulation(false);
          setApiKeyModalOpen(false);
          if (pendingLaunchAfterModal) {
            setPendingLaunchAfterModal(false);
            executePipeline({ overrideMode: 'live', overrideKey: key });
          }
        }}
        onUseSimulation={() => {
          setPreferSimulation(true);
          setApiKeyModalOpen(false);
          if (pendingLaunchAfterModal) {
            setPendingLaunchAfterModal(false);
            executePipeline({ overrideMode: 'simulation' });
          }
        }}
      />
    </div>
  );
}
