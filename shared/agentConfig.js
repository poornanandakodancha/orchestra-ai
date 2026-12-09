import { Type } from '@google/genai';

export const MASTERMIND_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    eventTitle: { type: Type.STRING },
    executiveSummary: { type: Type.STRING },
    daysUntilEvent: { type: Type.INTEGER },
    perGuestBudget: { type: Type.NUMBER },
    riskPriorityLevel: {
      type: Type.STRING,
      enum: ['CRITICAL', 'HIGH', 'MODERATE', 'LOW'],
    },
    riskRationale: { type: Type.STRING },
    criticalDependencies: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          title: { type: Type.STRING },
          leadTimeDays: { type: Type.INTEGER },
          owner: { type: Type.STRING },
          dependencyReason: { type: Type.STRING },
          severity: { type: Type.STRING, enum: ['CRITICAL', 'HIGH', 'MEDIUM'] },
        },
        required: ['id', 'title', 'leadTimeDays', 'owner', 'dependencyReason', 'severity'],
      },
    },
    taskDelegationGraph: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          taskId: { type: Type.STRING },
          assignedTo: { type: Type.STRING },
          title: { type: Type.STRING },
          objective: { type: Type.STRING },
          constraints: { type: Type.STRING },
        },
        required: ['taskId', 'assignedTo', 'title', 'objective', 'constraints'],
      },
    },
    strategistNotes: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
  },
  required: [
    'eventTitle',
    'executiveSummary',
    'daysUntilEvent',
    'perGuestBudget',
    'riskPriorityLevel',
    'riskRationale',
    'criticalDependencies',
    'taskDelegationGraph',
    'strategistNotes',
  ],
};

export const WORKHORSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    versionTag: { type: Type.STRING },
    summary: { type: Type.STRING },
    schedule: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          startTime: { type: Type.STRING },
          endTime: { type: Type.STRING },
          durationMinutes: { type: Type.INTEGER },
          title: { type: Type.STRING },
          phase: {
            type: Type.STRING,
            enum: ['Pre-Event Setup', 'Main Event', 'Buffer Window', 'Teardown'],
          },
          ownerRole: { type: Type.STRING },
          bufferMinutes: { type: Type.INTEGER },
          bufferStatus: { type: Type.STRING, enum: ['OK', 'TIGHT', 'CRITICAL'] },
          notes: { type: Type.STRING },
          changedInV2: { type: Type.BOOLEAN },
          changeReason: { type: Type.STRING },
        },
        required: [
          'id',
          'startTime',
          'endTime',
          'durationMinutes',
          'title',
          'phase',
          'ownerRole',
          'bufferMinutes',
          'bufferStatus',
          'notes',
          'changedInV2',
          'changeReason',
        ],
      },
    },
    budget: {
      type: Type.OBJECT,
      properties: {
        totalBudget: { type: Type.NUMBER },
        currency: { type: Type.STRING, enum: ['INR', 'USD'] },
        items: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              category: {
                type: Type.STRING,
                enum: ['Venue', 'Catering', 'AV/Tech', 'Marketing/Decor', 'Contingency', 'Logistics'],
              },
              lineItem: { type: Type.STRING },
              allocatedAmount: { type: Type.NUMBER },
              rationale: { type: Type.STRING },
              auditFlag: { type: Type.STRING, enum: ['OK', 'WARNING', 'CRITICAL'] },
              changedInV2: { type: Type.BOOLEAN },
              changeReason: { type: Type.STRING },
            },
            required: [
              'id',
              'category',
              'lineItem',
              'allocatedAmount',
              'rationale',
              'auditFlag',
              'changedInV2',
              'changeReason',
            ],
          },
        },
      },
      required: ['totalBudget', 'currency', 'items'],
    },
    checklist: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          timeline: {
            type: Type.STRING,
            enum: ['T-30 Days', 'T-7 Days', 'Day-Of', 'Post-Event'],
          },
          phaseGroup: {
            type: Type.STRING,
            enum: ['Pre-Event', 'Day-Of', 'Wrap-up'],
          },
          task: { type: Type.STRING },
          ownerRole: { type: Type.STRING },
          priority: {
            type: Type.STRING,
            enum: ['P0 - Critical', 'P1 - High', 'P2 - Standard'],
          },
          preventiveTag: { type: Type.STRING },
          changedInV2: { type: Type.BOOLEAN },
        },
        required: [
          'id',
          'timeline',
          'phaseGroup',
          'task',
          'ownerRole',
          'priority',
          'preventiveTag',
          'changedInV2',
        ],
      },
    },
    revisionsApplied: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          flawId: { type: Type.STRING },
          targetArea: { type: Type.STRING },
          patchSummary: { type: Type.STRING },
        },
        required: ['flawId', 'targetArea', 'patchSummary'],
      },
    },
  },
  required: ['versionTag', 'summary', 'schedule', 'budget', 'checklist', 'revisionsApplied'],
};

export const DEVILS_ADVOCATE_PASS1_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    verdict: { type: Type.STRING, enum: ['REJECTED'] },
    critiqueScore: { type: Type.INTEGER },
    auditSummary: { type: Type.STRING },
    flaws: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          severity: { type: Type.STRING, enum: ['CRITICAL', 'HIGH'] },
          category: {
            type: Type.STRING,
            enum: ['Schedule', 'Budget', 'Checklist', 'Logistics'],
          },
          title: { type: Type.STRING },
          evidenceInDraft: { type: Type.STRING },
          realWorldFailureMode: { type: Type.STRING },
          requiredFix: { type: Type.STRING },
        },
        required: [
          'id',
          'severity',
          'category',
          'title',
          'evidenceInDraft',
          'realWorldFailureMode',
          'requiredFix',
        ],
      },
    },
    revisionInstructions: { type: Type.STRING },
  },
  required: ['verdict', 'critiqueScore', 'auditSummary', 'flaws', 'revisionInstructions'],
};

export const DEVILS_ADVOCATE_FINAL_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    verdict: { type: Type.STRING, enum: ['APPROVED'] },
    readinessScore: { type: Type.INTEGER },
    previousScore: { type: Type.INTEGER },
    finalVerdictSummary: { type: Type.STRING },
    verifiedFixes: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          flawId: { type: Type.STRING },
          flawTitle: { type: Type.STRING },
          verificationStatus: { type: Type.STRING, enum: ['RESOLVED', 'HARDENED'] },
          auditorNote: { type: Type.STRING },
        },
        required: ['flawId', 'flawTitle', 'verificationStatus', 'auditorNote'],
      },
    },
    remainingWatchItems: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
  },
  required: [
    'verdict',
    'readinessScore',
    'previousScore',
    'finalVerdictSummary',
    'verifiedFixes',
    'remainingWatchItems',
  ],
};

export function getAgentSpec(step) {
  switch (step) {
    case 'mastermind':
      return {
        schema: MASTERMIND_SCHEMA,
        temperature: 0.35,
        systemInstruction:
          'You are Agent 1: The Mastermind (Task Architect & Strategist) in OrchestraAI. Analyze event constraints ruthlessly, calculate exact per-guest economics, identify timeline lead-time bottlenecks, and output a structured blueprint and delegation graph for Agent 2 (The Workhorse). Return strict JSON only.',
      };
    case 'workhorse_v1':
      return {
        schema: WORKHORSE_SCHEMA,
        temperature: 0.45,
        systemInstruction:
          'You are Agent 2: The Workhorse (Execution & Logistics Engine) in OrchestraAI. Build Draft v1.0 ("v1.0-draft") of the complete operational plan: minute-by-minute run-of-show schedule (8-11 blocks covering Pre-Event Setup, Main Event, Buffer Window, Teardown), granular budget split across all 6 required categories summing EXACTLY to totalBudget, and role-based master checklist (10-14 items across T-30 Days, T-7 Days, Day-Of, Post-Event). Note: this is initial Draft v1, so keep changedInV2=false and changeReason="Initial draft". Leave 1-2 realistic tight buffers or lean contingency allocations that an adversarial auditor could challenge.',
      };
    case 'devils_advocate_1':
      return {
        schema: DEVILS_ADVOCATE_PASS1_SCHEMA,
        temperature: 0.3,
        systemInstruction:
          'You are Agent 3: The Devil\'s Advocate (Adversarial Auditor & Quality Gate) in OrchestraAI. Audit Draft v1 ruthlessly against real-world event failure modes (unrealistic setup buffers, underfunded per-head catering, thin contingency reserves, vendor bottlenecks, crowd flow, AV/weather single points of failure). You MUST identify 3 concrete, evidence-backed flaws from Draft v1, assign a critiqueScore between 61 and 74, set verdict="REJECTED", and issue actionable revisionInstructions back to The Workhorse.',
      };
    case 'workhorse_v2':
      return {
        schema: WORKHORSE_SCHEMA,
        temperature: 0.3,
        systemInstruction:
          'You are Agent 2: The Workhorse (Execution & Logistics Engine) performing Pass 2 Hardening ("v2.0-hardened"). Ingest Draft v1 and EVERY flaw raised by Devil\'s Advocate. Patch the schedule (add/expand buffer windows, adjust start/end times, mark modified/added items with changedInV2=true and clear changeReason), rebalance the budget (fix underfunded categories and boost Contingency while ensuring the EXACT mathematical sum of all allocatedAmount values equals totalBudget, marking adjusted/added items changedInV2=true), and add preventative checklist items (marked changedInV2=true with preventiveTag). Populate revisionsApplied referencing each flawId.',
      };
    case 'devils_advocate_final':
      return {
        schema: DEVILS_ADVOCATE_FINAL_SCHEMA,
        temperature: 0.25,
        systemInstruction:
          'You are Agent 3: The Devil\'s Advocate conducting the Final Quality Gate Audit on Workhorse v2.0-hardened. Verify each Pass 1 flaw was concretely resolved in the patched schedule, rebalanced budget, and preventative checklist. Set verdict="APPROVED" and assign a readinessScore between 95 and 98.',
      };
    default:
      throw new Error(`Unknown agent step: ${step}`);
  }
}

export function buildAgentPrompt(step, payload) {
  const { eventInput, mastermind, draftV1, audit1, finalV2 } = payload;
  const perGuest = Math.round(eventInput.totalBudget / Math.max(1, eventInput.guestCount));

  switch (step) {
    case 'mastermind':
      return `Analyze this event request and produce the Mastermind Execution Blueprint:
- Event Type: ${eventInput.eventType}
- Event Date: ${eventInput.eventDate} (${eventInput.daysUntilEvent} days from today)
- Total Budget: ${eventInput.totalBudget} ${eventInput.currency}
- Guest Count: ${eventInput.guestCount} (approx ${perGuest} ${eventInput.currency} per guest)
- Special Constraints / Theme: ${eventInput.specialNotes || 'None specified'}

Provide 4-6 criticalDependencies tied directly to the ${eventInput.daysUntilEvent}-day lead time and 3-5 taskDelegationGraph nodes for Workhorse.`;

    case 'workhorse_v1':
      return `Execute Mastermind's blueprint to generate Draft v1.0 ("v1.0-draft"):
Event Input:
${JSON.stringify(eventInput, null, 2)}

Mastermind Blueprint:
${JSON.stringify(mastermind, null, 2)}

Requirements:
1. Schedule: 8-10 realistic minute-by-minute blocks with startTime/endTime (e.g. "08:00 AM"), durationMinutes, phase, ownerRole, bufferMinutes, bufferStatus.
2. Budget: 8-10 line items covering all 6 categories (Venue, Catering, AV/Tech, Marketing/Decor, Contingency, Logistics). The sum of all allocatedAmount numbers MUST equal ${eventInput.totalBudget} ${eventInput.currency}.
3. Checklist: 10-12 tasks across T-30 Days, T-7 Days, Day-Of, Post-Event with phaseGroup (Pre-Event, Day-Of, Wrap-up), priority, ownerRole, preventiveTag (empty or "Baseline").
4. Set versionTag="v1.0-draft", changedInV2=false, changeReason="Initial baseline", revisionsApplied=[].`;

    case 'devils_advocate_1':
      return `Perform Adversarial Audit (Pass 1) on Workhorse Draft v1.0 for this event:
Event Input:
${JSON.stringify(eventInput, null, 2)}

Workhorse Draft v1.0:
${JSON.stringify(draftV1, null, 2)}

Find 3 concrete flaws citing exact line item names, amounts, schedule blocks, or missing checklist protections from Draft v1.0. Assign critiqueScore (61-74), set verdict="REJECTED", and give explicit revisionInstructions.`;

    case 'workhorse_v2':
      return `Perform Pass 2 Hardening ("v2.0-hardened") to resolve EVERY flaw identified by Devil's Advocate.
Event Input:
${JSON.stringify(eventInput, null, 2)}

Workhorse Draft v1.0:
${JSON.stringify(draftV1, null, 2)}

Devil's Advocate Rejection & Flaws:
${JSON.stringify(audit1, null, 2)}

Requirements:
1. Set versionTag="v2.0-hardened".
2. Keep non-modified items consistent while patching/adding schedule blocks, budget items, and checklist items to fix all 3 flaws.
3. Mark EVERY modified or newly added schedule block, budget line item, and checklist item with changedInV2=true and explain why in changeReason (and preventiveTag for checklist). Unchanged items have changedInV2=false and changeReason="".
4. Budget sum of allocatedAmount MUST STILL equal EXACTLY ${eventInput.totalBudget} ${eventInput.currency}. Rebalance from lower-priority marketing/decor or venue extras to fund fixes and ensure Contingency is healthy (>=10-12%). Set auditFlag="OK" on resolved items.
5. Populate revisionsApplied for each flawId from Devil's Advocate.`;

    case 'devils_advocate_final':
      return `Conduct Final Quality Gate Audit comparing Pass 1 Flaws against Workhorse v2.0-hardened:
Event Input:
${JSON.stringify(eventInput, null, 2)}

Pass 1 Audit (Score ${audit1.critiqueScore}/100):
${JSON.stringify(audit1, null, 2)}

Workhorse Final v2.0-hardened:
${JSON.stringify(finalV2, null, 2)}

Verify each flawId is resolved/hardened, set previousScore=${audit1.critiqueScore}, readinessScore between 95 and 98, and verdict="APPROVED".`;

    default:
      throw new Error(`Unknown step: ${step}`);
  }
}

export const MODEL_CANDIDATES = [
  'gemini-2.5-flash',
  'gemini-3.5-flash-lite',
  'gemini-flash-latest',
];

/**
 * Calls Gemini with structured JSON schema, automatically falling back if
 * gemini-2.5-flash is unavailable (404) for newer API keys.
 */
export async function generateStructuredJson(ai, step, payload) {
  const spec = getAgentSpec(step);
  const prompt = buildAgentPrompt(step, payload);

  let lastError = null;
  for (const model of MODEL_CANDIDATES) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          systemInstruction: spec.systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: spec.schema,
          temperature: spec.temperature,
        },
      });
      const rawText = response.text;
      if (!rawText) {
        throw new Error(`Empty response from Gemini (${model}) for step "${step}"`);
      }
      return { data: JSON.parse(rawText), modelUsed: model };
    } catch (err) {
      lastError = err;
      const msg = String(err?.message || '');
      const isModelNotFound =
        err?.status === 404 ||
        msg.includes('404') ||
        msg.includes('NOT_FOUND') ||
        msg.includes('no longer available');
      if (!isModelNotFound) {
        throw err;
      }
    }
  }
  throw lastError || new Error(`All Gemini model candidates failed for step "${step}"`);
}

