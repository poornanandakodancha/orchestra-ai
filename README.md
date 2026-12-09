# OrchestraAI — Autonomous Event Command Center

A full-stack multi-agent AI event operations platform built with **React (Vite)**, **Tailwind CSS**, **Lucide Icons**, **Express / Vercel Serverless**, and the **Google Gemini API (`@google/genai`)** with strict structured JSON schemas (`responseSchema`).

## 3-Agent Orchestration Pipeline

1. **Agent 1: The Mastermind (Task Architect & Strategist)**
   - Analyzes event type, date lead time, guest count, per-head budget, and special constraints.
   - Outputs an executive blueprint, risk priority level, critical dependencies, and task delegation graph.

2. **Agent 2: The Workhorse (Execution & Logistics Engine)**
   - Executes Mastermind's blueprint to generate:
     - **Minute-by-Minute Run-of-Show Schedule** (Pre-Event Setup, Main Event, Buffer Windows, Teardown)
     - **Granular Budget Split** across 6 categories (`Venue`, `Catering`, `AV/Tech`, `Marketing/Decor`, `Logistics`, `Contingency`) with exact 100% mathematical parity
     - **Role-Based Master Checklist** (`T-30 Days`, `T-7 Days`, `Day-Of`, `Post-Event`)

3. **Agent 3: The Devil's Advocate (Adversarial Auditor & Quality Gate)**
   - **Pass 1:** Audits Draft v1.0 for real-world failure modes, assigns a critique score, and **REJECTS** the draft back to Workhorse with structured revision instructions.
   - **Pass 2:** Workhorse patches the schedule, rebalances the budget, and injects preventative P0 checklist controls.
   - **Final Audit:** Devil's Advocate verifies all fixes and approves the hardened v2.0 plan (`95+/100`).

## Local Development

```bash
npm install
cp .env.example .env   # Add your GEMINI_API_KEY
npm run dev:full       # Starts Express API (:3001) + Vite dev server (:5173)
```

Or run the production build locally:

```bash
npm run build
npm start              # Serves API + dist/ on http://localhost:3001
```

## Vercel Deployment

Configured with [`vercel.json`](vercel.json) and serverless endpoints in [`api/health.js`](api/health.js) and [`api/agent.js`](api/agent.js):

```bash
vercel link --yes --project orchestra-ai
vercel deploy --prod --verify
```
