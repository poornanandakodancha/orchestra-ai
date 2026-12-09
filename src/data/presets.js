export function getFutureDateString(daysFromToday) {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  return date.toISOString().split('T')[0];
}

export const DEMO_PRESETS = [
  {
    id: 'ai-hackathon',
    name: '24-Hour AI Hackathon',
    tag: 'Tight Timeline • High Density',
    badgeColor: 'violet',
    imageUrl:
      'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=600&q=80',
    fallbackGradient: 'bg-gradient-to-br from-violet-950 via-indigo-950 to-zinc-900',
    eventType: 'Tech Hackathon',
    daysAhead: 14,
    totalBudget: 150000,
    currency: 'INR',
    guestCount: 250,
    specialNotes:
      '24-hour continuous AI Hackathon. Tight 14-day prep window, midnight pizza & caffeine drop, overnight venue security, 60+ team power/Wi-Fi density, mentor office hours, and live demo day judging.',
  },
  {
    id: 'beach-wedding',
    name: 'Luxury Beach Wedding',
    tag: 'Weather Risk • VIP Logistics',
    badgeColor: 'amber',
    imageUrl:
      'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=600&q=80',
    fallbackGradient: 'bg-gradient-to-br from-amber-950 via-stone-900 to-zinc-900',
    eventType: 'Wedding',
    daysAhead: 45,
    totalBudget: 25000,
    currency: 'USD',
    guestCount: 150,
    specialNotes:
      'Coastal sunset ceremony & reception with beachfront stage. High coastal wind/rain risk requiring storm marquee backup, acoustic sunset band, plated 4-course dinner, and guest shuttle logistics.',
  },
  {
    id: 'startup-launch',
    name: 'Startup Product Launch',
    tag: 'AV-Heavy • Press & Investors',
    badgeColor: 'cyan',
    imageUrl:
      'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=600&q=80',
    fallbackGradient: 'bg-gradient-to-br from-cyan-950 via-slate-900 to-zinc-900',
    eventType: 'Startup Product Launch',
    daysAhead: 10,
    totalBudget: 80000,
    currency: 'INR',
    guestCount: 80,
    specialNotes:
      'Investor & press keynote launch. AV-heavy setup with 4K LED wall, dual wireless lavalier mics, live product demo failover, livestream feed, and curated cocktail networking.',
  },
];

export const EVENT_TYPES = [
  'Tech Hackathon',
  'Wedding',
  'Corporate Summit',
  'College Fest',
  'Startup Product Launch',
  'Music & Arts Showcase',
  'Developer Conference',
];

export function formatCurrency(amount, currency = 'INR') {
  const num = Number(amount) || 0;
  if (currency === 'INR') {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(num);
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(num);
}

export function getDaysUntil(dateStr) {
  if (!dateStr) return 30;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(dateStr + 'T00:00:00');
  const diffMs = target.getTime() - today.getTime();
  return Math.max(0, Math.round(diffMs / (1000 * 60 * 60 * 24)));
}
