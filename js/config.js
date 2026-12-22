// Core constants, equipment catalog, focus modules, weekly presets, and inline SVG form diagrams
window.App = window.App || {};

App.APP_VERSION = 'v2.7';
App.DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
App.STORAGE_KEY = 'home_fitness_stamina_tracker_v4';
App.LEGACY_STORAGE_KEY = 'stamina_stability_tracker_v3';
App.BREATH_CYCLE_MS = 10000; // 4s inhale, 6s exhale

// Deterministic lightweight hash (works on file://, localhost, and HTTPS)
App.hashPasscode = function (str) {
  const s = 'hfst-v4:' + String(str || '');
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) {
    const ch = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
};

// Default passcode is "1234" (user can change it anytime once unlocked)
App.DEFAULT_PASSCODE_HASH = App.hashPasscode('1234');

App.EQUIPMENT = {
  treadmill: { id: 'treadmill', label: 'Treadmill', short: 'Treadmill', icon: '🏃' },
  boxing: { id: 'boxing', label: 'Music Boxing', short: 'Boxing', icon: '🥊' },
  cycle: { id: 'cycle', label: 'Mini Cycle', short: 'Cycle', icon: '🚴' },
  stepBands: { id: 'stepBands', label: 'Step + Bands', short: 'Step & Bands', icon: '🪜' },
  kettlebell: { id: 'kettlebell', label: '6 kg Kettlebell', short: '6 kg KB', icon: '🏋️' },
  mat: { id: 'mat', label: 'Yoga Mat', short: 'Yoga Mat', icon: '🧘' }
};

App.DEFAULT_TREADMILL = {
  unit: 'km/h',
  walkSpeed: 4.0,
  inclineWalkSpeed: 4.5,
  inclineLevel: 4,
  jogSpeed: 6.0
};

App.DEFAULT_KB_KG = 6;

App.WARMUP_STEPS = [
  { id: 'wu-1', name: 'Warmup: Arm Swings & Shoulder Circles', sec: 30, cue: 'Loosen upper back and shoulders smoothly before training.', gearTag: 'Warmup' },
  { id: 'wu-2', name: 'Warmup: Wrist Circles & Tendon Glides', sec: 30, cue: 'Gentle palm-up/down stretches and smooth finger opens.', gearTag: 'Warmup' },
  { id: 'wu-3', name: 'Warmup: Hip Circles & Light March', sec: 60, cue: 'Wake up ankles, knees, and hips for strength or cardio.', gearTag: 'Warmup' }
];

App.BOXING_PRESETS = [
  { id: 'box-3x2', label: '🥊 3 × 2m (45s rest)', rounds: 3, workSec: 120, restSec: 45 },
  { id: 'box-4x3', label: '🥊 4 × 3m (60s rest)', rounds: 4, workSec: 180, restSec: 60 },
  { id: 'box-5x2', label: '🥊 5 × 2m (30s rest)', rounds: 5, workSec: 120, restSec: 30 }
];

App.FOCUSES = {
  upper: {
    id: 'upper',
    name: 'Upper Body & Arms',
    short: 'Upper',
    icon: '💪',
    pillCls: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30',
    subtitle: 'Balanced push + pull work with step incline push-ups, bands, 6 kg KB & tabletop arm cycling.',
    pillars: ['upper'],
    heavyMuscles: ['upper']
  },
  legs: {
    id: 'legs',
    name: 'Legs & Glutes',
    short: 'Legs',
    icon: '🦵',
    pillCls: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
    subtitle: 'Lower-body strength, hip drive & ankle stability using your step box and 6 kg kettlebell.',
    pillars: ['legs'],
    heavyMuscles: ['legs']
  },
  cardio: {
    id: 'cardio',
    name: 'Cardio & Stamina',
    short: 'Cardio',
    icon: '❤️',
    pillCls: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30',
    subtitle: 'Beginner-calibrated aerobic endurance across treadmill, music boxing rounds & mini-cycle.',
    pillars: ['cardio'],
    heavyMuscles: []
  },
  core: {
    id: 'core',
    name: 'Core & Stability',
    short: 'Core',
    icon: '🎯',
    pillCls: 'bg-teal-500/15 text-teal-700 dark:text-teal-300 border-teal-500/30',
    subtitle: 'Anti-extension core strength, posture support & rhythmic hip stability on the mat.',
    pillars: ['core'],
    heavyMuscles: ['core']
  },
  dexterity: {
    id: 'dexterity',
    name: 'Grip & Dexterity',
    short: 'Grip',
    icon: '⚡',
    privateModule: true,
    pillCls: 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30',
    subtitle: 'Cadence endurance, tempo mobility glides, grip holds & wrist/tendon conditioning.',
    pillars: ['dexterity'],
    heavyMuscles: ['dexterity']
  },
  fullbody: {
    id: 'fullbody',
    name: 'Full-Body Conditioning',
    short: 'Full-Body',
    icon: '🔥',
    pillCls: 'bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/30',
    subtitle: 'Energizing circuit blending boxing/cycle cardio, legs, upper push/pull & core.',
    pillars: ['cardio', 'upper', 'legs'],
    heavyMuscles: ['upper', 'legs']
  },
  recovery: {
    id: 'recovery',
    name: 'Recovery, Posture & Mobility',
    short: 'Recovery',
    icon: '🌬️',
    pillCls: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30',
    subtitle: 'Downshifts your nervous system with 4–6 breathing, posture work & low-tension flush.',
    pillars: ['recovery'],
    heavyMuscles: []
  }
};

App.FOCUS_ORDER = ['upper', 'legs', 'cardio', 'core', 'dexterity', 'fullbody', 'recovery'];

App.BALANCE_PILLARS = [
  { id: 'cardio', label: 'Cardio', icon: '❤️' },
  { id: 'upper', label: 'Upper', icon: '💪' },
  { id: 'legs', label: 'Legs', icon: '🦵' },
  { id: 'core', label: 'Core', icon: '🎯' },
  { id: 'dexterity', label: 'Grip', icon: '⚡', privateModule: true },
  { id: 'recovery', label: 'Recovery', icon: '🌬️' }
];

App.WEEKLY_PRESETS = {
  balanced: {
    id: 'balanced',
    name: 'Balanced All-Rounder',
    desc: 'Well-rounded mix of Upper, Cardio, Core, Legs, Boxing/Stamina, Full-Body & Recovery.',
    days: {
      Mon: { focus: 'upper', finisher: 'none' },
      Tue: { focus: 'cardio', finisher: 'none' },
      Wed: { focus: 'core', finisher: 'posture' },
      Thu: { focus: 'legs', finisher: 'none' },
      Fri: { focus: 'cardio', finisher: 'boxing' },
      Sat: { focus: 'fullbody', finisher: 'none' },
      Sun: { focus: 'recovery', finisher: 'none' }
    },
    unlockedDays: {
      Fri: { focus: 'dexterity', finisher: 'boxing' }
    }
  },
  cardio: {
    id: 'cardio',
    name: 'Cardio & Stamina Priority',
    desc: 'Three aerobic/boxing sessions paired with supportive strength, core & recovery.',
    days: {
      Mon: { focus: 'cardio', finisher: 'none' },
      Tue: { focus: 'upper', finisher: 'none' },
      Wed: { focus: 'cardio', finisher: 'core' },
      Thu: { focus: 'legs', finisher: 'none' },
      Fri: { focus: 'cardio', finisher: 'boxing' },
      Sat: { focus: 'fullbody', finisher: 'none' },
      Sun: { focus: 'recovery', finisher: 'none' }
    },
    unlockedDays: {
      Fri: { focus: 'cardio', finisher: 'dexterity' }
    }
  },
  strength: {
    id: 'strength',
    name: 'Strength & Muscle Focus',
    desc: 'Upper/Lower split twice weekly using your 6 kg KB & step + bands, with 2 cardio hits.',
    days: {
      Mon: { focus: 'upper', finisher: 'none' },
      Tue: { focus: 'legs', finisher: 'none' },
      Wed: { focus: 'cardio', finisher: 'core' },
      Thu: { focus: 'upper', finisher: 'posture' },
      Fri: { focus: 'legs', finisher: 'none' },
      Sat: { focus: 'fullbody', finisher: 'none' },
      Sun: { focus: 'recovery', finisher: 'none' }
    },
    unlockedDays: {
      Thu: { focus: 'upper', finisher: 'dexterity' }
    }
  },
  dexterity: {
    id: 'dexterity',
    name: 'Grip & Stamina Hybrid',
    desc: 'Dedicated Grip & Dexterity 3x/week balanced with cardio & full-body conditioning.',
    privateModule: true,
    days: {
      Mon: { focus: 'dexterity', finisher: 'none' },
      Tue: { focus: 'cardio', finisher: 'none' },
      Wed: { focus: 'recovery', finisher: 'none' },
      Thu: { focus: 'dexterity', finisher: 'core' },
      Fri: { focus: 'cardio', finisher: 'dexterity' },
      Sat: { focus: 'fullbody', finisher: 'none' },
      Sun: { focus: 'recovery', finisher: 'none' }
    }
  }
};

App.FINISHERS = {
  none: { id: 'none', label: 'No Finisher', short: 'None', pillars: [] },
  boxing: { id: 'boxing', label: '+3m Music Boxing Burnout', short: '+Boxing', pillars: ['cardio'] },
  dexterity: { id: 'dexterity', label: '+4m Grip & Reflex Finisher', short: '+Grip', pillars: ['dexterity'], privateModule: true },
  core: { id: 'core', label: '+4m Core Stability Finisher', short: '+Core', pillars: ['core'] },
  cycle: { id: 'cycle', label: '+5m Mini-Cycle Flush', short: '+Cycle', pillars: ['cardio'] },
  posture: { id: 'posture', label: '+3m Posture & Mobility Stretch', short: '+Posture', pillars: ['recovery'] }
};

App.DIAGRAMS = {
  pushup: `<svg viewBox="0 0 180 70" class="w-36 h-14 mx-auto text-sage-500"><line x1="10" y1="62" x2="170" y2="62" stroke="currentColor" stroke-width="2" opacity="0.3"/><rect x="130" y="38" width="32" height="24" rx="4" fill="currentColor" opacity="0.22"/><circle cx="122" cy="24" r="6" fill="currentColor"/><line x1="116" y1="29" x2="46" y2="56" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><line x1="116" y1="29" x2="136" y2="39" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>`,
  plank: `<svg viewBox="0 0 180 70" class="w-36 h-14 mx-auto text-sage-500"><line x1="10" y1="60" x2="170" y2="60" stroke="currentColor" stroke-width="2" opacity="0.3"/><circle cx="136" cy="36" r="6" fill="currentColor"/><line x1="128" y1="40" x2="42" y2="54" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><polyline points="128,40 128,57 146,57" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>`,
  taps: `<svg viewBox="0 0 180 70" class="w-36 h-14 mx-auto text-amber-500"><rect x="24" y="48" width="132" height="10" rx="4" fill="currentColor" opacity="0.2"/><path d="M55 34 Q75 18 95 34 L125 34" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/><circle cx="125" cy="38" r="4" fill="currentColor"/><path d="M117 24 L125 31 L133 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
  glide: `<svg viewBox="0 0 180 70" class="w-36 h-14 mx-auto text-sky-500"><rect x="24" y="48" width="132" height="10" rx="5" fill="currentColor" opacity="0.2"/><path d="M68 38 L112 38" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><path d="M54 38 L44 38 M48 33 L43 38 L48 43 M126 38 L136 38 M132 33 L137 38 L132 43" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`,
  towel: `<svg viewBox="0 0 180 70" class="w-36 h-14 mx-auto text-sage-500"><rect x="44" y="28" width="92" height="14" rx="7" fill="currentColor" opacity="0.28"/><path d="M66 22 A14 14 0 0 0 66 48 M114 22 A14 14 0 0 1 114 48" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>`,
  treadmill: `<svg viewBox="0 0 180 70" class="w-36 h-14 mx-auto text-rose-500"><line x1="25" y1="60" x2="155" y2="46" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><circle cx="92" cy="18" r="6" fill="currentColor"/><line x1="92" y1="25" x2="88" y2="42" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/><polyline points="88,42 76,55 104,52" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>`,
  core: `<svg viewBox="0 0 180 70" class="w-36 h-14 mx-auto text-teal-500"><line x1="15" y1="58" x2="165" y2="58" stroke="currentColor" stroke-width="2" opacity="0.3"/><circle cx="44" cy="48" r="6" fill="currentColor"/><path d="M52 52 Q90 56 120 48 L152 34" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>`,
  kettlebell: `<svg viewBox="0 0 180 70" class="w-36 h-14 mx-auto text-emerald-500"><path d="M74 26 C74 12, 106 12, 106 26" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><circle cx="90" cy="44" r="18" fill="currentColor" opacity="0.25" stroke="currentColor" stroke-width="3"/><text x="90" y="48" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">KB</text></svg>`,
  step: `<svg viewBox="0 0 180 70" class="w-36 h-14 mx-auto text-emerald-500"><line x1="14" y1="62" x2="166" y2="62" stroke="currentColor" stroke-width="2" opacity="0.25"/><rect x="44" y="38" width="92" height="12" rx="3" fill="currentColor" opacity="0.35" stroke="currentColor" stroke-width="2"/><rect x="48" y="50" width="14" height="12" rx="2" fill="currentColor" opacity="0.5"/><rect x="118" y="50" width="14" height="12" rx="2" fill="currentColor" opacity="0.5"/><path d="M90 14 L90 30 M83 22 L90 14 L97 22" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>`,
  bands: `<svg viewBox="0 0 180 70" class="w-36 h-14 mx-auto text-indigo-500"><rect x="52" y="48" width="76" height="10" rx="3" fill="currentColor" opacity="0.25"/><path d="M56 52 Q40 34 62 20" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M124 52 Q140 34 118 20" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><rect x="55" y="14" width="14" height="6" rx="2" fill="currentColor"/><rect x="111" y="14" width="14" height="6" rx="2" fill="currentColor"/></svg>`,
  cycle: `<svg viewBox="0 0 180 70" class="w-36 h-14 mx-auto text-sky-500"><line x1="36" y1="58" x2="144" y2="58" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M62 56 Q90 14 118 56" fill="currentColor" opacity="0.22" stroke="currentColor" stroke-width="2.5"/><circle cx="90" cy="40" r="9" fill="none" stroke="currentColor" stroke-width="2.5"/><line x1="66" y1="40" x2="114" y2="40" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><rect x="54" y="35" width="12" height="10" rx="2" fill="currentColor"/><rect x="114" y="35" width="12" height="10" rx="2" fill="currentColor"/></svg>`,
  boxing: `<svg viewBox="0 0 180 70" class="w-36 h-14 mx-auto text-rose-500"><circle cx="90" cy="35" r="28" fill="currentColor" opacity="0.16" stroke="currentColor" stroke-width="2.5"/><circle cx="90" cy="35" r="7" fill="currentColor" opacity="0.5"/><circle cx="90" cy="14" r="5" fill="currentColor"/><circle cx="109" cy="25" r="5" fill="currentColor" opacity="0.75"/><circle cx="109" cy="45" r="5" fill="currentColor" opacity="0.75"/><circle cx="90" cy="56" r="5" fill="currentColor" opacity="0.75"/><circle cx="71" cy="45" r="5" fill="currentColor" opacity="0.75"/><circle cx="71" cy="25" r="5" fill="currentColor"/></svg>`
};
