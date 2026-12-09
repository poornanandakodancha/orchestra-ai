// Deterministic high-fidelity simulation fallback tailored to exact user parameters
// Used ONLY when the user explicitly selects Demo Simulation Mode (no Gemini API key)

function allocateExact(totalBudget, weights) {
  const keys = Object.keys(weights);
  const raw = keys.map((k) => ({ key: k, val: Math.floor(totalBudget * weights[k]) }));
  const sum = raw.reduce((acc, r) => acc + r.val, 0);
  const remainder = totalBudget - sum;
  if (raw.length > 0) {
    raw[raw.length - 1].val += remainder;
  }
  return Object.fromEntries(raw.map((r) => [r.key, r.val]));
}

function detectScenario(eventInput) {
  const text = `${eventInput.eventType} ${eventInput.specialNotes}`.toLowerCase();
  if (text.includes('hackathon')) return 'hackathon';
  if (text.includes('wedding') || text.includes('beach')) return 'wedding';
  if (text.includes('launch') || text.includes('startup')) return 'launch';
  return 'generic';
}

export function generateSimulatedStep(step, payload) {
  const { eventInput, draftV1, audit1 } = payload;
  const total = Math.max(1000, Math.round(Number(eventInput.totalBudget) || 100000));
  const guests = Math.max(10, Math.round(Number(eventInput.guestCount) || 100));
  const perGuest = Math.round(total / guests);
  const days = eventInput.daysUntilEvent ?? 14;
  const scenario = detectScenario(eventInput);

  if (step === 'mastermind') {
    const riskLevel = days <= 14 ? 'CRITICAL' : days <= 30 ? 'HIGH' : 'MODERATE';
    const scenarioDeps = {
      hackathon: [
        {
          id: 'DEP-1',
          title: 'High-Density Enterprise Wi-Fi & Power Distribution',
          leadTimeDays: Math.min(days, 10),
          owner: 'Infrastructure Lead',
          dependencyReason: `${guests} hackers (~60+ teams) simultaneously pulling laptops & APIs cannot rely on standard venue Wi-Fi.`,
          severity: 'CRITICAL',
        },
        {
          id: 'DEP-2',
          title: '24-Hour Venue Overnight Security & Fire Marshal Clearance',
          leadTimeDays: Math.min(days, 7),
          owner: 'Venue Operations',
          dependencyReason: 'Continuous overnight occupancy requires dedicated night-shift security and emergency egress sign-off.',
          severity: 'CRITICAL',
        },
        {
          id: 'DEP-3',
          title: 'Midnight Fuel & Allergen-Safe Meal Drops',
          leadTimeDays: Math.min(days, 5),
          owner: 'Catering Lead',
          dependencyReason: 'Late-night energy drop at 01:00 AM breaks team retention if hot food/caffeine logistics slip.',
          severity: 'HIGH',
        },
        {
          id: 'DEP-4',
          title: 'Demo Day Judging Rubric & AV Switcher Lock',
          leadTimeDays: Math.min(days, 4),
          owner: 'Stage Director',
          dependencyReason: 'Rapid 3-minute team pitches require pre-staged HDMI/USB-C switcher testing to avoid stage stalls.',
          severity: 'HIGH',
        },
      ],
      wedding: [
        {
          id: 'DEP-1',
          title: 'Coastal Weather Contingency Clear-Span Marquee Hold',
          leadTimeDays: Math.min(days, 21),
          owner: 'Production Director',
          dependencyReason: 'Beachfront sunset ceremonies face high wind/squall risk; tenting cannot be sourced day-of.',
          severity: 'CRITICAL',
        },
        {
          id: 'DEP-2',
          title: 'Shoreline Permit, Sound Curfew & Generator Isolation',
          leadTimeDays: Math.min(days, 30),
          owner: 'Logistics Lead',
          dependencyReason: 'Municipal coastal decibel limits and sand-safe silent generator cabling must be approved pre-load-in.',
          severity: 'CRITICAL',
        },
        {
          id: 'DEP-3',
          title: 'Guest Fleet Shuttles & Elderly Beach Access Matting',
          leadTimeDays: Math.min(days, 14),
          owner: 'Guest Experience Lead',
          dependencyReason: `Moving ${guests} guests through coastal access roads requires staggered coach dispatch and Mobi-Mat pathways.`,
          severity: 'HIGH',
        },
        {
          id: 'DEP-4',
          title: '4-Course Plated Kitchen Satellite & Cold-Chain Setup',
          leadTimeDays: Math.min(days, 10),
          owner: 'Executive Chef',
          dependencyReason: 'Remote beach kitchens require mobile refrigeration and synchronized plating service timelines.',
          severity: 'HIGH',
        },
      ],
      launch: [
        {
          id: 'DEP-1',
          title: '4K LED Wall Calibration & Redundant Live Demo Failover',
          leadTimeDays: Math.min(days, 7),
          owner: 'AV Technical Director',
          dependencyReason: 'Press & investors judge product reliability instantly; a live demo crash without backup video is fatal.',
          severity: 'CRITICAL',
        },
        {
          id: 'DEP-2',
          title: 'Dual RF Wireless Mic Spectrum Scan & Livestream Uplink',
          leadTimeDays: Math.min(days, 5),
          owner: 'Broadcast Engineer',
          dependencyReason: 'Dedicated bonded 5G/fiber uplink and clean RF frequencies prevent audio dropouts during keynote.',
          severity: 'CRITICAL',
        },
        {
          id: 'DEP-3',
          title: 'Press Kit Embargo, VIP Check-In & Seating Matrix',
          leadTimeDays: Math.min(days, 4),
          owner: 'Comms Lead',
          dependencyReason: `Front-row placement for ${guests} investors & media requires badge pre-printing and zero queue check-in.`,
          severity: 'HIGH',
        },
        {
          id: 'DEP-4',
          title: 'Curated Networking Canape & Acoustic Transition',
          leadTimeDays: Math.min(days, 6),
          owner: 'Hospitality Lead',
          dependencyReason: 'Immediate post-keynote transition into high-value founder-investor conversations.',
          severity: 'MEDIUM',
        },
      ],
      generic: [
        {
          id: 'DEP-1',
          title: 'Venue Lock, Capacity Compliance & Floorplan Sign-off',
          leadTimeDays: Math.min(days, 14),
          owner: 'Venue Operations',
          dependencyReason: `Accommodating ${guests} guests safely within ${days} days requires immediate deposit and fire-code layout.`,
          severity: 'CRITICAL',
        },
        {
          id: 'DEP-2',
          title: 'Catering Headcount Lock & Dietary Matrix',
          leadTimeDays: Math.min(days, 7),
          owner: 'Hospitality Lead',
          dependencyReason: `Per-guest allocation of ${perGuest} ${eventInput.currency} leaves tight margin for last-minute menu upgrades.`,
          severity: 'HIGH',
        },
        {
          id: 'DEP-3',
          title: 'AV Tech Rehearsal & Backup Power/Signal Path',
          leadTimeDays: Math.min(days, 5),
          owner: 'AV Director',
          dependencyReason: 'Stage cues and microphone handoffs must be stress-tested prior to doors opening.',
          severity: 'HIGH',
        },
      ],
    };

    return {
      eventTitle: `${eventInput.eventType} — Operational Blueprint`,
      executiveSummary: `Mastermind evaluated ${guests} guests over a ${days}-day lead window with ${perGuest} ${eventInput.currency}/guest unit economics. Assigned ${riskLevel} risk posture and decomposed execution into schedule, budget, and readiness workstreams for Workhorse.`,
      daysUntilEvent: days,
      perGuestBudget: perGuest,
      riskPriorityLevel: riskLevel,
      riskRationale: `With ${days} days remaining and ${guests} attendees at ${perGuest} ${eventInput.currency}/head, lead-time compression and single-point vendor failures are the primary threat vectors.`,
      criticalDependencies: scenarioDeps[scenario],
      taskDelegationGraph: [
        {
          taskId: 'TASK-SCH',
          assignedTo: 'Workhorse',
          title: 'Synthesize Minute-by-Minute Run-of-Show',
          objective: 'Build phase-tagged schedule covering setup, main blocks, buffers, and teardown.',
          constraints: `Align with ${eventInput.specialNotes || eventInput.eventType} requirements.`,
        },
        {
          taskId: 'TASK-BUD',
          assignedTo: 'Workhorse',
          title: 'Compute Exact Zero-Variance Budget Split',
          objective: `Allocate 100% of ${total} ${eventInput.currency} across 6 operational categories.`,
          constraints: 'Exact mathematical sum must equal total budget; protect per-guest catering.',
        },
        {
          taskId: 'TASK-CHK',
          assignedTo: 'Workhorse',
          title: 'Generate Role-Based Execution Checklist',
          objective: 'Map T-30, T-7, Day-Of, and Post-Event actions to accountable owners.',
          constraints: 'Tag P0 blockers ahead of T-7 vendor locks.',
        },
      ],
      strategistNotes: [
        `Unit budget ceiling is ${perGuest} ${eventInput.currency} per guest — avoid vanity decor overspend before securing core ops.`,
        'Mandate Devil\'s Advocate audit on setup buffer realism and contingency reserve adequacy.',
      ],
    };
  }

  if (step === 'workhorse_v1') {
    // Deliberately include realistic v1 flaws (tight setup buffer, thin contingency, slight catering/backup gap)
    // so Devil's Advocate catches genuine operational issues!
    const v1Split = allocateExact(total, {
      venue: 0.28,
      catering: 0.25,
      av: 0.22,
      marketing: 0.14,
      logistics: 0.08,
      contingency: 0.03, // Deliberately thin 3% contingency for Pass 1 audit!
    });

    const schedules = {
      hackathon: [
        { id: 'SCH-1', startTime: '08:00 AM', endTime: '08:30 AM', durationMinutes: 30, title: 'Venue Load-In, Power Strips & Wi-Fi Setup', phase: 'Pre-Event Setup', ownerRole: 'Infra Lead', bufferMinutes: 0, bufferStatus: 'CRITICAL', notes: '30-min rapid drop for 60 team tables and APs.', changedInV2: false, changeReason: 'Initial draft' },
        { id: 'SCH-2', startTime: '08:30 AM', endTime: '09:30 AM', durationMinutes: 60, title: 'Hacker Check-In & Swag Distribution', phase: 'Main Event', ownerRole: 'Registration Lead', bufferMinutes: 5, bufferStatus: 'TIGHT', notes: 'QR badge scan for 250 attendees.', changedInV2: false, changeReason: 'Initial draft' },
        { id: 'SCH-3', startTime: '09:30 AM', endTime: '10:30 AM', durationMinutes: 60, title: 'Opening Keynote, Problem Statements & API Credits', phase: 'Main Event', ownerRole: 'Program MC', bufferMinutes: 5, bufferStatus: 'OK', notes: 'Sponsor intros and rule briefing.', changedInV2: false, changeReason: 'Initial draft' },
        { id: 'SCH-4', startTime: '10:30 AM', endTime: '08:00 PM', durationMinutes: 570, title: 'Sprint Block 1 + Mentor Office Hours', phase: 'Main Event', ownerRole: 'Mentor Coordinator', bufferMinutes: 10, bufferStatus: 'OK', notes: 'Lunch served at 1:30 PM; mentor table rotations.', changedInV2: false, changeReason: 'Initial draft' },
        { id: 'SCH-5', startTime: '08:00 PM', endTime: '09:00 AM', durationMinutes: 780, title: 'Overnight Build + 01:00 AM Midnight Pizza Drop', phase: 'Main Event', ownerRole: 'Ops Lead', bufferMinutes: 0, bufferStatus: 'TIGHT', notes: 'Overnight security and caffeine station.', changedInV2: false, changeReason: 'Initial draft' },
        { id: 'SCH-6', startTime: '09:00 AM', endTime: '09:15 AM', durationMinutes: 15, title: 'Code Freeze & Demo Stage Quick-Check', phase: 'Buffer Window', ownerRole: 'Stage Director', bufferMinutes: 15, bufferStatus: 'TIGHT', notes: 'Transition directly into finalist judging.', changedInV2: false, changeReason: 'Initial draft' },
        { id: 'SCH-7', startTime: '09:15 AM', endTime: '11:30 AM', durationMinutes: 135, title: 'Finalist Demos, Judging Deliberation & Awards', phase: 'Main Event', ownerRole: 'Jury Chair', bufferMinutes: 5, bufferStatus: 'OK', notes: 'Top 12 teams pitch 4 mins each.', changedInV2: false, changeReason: 'Initial draft' },
        { id: 'SCH-8', startTime: '11:30 AM', endTime: '12:30 PM', durationMinutes: 60, title: 'Venue Reset & Equipment Teardown', phase: 'Teardown', ownerRole: 'Venue Ops', bufferMinutes: 10, bufferStatus: 'OK', notes: 'Strike AV, collect power distribution units.', changedInV2: false, changeReason: 'Initial draft' },
      ],
      wedding: [
        { id: 'SCH-1', startTime: '02:00 PM', endTime: '03:00 PM', durationMinutes: 60, title: 'Beachfront Arch, Sound & Seating Load-In', phase: 'Pre-Event Setup', ownerRole: 'Production Lead', bufferMinutes: 0, bufferStatus: 'CRITICAL', notes: 'Sand leveling and floral arch rigging in 60 mins.', changedInV2: false, changeReason: 'Initial draft' },
        { id: 'SCH-2', startTime: '03:00 PM', endTime: '04:00 PM', durationMinutes: 60, title: 'Guest Shuttle Arrivals & Welcome Coolers', phase: 'Main Event', ownerRole: 'Guest Lead', bufferMinutes: 10, bufferStatus: 'TIGHT', notes: '150 guests arriving via coastal road.', changedInV2: false, changeReason: 'Initial draft' },
        { id: 'SCH-3', startTime: '04:00 PM', endTime: '05:00 PM', durationMinutes: 60, title: 'Sunset Beach Ceremony & Acoustic Quartet', phase: 'Main Event', ownerRole: 'Ceremony Director', bufferMinutes: 5, bufferStatus: 'OK', notes: 'Open-air beachfront seating.', changedInV2: false, changeReason: 'Initial draft' },
        { id: 'SCH-4', startTime: '05:00 PM', endTime: '06:30 PM', durationMinutes: 90, title: 'Golden Hour Cocktail Reception & Portraits', phase: 'Main Event', ownerRole: 'Hospitality Lead', bufferMinutes: 10, bufferStatus: 'OK', notes: 'Passed hors d\'oeuvres on shoreline deck.', changedInV2: false, changeReason: 'Initial draft' },
        { id: 'SCH-5', startTime: '06:30 PM', endTime: '09:00 PM', durationMinutes: 150, title: '4-Course Plated Dinner & Toasts', phase: 'Main Event', ownerRole: 'Executive Chef', bufferMinutes: 5, bufferStatus: 'TIGHT', notes: 'Continuous service from satellite kitchen.', changedInV2: false, changeReason: 'Initial draft' },
        { id: 'SCH-6', startTime: '09:00 PM', endTime: '11:00 PM', durationMinutes: 120, title: 'Live Band Dance Floor & Late Bites', phase: 'Main Event', ownerRole: 'Entertainment Lead', bufferMinutes: 10, bufferStatus: 'OK', notes: 'Acoustic/band set until 11 PM curfew.', changedInV2: false, changeReason: 'Initial draft' },
        { id: 'SCH-7', startTime: '11:00 PM', endTime: '12:00 AM', durationMinutes: 60, title: 'Return Shuttles & Shoreline Teardown', phase: 'Teardown', ownerRole: 'Logistics Lead', bufferMinutes: 15, bufferStatus: 'OK', notes: 'Leave-no-trace beach sweep.', changedInV2: false, changeReason: 'Initial draft' },
      ],
      launch: [
        { id: 'SCH-1', startTime: '04:00 PM', endTime: '04:45 PM', durationMinutes: 45, title: '4K LED Wall Rigging & Mic Check', phase: 'Pre-Event Setup', ownerRole: 'AV Director', bufferMinutes: 0, bufferStatus: 'CRITICAL', notes: '45 mins to calibrate LED wall, livestream, and RF mics.', changedInV2: false, changeReason: 'Initial draft' },
        { id: 'SCH-2', startTime: '04:45 PM', endTime: '05:30 PM', durationMinutes: 45, title: 'VIP Investor & Press Registration', phase: 'Main Event', ownerRole: 'Comms Lead', bufferMinutes: 5, bufferStatus: 'TIGHT', notes: '80 VIP attendees & press badge pickup.', changedInV2: false, changeReason: 'Initial draft' },
        { id: 'SCH-3', startTime: '05:30 PM', endTime: '06:30 PM', durationMinutes: '60', title: 'Founder Keynote & Live Product Demo', phase: 'Main Event', ownerRole: 'Showcaller', bufferMinutes: 0, bufferStatus: 'CRITICAL', notes: 'Single live Wi-Fi demo environment on stage.', changedInV2: false, changeReason: 'Initial draft' },
        { id: 'SCH-4', startTime: '06:30 PM', endTime: '07:00 PM', durationMinutes: 30, title: 'Press Q&A and Hands-On Demo Pods', phase: 'Main Event', ownerRole: 'Product Lead', bufferMinutes: 10, bufferStatus: 'OK', notes: 'Guided media hands-on stations.', changedInV2: false, changeReason: 'Initial draft' },
        { id: 'SCH-5', startTime: '07:00 PM', endTime: '09:00 PM', durationMinutes: 120, title: 'Curated Cocktail & Investor Networking', phase: 'Main Event', ownerRole: 'Hospitality Lead', bufferMinutes: 10, bufferStatus: 'OK', notes: 'Standing canapes and founder meetups.', changedInV2: false, changeReason: 'Initial draft' },
        { id: 'SCH-6', startTime: '09:00 PM', endTime: '10:00 PM', durationMinutes: 60, title: 'AV Strike & Press Embargo Follow-Up', phase: 'Teardown', ownerRole: 'Ops Lead', bufferMinutes: 15, bufferStatus: 'OK', notes: 'Pack demo hardware and LED panels.', changedInV2: false, changeReason: 'Initial draft' },
      ],
      generic: [
        { id: 'SCH-1', startTime: '08:00 AM', endTime: '08:45 AM', durationMinutes: 45, title: 'Venue Load-In & Stage Calibration', phase: 'Pre-Event Setup', ownerRole: 'Production Lead', bufferMinutes: 0, bufferStatus: 'CRITICAL', notes: '45-minute setup window before doors open.', changedInV2: false, changeReason: 'Initial draft' },
        { id: 'SCH-2', startTime: '08:45 AM', endTime: '09:30 AM', durationMinutes: 45, title: 'Attendee Registration & Welcome', phase: 'Main Event', ownerRole: 'Guest Lead', bufferMinutes: 5, bufferStatus: 'TIGHT', notes: `Badge check for ${guests} attendees.`, changedInV2: false, changeReason: 'Initial draft' },
        { id: 'SCH-3', startTime: '09:30 AM', endTime: '12:30 PM', durationMinutes: 180, title: 'Core Program Sessions & Main Showcase', phase: 'Main Event', ownerRole: 'Program Lead', bufferMinutes: 10, bufferStatus: 'OK', notes: 'Main stage programming.', changedInV2: false, changeReason: 'Initial draft' },
        { id: 'SCH-4', startTime: '12:30 PM', endTime: '01:30 PM', durationMinutes: 60, title: 'Catering Service & Networking Break', phase: 'Main Event', ownerRole: 'Hospitality Lead', bufferMinutes: 10, bufferStatus: 'OK', notes: 'Buffet/plated meal service.', changedInV2: false, changeReason: 'Initial draft' },
        { id: 'SCH-5', startTime: '01:30 PM', endTime: '04:30 PM', durationMinutes: 180, title: 'Afternoon Tracks & Closing Plenary', phase: 'Main Event', ownerRole: 'Program Lead', bufferMinutes: 10, bufferStatus: 'OK', notes: 'Afternoon sessions and wrap-up.', changedInV2: false, changeReason: 'Initial draft' },
        { id: 'SCH-6', startTime: '04:30 PM', endTime: '05:30 PM', durationMinutes: 60, title: 'Equipment Strike & Venue Handover', phase: 'Teardown', ownerRole: 'Venue Ops', bufferMinutes: 15, bufferStatus: 'OK', notes: 'Final sweep and vendor sign-off.', changedInV2: false, changeReason: 'Initial draft' },
      ],
    };

    // Fix numeric durationMinutes if string slipped in
    const scheduleList = schedules[scenario].map((s) => ({
      ...s,
      durationMinutes: Number(s.durationMinutes),
    }));

    return {
      versionTag: 'v1.0-draft',
      summary: `Initial operational draft for ${eventInput.eventType} (${guests} guests, ${total} ${eventInput.currency}). Built full run-of-show, zero-variance budget split, and timeline checklist.`,
      schedule: scheduleList,
      budget: {
        totalBudget: total,
        currency: eventInput.currency,
        items: [
          { id: 'BUD-1', category: 'Venue', lineItem: 'Primary Venue Rental & Power Access', allocatedAmount: v1Split.venue, rationale: 'Base hall/site rental for full duration.', auditFlag: 'OK', changedInV2: false, changeReason: 'Initial draft' },
          { id: 'BUD-2', category: 'Catering', lineItem: `Food & Beverage (${guests} guests)`, allocatedAmount: v1Split.catering, rationale: `Allocated ~${Math.round(v1Split.catering / guests)} ${eventInput.currency}/head.`, auditFlag: 'WARNING', changedInV2: false, changeReason: 'Initial draft' },
          { id: 'BUD-3', category: 'AV/Tech', lineItem: 'Stage AV, Audio, Lighting & Connectivity', allocatedAmount: v1Split.av, rationale: 'Core sound, projection/LED, and network setup.', auditFlag: 'WARNING', changedInV2: false, changeReason: 'Initial draft' },
          { id: 'BUD-4', category: 'Marketing/Decor', lineItem: 'Signage, Branding, Swag & Stage Styling', allocatedAmount: v1Split.marketing, rationale: 'Visual branding, stage backdrop, and collateral.', auditFlag: 'OK', changedInV2: false, changeReason: 'Initial draft' },
          { id: 'BUD-5', category: 'Logistics', lineItem: 'Staffing, Security, Transport & Rentals', allocatedAmount: v1Split.logistics, rationale: 'On-site crew, marshals, and vendor transport.', auditFlag: 'OK', changedInV2: false, changeReason: 'Initial draft' },
          { id: 'BUD-6', category: 'Contingency', lineItem: 'Emergency Reserve Fund (3%)', allocatedAmount: v1Split.contingency, rationale: 'Minimal buffer for unforeseen overruns.', auditFlag: 'CRITICAL', changedInV2: false, changeReason: 'Initial draft' },
        ],
      },
      checklist: [
        { id: 'CHK-1', timeline: 'T-30 Days', phaseGroup: 'Pre-Event', task: 'Lock venue contract and floorplan capacity sign-off', ownerRole: 'Production Lead', priority: 'P0 - Critical', preventiveTag: 'Baseline', changedInV2: false },
        { id: 'CHK-2', timeline: 'T-30 Days', phaseGroup: 'Pre-Event', task: 'Shortlist and deposit primary catering partner', ownerRole: 'Hospitality Lead', priority: 'P0 - Critical', preventiveTag: 'Baseline', changedInV2: false },
        { id: 'CHK-3', timeline: 'T-7 Days', phaseGroup: 'Pre-Event', task: 'Confirm final attendee count and dietary list', ownerRole: 'Registration Lead', priority: 'P1 - High', preventiveTag: 'Baseline', changedInV2: false },
        { id: 'CHK-4', timeline: 'T-7 Days', phaseGroup: 'Pre-Event', task: 'Distribute speaker/vendor arrival & load-in sheet', ownerRole: 'Ops Lead', priority: 'P1 - High', preventiveTag: 'Baseline', changedInV2: false },
        { id: 'CHK-5', timeline: 'T-7 Days', phaseGroup: 'Pre-Event', task: 'Print directional signage and attendee badges', ownerRole: 'Marketing Lead', priority: 'P2 - Standard', preventiveTag: 'Baseline', changedInV2: false },
        { id: 'CHK-6', timeline: 'Day-Of', phaseGroup: 'Day-Of', task: 'Run morning crew briefing and radio channel check', ownerRole: 'Stage Director', priority: 'P0 - Critical', preventiveTag: 'Baseline', changedInV2: false },
        { id: 'CHK-7', timeline: 'Day-Of', phaseGroup: 'Day-Of', task: 'Open registration desk and verify check-in scanners', ownerRole: 'Registration Lead', priority: 'P0 - Critical', preventiveTag: 'Baseline', changedInV2: false },
        { id: 'CHK-8', timeline: 'Day-Of', phaseGroup: 'Day-Of', task: 'Supervise main catering service windows', ownerRole: 'Hospitality Lead', priority: 'P1 - High', preventiveTag: 'Baseline', changedInV2: false },
        { id: 'CHK-9', timeline: 'Post-Event', phaseGroup: 'Wrap-up', task: 'Complete vendor teardown & venue damage walkthrough', ownerRole: 'Venue Ops', priority: 'P1 - High', preventiveTag: 'Baseline', changedInV2: false },
        { id: 'CHK-10', timeline: 'Post-Event', phaseGroup: 'Wrap-up', task: 'Reconcile final invoices and send post-event survey', ownerRole: 'Finance Lead', priority: 'P2 - Standard', preventiveTag: 'Baseline', changedInV2: false },
      ],
      revisionsApplied: [],
    };
  }

  if (step === 'devils_advocate_1') {
    const contingencyItem = draftV1.budget.items.find((i) => i.category === 'Contingency');
    const cateringItem = draftV1.budget.items.find((i) => i.category === 'Catering');
    const setupBlock = draftV1.schedule[0];

    const flawByScenario = {
      hackathon: {
        flaw1Title: 'Unrealistic 30-Min Load-In for 250-Person Power & Wi-Fi Grid',
        flaw1Evidence: `Block "${setupBlock.title}" (${setupBlock.startTime}–${setupBlock.endTime}) has 0m buffer before doors open.`,
        flaw1Failure: 'Daisy-chaining 60 team power strips and tuning enterprise APs takes 90+ mins; registration will stall in the lobby.',
        flaw1Fix: 'Expand Pre-Event Setup to 90 minutes (07:00 AM–08:30 AM) and add a 15-min Tech Stress-Test Buffer before check-in.',
        flaw3Title: 'Missing Redundant ISP / Local Caching & Overnight Medical Protocol',
        flaw3Evidence: 'Checklist lacks pre-event Wi-Fi load test, offline LLM/package mirror contingency, and overnight first-aid/security handover.',
        flaw3Fix: 'Add P0 pre-event network stress-test, backup bonded 5G failover router, and overnight security/medic shift checklist items.',
      },
      wedding: {
        flaw1Title: 'Zero Weather Backup & Compressed 60-Min Beach Rigging Window',
        flaw1Evidence: `Block "${setupBlock.title}" allows only 60 mins on sand with 0m buffer and no marquee contingency.`,
        flaw1Failure: 'Coastal gusts or sudden rain squall will destroy floral/audio gear and leave 150 guests exposed with nowhere to shelter.',
        flaw1Fix: 'Expand setup to 120 mins with a 30-min weather-check buffer, and fund a standby clear-span marquee + silent generator backup.',
        flaw3Title: 'Missing Coastal Shuttle Staging & Sound Curfew Compliance Gate',
        flaw3Evidence: 'Checklist omits T-7 beach shuttle dispatch schedule, elderly sand-matting, and municipal sound-limit test.',
        flaw3Fix: 'Add P0 coastal shuttle wave schedule, sand-access matting verification, and T-7 weather Go/No-Go trigger at 48 hours out.',
      },
      launch: {
        flaw1Title: 'Fatal Single-Point Live Demo & 45-Min 4K LED Wall Calibration',
        flaw1Evidence: `Block "${setupBlock.title}" gives only 45 mins for 4K LED wall + RF + livestream, with 0m buffer before Keynote live demo.`,
        flaw1Failure: 'A live Wi-Fi hiccup or LED wall sync drop in front of press & investors permanently damages launch credibility.',
        flaw1Fix: 'Expand AV load-in to 105 mins with a 20-min Full Dress Rehearsal Buffer, and mandate an offline recorded video/local-server demo failover.',
        flaw3Title: 'Missing RF Spectrum Sweep & VIP Press Embargo Check-In Lane',
        flaw3Evidence: 'Checklist has no dedicated RF wireless mic backup, bonded livestream failover, or fast-track press check-in protocol.',
        flaw3Fix: 'Add P0 RF spectrum scan, wired handheld backup mic, dedicated press fast-lane, and pre-recorded demo switch test.',
      },
      generic: {
        flaw1Title: 'Compressed Pre-Event Setup Window with Zero Recovery Buffer',
        flaw1Evidence: `Block "${setupBlock.title}" has ${setupBlock.durationMinutes} mins and 0m buffer before attendee arrival.`,
        flaw1Failure: 'Any vendor truck delay or AV cable fault cascades directly into doors-open delay and crowd bottlenecking.',
        flaw1Fix: 'Double setup window to 90 mins and insert an explicit 15-min Pre-Doors Readiness Buffer.',
        flaw3Title: 'Missing AV Failover & Crowd Bottleneck Mitigation Controls',
        flaw3Evidence: 'Checklist lacks pre-event dry-run rehearsal, backup power/audio check, and peak check-in lane splitting.',
        flaw3Fix: 'Add P0 tech rehearsal, dual-lane QR check-in setup, and dedicated safety/first-aid verification.',
      },
    }[scenario];

    return {
      verdict: 'REJECTED',
      critiqueScore: 67,
      auditSummary: `Draft v1.0 failed Quality Gate (67/100). Identified 3 severe operational vulnerabilities across setup buffer realism, critically thin 3% Contingency (${contingencyItem?.allocatedAmount} ${eventInput.currency}), and missing failure-mode checklist safeguards.`,
      flaws: [
        {
          id: 'FLAW-1',
          severity: 'CRITICAL',
          category: 'Schedule',
          title: flawByScenario.flaw1Title,
          evidenceInDraft: flawByScenario.flaw1Evidence,
          realWorldFailureMode: flawByScenario.flaw1Failure,
          requiredFix: flawByScenario.flaw1Fix,
        },
        {
          id: 'FLAW-2',
          severity: 'CRITICAL',
          category: 'Budget',
          title: 'Dangerously Underfunded Contingency (3%) & Lean Per-Head Catering',
          evidenceInDraft: `Contingency "${contingencyItem?.lineItem}" is only ${contingencyItem?.allocatedAmount} ${eventInput.currency} (3%), while Catering is ${cateringItem?.allocatedAmount} ${eventInput.currency} (~${Math.round((cateringItem?.allocatedAmount || 0) / guests)}/guest).`,
          realWorldFailureMode: 'Any single vendor surge, overtime fee, or 10% attendance buffer exhausts reserves immediately and forces catering cuts.',
          requiredFix: 'Trim non-essential Marketing/Decor & Venue extras to boost Contingency to 12% and increase Catering + AV redundancy allocation while keeping exact budget sum.',
        },
        {
          id: 'FLAW-3',
          severity: 'HIGH',
          category: 'Checklist',
          title: flawByScenario.flaw3Title,
          evidenceInDraft: flawByScenario.flaw3Evidence,
          realWorldFailureMode: 'Unmitigated single points of failure during peak event hours cannot be improvised live.',
          requiredFix: flawByScenario.flaw3Fix,
        },
      ],
      revisionInstructions:
        'WORKHORSE ACTION REQUIRED: (1) Expand Pre-Event Setup and insert dedicated Tech/Weather Buffer Windows. (2) Rebalance Budget to >=12% Contingency and strengthen Catering/AV redundancy without exceeding totalBudget. (3) Inject preventative P0 checklist controls for every single point of failure.',
    };
  }

  if (step === 'workhorse_v2') {
    const v2Split = allocateExact(total, {
      venue: 0.25,
      catering: 0.28,
      av: 0.24,
      marketing: 0.06,
      logistics: 0.05,
      contingency: 0.12, // Boosted from 3% -> 12%!
    });

    const baseSchedule = draftV1.schedule.map((block, idx) => {
      if (idx === 0) {
        return {
          ...block,
          startTime: scenario === 'launch' ? '02:45 PM' : scenario === 'wedding' ? '12:30 PM' : '06:45 AM',
          endTime: scenario === 'launch' ? '04:25 PM' : scenario === 'wedding' ? '02:30 PM' : '08:15 AM',
          durationMinutes: scenario === 'wedding' ? 120 : 100,
          bufferMinutes: 15,
          bufferStatus: 'OK',
          title: `${block.title} (Expanded Redundancy Window)`,
          notes: `${block.notes} Expanded setup window with early vendor call-time.`,
          changedInV2: true,
          changeReason: 'Resolved FLAW-1: Expanded compressed load-in window to absorb vendor delays.',
        };
      }
      return { ...block, changedInV2: false, changeReason: '' };
    });

    // Insert dedicated Buffer Window right after setup block
    const bufferBlock = {
      id: 'SCH-BUF-V2',
      startTime: scenario === 'launch' ? '04:25 PM' : scenario === 'wedding' ? '02:30 PM' : '08:15 AM',
      endTime: scenario === 'launch' ? '04:45 PM' : scenario === 'wedding' ? '03:00 PM' : '08:30 AM',
      durationMinutes: scenario === 'wedding' ? 30 : 20,
      title:
        scenario === 'hackathon'
          ? 'Pre-Doors Wi-Fi Load & Power Circuit Stress-Test'
          : scenario === 'wedding'
          ? 'Coastal Wind/Weather Go-No-Go & Sound Check Buffer'
          : scenario === 'launch'
          ? 'Full Keynote Dress Rehearsal & Demo Failover Switch Test'
          : 'Pre-Doors AV Dress Rehearsal & Crowd Flow Buffer',
      phase: 'Buffer Window',
      ownerRole: 'Technical & Ops Lead',
      bufferMinutes: 20,
      bufferStatus: 'OK',
      notes: 'Mandatory quality gate before opening attendee doors.',
      changedInV2: true,
      changeReason: 'Resolved FLAW-1: Added dedicated pre-doors stress-test & recovery buffer.',
    };

    const patchedSchedule = [baseSchedule[0], bufferBlock, ...baseSchedule.slice(1)];

    const patchedBudget = {
      totalBudget: total,
      currency: eventInput.currency,
      items: [
        { id: 'BUD-1', category: 'Venue', lineItem: 'Primary Venue Rental & Power Access (Negotiated Off-Peak)', allocatedAmount: v2Split.venue, rationale: 'Optimized venue package to free capital for contingency & catering.', auditFlag: 'OK', changedInV2: true, changeReason: 'Trimmed 3% venue extras to fund FLAW-2 contingency.' },
        { id: 'BUD-2', category: 'Catering', lineItem: `Enhanced Food, Hydration & Buffer Portions (${guests} guests)`, allocatedAmount: v2Split.catering, rationale: `Raised to ~${Math.round(v2Split.catering / guests)} ${eventInput.currency}/head (+10% meal buffer).`, auditFlag: 'OK', changedInV2: true, changeReason: 'Resolved FLAW-2: Increased per-head catering buffer.' },
        { id: 'BUD-3', category: 'AV/Tech', lineItem: 'Stage AV + Redundant Backup Connectivity / Failover Rig', allocatedAmount: v2Split.av, rationale: 'Includes backup 5G router / secondary mic / failover deck.', auditFlag: 'OK', changedInV2: true, changeReason: 'Resolved FLAW-1 & FLAW-3: Funded AV/network redundancy.' },
        { id: 'BUD-4', category: 'Marketing/Decor', lineItem: 'Essential Digital Signage & Streamlined Branding', allocatedAmount: v2Split.marketing, rationale: 'Consolidated print decor into reusable digital displays.', auditFlag: 'OK', changedInV2: true, changeReason: 'Reallocated low-ROI decor spend to critical reserves.' },
        { id: 'BUD-5', category: 'Logistics', lineItem: 'Crew Staffing, Security Shifts & Vendor Transport', allocatedAmount: v2Split.logistics, rationale: 'Focused on high-impact marshals and security coverage.', auditFlag: 'OK', changedInV2: false, changeReason: '' },
        { id: 'BUD-6', category: 'Contingency', lineItem: 'Hardened Emergency & Weather/Overtime Reserve (12%)', allocatedAmount: v2Split.contingency, rationale: 'Full 12% protected reserve against vendor/weather surprises.', auditFlag: 'OK', changedInV2: true, changeReason: 'Resolved FLAW-2: Quadrupled Contingency from 3% to 12%.' },
      ],
    };

    const extraChecklist = [
      {
        id: 'CHK-V2-1',
        timeline: 'T-7 Days',
        phaseGroup: 'Pre-Event',
        task:
          scenario === 'hackathon'
            ? 'Run 250-device Wi-Fi density test & stage bonded 5G failover router'
            : scenario === 'wedding'
            ? 'Lock T-48h coastal weather Go/No-Go trigger & standby clear-span marquee hold'
            : 'Pre-record offline 4K live demo failover video & scan RF mic spectrum',
        ownerRole: 'Technical Director',
        priority: 'P0 - Critical',
        preventiveTag: 'FLAW-1 / FLAW-3 Fix',
        changedInV2: true,
      },
      {
        id: 'CHK-V2-2',
        timeline: 'Day-Of',
        phaseGroup: 'Day-Of',
        task:
          scenario === 'hackathon'
            ? 'Verify overnight security shift handover, medical kit & 01:00 AM hot meal staging'
            : scenario === 'wedding'
            ? 'Deploy staggered shuttle marshals & lay elderly beach access matting 90m prior'
            : 'Open dedicated VIP/Press fast-lane check-in & verify wired backup handheld mic',
        ownerRole: 'Operations Lead',
        priority: 'P0 - Critical',
        preventiveTag: 'FLAW-3 Preventive Gate',
        changedInV2: true,
      },
      {
        id: 'CHK-V2-3',
        timeline: 'Day-Of',
        phaseGroup: 'Day-Of',
        task: 'Hold 12% Contingency Reserve sign-off authority exclusively with Event Commander',
        ownerRole: 'Finance / Event Lead',
        priority: 'P0 - Critical',
        preventiveTag: 'FLAW-2 Financial Guardrail',
        changedInV2: true,
      },
    ];

    return {
      versionTag: 'v2.0-hardened',
      summary: `Hardened operational plan v2.0 for ${eventInput.eventType}. Resolved all 3 Devil's Advocate flaws: expanded setup + added dedicated stress-test buffer, boosted Contingency from 3% to 12% while keeping exact total (${total} ${eventInput.currency}), and injected P0 failover controls.`,
      schedule: patchedSchedule,
      budget: patchedBudget,
      checklist: [...draftV1.checklist, ...extraChecklist],
      revisionsApplied: (audit1?.flaws || []).map((f) => ({
        flawId: f.id,
        targetArea: f.category,
        patchSummary:
          f.category === 'Schedule'
            ? 'Expanded setup window and inserted dedicated Pre-Doors Readiness Buffer.'
            : f.category === 'Budget'
            ? 'Rebalanced non-essential decor/venue spend to boost Contingency to 12% and increase Catering/AV buffers.'
            : 'Added P0 technical failover, safety, and crowd-flow checklist gates.',
      })),
    };
  }

  if (step === 'devils_advocate_final') {
    const prev = audit1?.critiqueScore || 67;
    return {
      verdict: 'APPROVED',
      readinessScore: 96,
      previousScore: prev,
      finalVerdictSummary: `All 3 critical flaws from Pass 1 (${prev}/100) are verified resolved in Workhorse v2.0-hardened. Setup buffers, 12% contingency reserve, exact budget parity, and P0 operational failovers meet production readiness standards (96/100).`,
      verifiedFixes: (audit1?.flaws || []).map((f) => ({
        flawId: f.id,
        flawTitle: f.title,
        verificationStatus: f.severity === 'CRITICAL' ? 'RESOLVED' : 'HARDENED',
        auditorNote: `Verified concrete patch in v2.0-hardened (${f.category} controls updated and cross-checked).`,
      })),
      remainingWatchItems: [
        'Conduct final T-24h vendor arrival confirmation call.',
        'Monitor live check-in throughput during first 20 minutes of doors open.',
      ],
    };
  }

  throw new Error(`Unknown simulation step: ${step}`);
}
