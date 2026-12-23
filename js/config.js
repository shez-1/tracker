// Core constants, equipment catalog, focus modules, weekly presets, and inline SVG form diagrams
window.App = window.App || {};

App.APP_VERSION = 'v4.17';
App.DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
App.STORAGE_KEY = 'home_fitness_stamina_tracker_v4';
App.LEGACY_STORAGE_KEY = 'stamina_stability_tracker_v3';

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
  stepBands: { id: 'stepBands', label: 'Step Box & Bands', short: 'Step & Bands', icon: '🪜' },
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

App.FOCUSES = {
  upper: {
    id: 'upper',
    name: 'Upper Body & Arms',
    short: 'Upper',
    icon: '💪',
    pillCls: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30',
    subtitle: 'Push, pull & arm stamina with step bands, kettlebell & mini-cycle.',
    pillars: ['upper'],
    heavyMuscles: ['upper']
  },
  legs: {
    id: 'legs',
    name: 'Legs & Glutes',
    short: 'Legs',
    icon: '🦵',
    pillCls: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
    subtitle: 'Leg strength & balance using your step box and kettlebell.',
    pillars: ['legs'],
    heavyMuscles: ['legs']
  },
  cardio: {
    id: 'cardio',
    name: 'Cardio & Stamina',
    short: 'Cardio',
    icon: '❤️',
    pillCls: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30',
    subtitle: 'Treadmill, wall boxing & mini-cycle stamina.',
    pillars: ['cardio'],
    heavyMuscles: []
  },
  core: {
    id: 'core',
    name: 'Core & Stability',
    short: 'Core',
    icon: '🎯',
    pillCls: 'bg-teal-500/15 text-teal-700 dark:text-teal-300 border-teal-500/30',
    subtitle: 'Abs, back support & posture on your yoga mat.',
    pillars: ['core'],
    heavyMuscles: ['core']
  },
  dexterity: {
    id: 'dexterity',
    name: 'Optional Bonus',
    short: 'Bonus',
    icon: '✨',
    privateModule: true,
    pillCls: 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30',
    subtitle: 'Bed-friendly reflex taps, tempo glides & hand care.',
    pillars: ['dexterity'],
    heavyMuscles: []
  },
  fullbody: {
    id: 'fullbody',
    name: 'Full-Body Conditioning',
    short: 'Full-Body',
    icon: '🔥',
    pillCls: 'bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/30',
    subtitle: 'All-in-one mix of boxing, legs, upper body & core.',
    pillars: ['cardio', 'upper', 'legs'],
    heavyMuscles: ['upper', 'legs']
  },
  recovery: {
    id: 'recovery',
    name: 'Recovery & Mobility',
    short: 'Recovery',
    icon: '🌬️',
    pillCls: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30',
    subtitle: 'Easy stretching, posture & light cycling to recover.',
    pillars: ['recovery'],
    heavyMuscles: []
  }
};

App.FOCUS_ORDER = ['upper', 'legs', 'cardio', 'core', 'fullbody', 'recovery'];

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
    }
  }
};

App.FINISHERS = {
  none: { id: 'none', label: 'No Finisher', short: 'None', pillars: [] },
  boxing: { id: 'boxing', label: '+3m Music Boxing Burnout', short: '+Boxing', pillars: ['cardio'] },
  core: { id: 'core', label: '+4m Core Stability Finisher', short: '+Core', pillars: ['core'] },
  cycle: { id: 'cycle', label: '+5m Mini-Cycle Flush', short: '+Cycle', pillars: ['cardio'] },
  posture: { id: 'posture', label: '+3m Posture & Mobility Stretch', short: '+Posture', pillars: ['recovery'] }
};

App.DIAGRAMS = {
  // Standing wall push-ups: angled body leaning palms into vertical wall
  wallPush: `<svg viewBox="0 0 180 74" class="w-40 h-16 mx-auto text-sage-500"><line x1="14" y1="64" x2="152" y2="64" stroke="currentColor" stroke-width="2" opacity="0.28"/><line x1="142" y1="10" x2="142" y2="64" stroke="currentColor" stroke-width="4" opacity="0.45"/><circle cx="108" cy="18" r="6" fill="currentColor"/><line x1="104" y1="24" x2="72" y2="63" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><polyline points="102,29 124,33 141,29" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M114 14 L126 14 M122 10 L127 14 L122 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" opacity="0.7"/></svg>`,

  // Lying on back pressing kettlebell straight up toward ceiling
  kbPress: `<svg viewBox="0 0 180 74" class="w-40 h-16 mx-auto text-emerald-500"><line x1="16" y1="62" x2="164" y2="62" stroke="currentColor" stroke-width="2" opacity="0.28"/><circle cx="42" cy="54" r="6" fill="currentColor"/><line x1="48" y1="57" x2="104" y2="57" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><polyline points="104,57 124,41 140,61" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><line x1="72" y1="55" x2="72" y2="27" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="72" cy="20" r="8" fill="currentColor" opacity="0.3" stroke="currentColor" stroke-width="2.2"/><path d="M90 36 L90 20 M86 24 L90 19 L94 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" opacity="0.75"/></svg>`,

  // Standing chest-hold goblet squat with kettlebell
  kbSquat: `<svg viewBox="0 0 180 74" class="w-40 h-16 mx-auto text-emerald-500"><line x1="20" y1="64" x2="160" y2="64" stroke="currentColor" stroke-width="2" opacity="0.28"/><circle cx="88" cy="18" r="6" fill="currentColor"/><line x1="86" y1="24" x2="78" y2="44" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><polyline points="78,44 102,46 98,63" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><line x1="85" y1="30" x2="100" y2="33" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="106" cy="34" r="6.5" fill="currentColor" opacity="0.32" stroke="currentColor" stroke-width="2"/><path d="M58 26 L58 44 M54 40 L58 45 L62 40" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" opacity="0.7"/></svg>`,

  // Hip hinge (RDL) with flat back & KB hanging in front of thighs
  kbHinge: `<svg viewBox="0 0 180 74" class="w-40 h-16 mx-auto text-emerald-500"><line x1="20" y1="64" x2="160" y2="64" stroke="currentColor" stroke-width="2" opacity="0.28"/><circle cx="120" cy="24" r="6" fill="currentColor"/><line x1="114" y1="27" x2="76" y2="36" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><polyline points="76,36 82,50 80,63" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/><line x1="104" y1="31" x2="104" y2="50" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="104" cy="56" r="6" fill="currentColor" opacity="0.32" stroke="currentColor" stroke-width="2"/><path d="M62 35 L48 35 M52 31 L47 35 L52 39" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" opacity="0.7"/></svg>`,

  // One-arm KB row resting free hand on chair
  kbRow: `<svg viewBox="0 0 180 74" class="w-40 h-16 mx-auto text-emerald-500"><line x1="16" y1="64" x2="164" y2="64" stroke="currentColor" stroke-width="2" opacity="0.28"/><polyline points="122,63 122,40 144,40 144,63" fill="none" stroke="currentColor" stroke-width="2.5" opacity="0.4"/><line x1="144" y1="24" x2="144" y2="40" stroke="currentColor" stroke-width="2.5" opacity="0.4"/><circle cx="104" cy="22" r="6" fill="currentColor"/><line x1="98" y1="26" x2="68" y2="37" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><line x1="68" y1="37" x2="64" y2="63" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/><line x1="94" y1="28" x2="124" y2="40" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" opacity="0.6"/><polyline points="86,32 82,46 88,52" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="90" cy="56" r="5.5" fill="currentColor" opacity="0.32" stroke="currentColor" stroke-width="2"/><path d="M104 52 L104 38 M100 42 L104 37 L108 42" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" opacity="0.7"/></svg>`,

  // Standing KB curl & overhead press
  kbOverhead: `<svg viewBox="0 0 180 74" class="w-40 h-16 mx-auto text-emerald-500"><line x1="20" y1="64" x2="160" y2="64" stroke="currentColor" stroke-width="2" opacity="0.28"/><circle cx="90" cy="24" r="5.5" fill="currentColor"/><line x1="90" y1="30" x2="90" y2="48" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><line x1="90" y1="48" x2="82" y2="63" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/><line x1="90" y1="48" x2="98" y2="63" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/><polyline points="80,34 78,20 84,14" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/><polyline points="100,34 102,20 96,14" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/><circle cx="90" cy="11" r="6" fill="currentColor" opacity="0.32" stroke="currentColor" stroke-width="2"/><path d="M118 32 L118 14 M114 18 L118 13 L122 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" opacity="0.7"/></svg>`,

  // Standing tall holding KB in one hand at side (suitcase march)
  kbSuitcase: `<svg viewBox="0 0 180 74" class="w-40 h-16 mx-auto text-emerald-500"><line x1="20" y1="64" x2="160" y2="64" stroke="currentColor" stroke-width="2" opacity="0.28"/><circle cx="88" cy="14" r="5.5" fill="currentColor"/><line x1="88" y1="20" x2="88" y2="42" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><line x1="88" y1="42" x2="82" y2="63" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/><polyline points="88,42 100,46 98,58" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><line x1="84" y1="24" x2="72" y2="44" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/><circle cx="71" cy="50" r="6" fill="currentColor" opacity="0.32" stroke="currentColor" stroke-width="2"/></svg>`,

  // Standing side bend holding KB in one hand
  kbSideBend: `<svg viewBox="0 0 180 74" class="w-40 h-16 mx-auto text-emerald-500"><line x1="20" y1="64" x2="160" y2="64" stroke="currentColor" stroke-width="2" opacity="0.28"/><circle cx="78" cy="17" r="5.5" fill="currentColor"/><line x1="81" y1="22" x2="90" y2="42" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><line x1="90" y1="42" x2="84" y2="63" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/><line x1="90" y1="42" x2="96" y2="63" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/><line x1="80" y1="26" x2="72" y2="46" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/><circle cx="71" cy="52" r="5.5" fill="currentColor" opacity="0.32" stroke="currentColor" stroke-width="2"/><path d="M62 20 Q56 30 62 40" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" opacity="0.7"/></svg>`,

  // Step box + clipped bands rows / curl-press
  bands: `<svg viewBox="0 0 180 74" class="w-40 h-16 mx-auto text-indigo-500"><rect x="46" y="54" width="88" height="10" rx="3" fill="currentColor" opacity="0.25" stroke="currentColor" stroke-width="1.8"/><circle cx="90" cy="14" r="5.5" fill="currentColor"/><line x1="90" y1="20" x2="90" y2="40" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><line x1="90" y1="40" x2="82" y2="54" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/><line x1="90" y1="40" x2="98" y2="54" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/><path d="M52 58 Q56 40 74 32" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="3 2"/><path d="M128 58 Q124 40 106 32" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="3 2"/><polyline points="86,26 74,32" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/><polyline points="94,26 106,32" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/></svg>`,

  // Side-view bent-over band row on step box (fists pulling straight up to hips)
  bandRow: `<svg viewBox="0 0 180 74" class="w-40 h-16 mx-auto text-indigo-500"><rect x="46" y="56" width="88" height="10" rx="3" fill="currentColor" opacity="0.25" stroke="currentColor" stroke-width="1.8"/><circle cx="116" cy="18" r="5.5" fill="currentColor"/><line x1="111" y1="22" x2="82" y2="38" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><polyline points="82,38 88,48 82,56" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/><polyline points="82,38 96,48 92,56" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/><line x1="94" y1="58" x2="88" y2="38" stroke="currentColor" stroke-width="2" stroke-dasharray="3 2" opacity="0.85"/><polyline points="103,26 83,24 88,38" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="88" cy="38" r="3.2" fill="currentColor"/><path d="M72 46 L72 31 M68 35 L72 30 L76 35" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`,

  // Unclipped band chest press / pull-apart across chest
  bandPull: `<svg viewBox="0 0 180 74" class="w-40 h-16 mx-auto text-indigo-500"><circle cx="90" cy="16" r="5.5" fill="currentColor"/><line x1="90" y1="22" x2="90" y2="56" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><line x1="52" y1="30" x2="128" y2="30" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><line x1="48" y1="34" x2="132" y2="34" stroke="currentColor" stroke-width="2" stroke-dasharray="4 2" opacity="0.8"/><path d="M44 22 L34 22 M38 18 L33 22 L38 26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M136 22 L146 22 M142 18 L147 22 L142 26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`,

  // Standing / sitting arm circles in T-pose
  armCircles: `<svg viewBox="0 0 180 74" class="w-40 h-16 mx-auto text-sage-500"><circle cx="90" cy="18" r="5.5" fill="currentColor"/><line x1="90" y1="24" x2="90" y2="58" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><line x1="54" y1="30" x2="126" y2="30" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="48" cy="30" r="8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-dasharray="3 2" opacity="0.75"/><circle cx="132" cy="30" r="8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-dasharray="3 2" opacity="0.75"/></svg>`,

  // Sitting upright pressing pillow forward (In-Bed Pillow Chest Press)
  pillowPress: `<svg viewBox="0 0 180 74" class="w-40 h-16 mx-auto text-sky-500"><line x1="18" y1="60" x2="162" y2="60" stroke="currentColor" stroke-width="2.5" opacity="0.3"/><circle cx="62" cy="20" r="5.5" fill="currentColor"/><line x1="62" y1="26" x2="62" y2="56" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><line x1="62" y1="56" x2="112" y2="56" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/><line x1="64" y1="34" x2="98" y2="34" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><rect x="98" y="24" width="18" height="20" rx="6" fill="currentColor" opacity="0.28" stroke="currentColor" stroke-width="2"/><path d="M122 34 L138 34 M133 30 L139 34 L133 38" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" opacity="0.75"/></svg>`,

  // Sitting upright pulling shoulder blades back / overhead arm raises
  seatedUpper: `<svg viewBox="0 0 180 74" class="w-40 h-16 mx-auto text-sky-500"><line x1="20" y1="60" x2="160" y2="60" stroke="currentColor" stroke-width="2.5" opacity="0.3"/><circle cx="80" cy="26" r="5.5" fill="currentColor"/><line x1="80" y1="32" x2="80" y2="56" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><line x1="80" y1="56" x2="122" y2="56" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/><polyline points="78,36 66,20 74,10" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/><polyline points="82,36 94,20 86,10" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/><path d="M108 26 L108 12 M104 16 L108 11 L112 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" opacity="0.7"/></svg>`,

  // Lying face-down lifting arms (Y-T-W raises)
  faceDown: `<svg viewBox="0 0 180 74" class="w-40 h-16 mx-auto text-sage-500"><line x1="16" y1="58" x2="164" y2="58" stroke="currentColor" stroke-width="2" opacity="0.28"/><circle cx="122" cy="48" r="5.5" fill="currentColor"/><line x1="42" y1="54" x2="116" y2="52" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><line x1="112" y1="50" x2="144" y2="34" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M148 44 L148 28 M144 32 L148 27 L152 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" opacity="0.7"/></svg>`,

  // Step box step-ups / marching
  step: `<svg viewBox="0 0 180 74" class="w-40 h-16 mx-auto text-emerald-500"><line x1="16" y1="64" x2="164" y2="64" stroke="currentColor" stroke-width="2" opacity="0.25"/><rect x="86" y="46" width="56" height="16" rx="3" fill="currentColor" opacity="0.28" stroke="currentColor" stroke-width="2"/><circle cx="72" cy="14" r="5.5" fill="currentColor"/><line x1="72" y1="20" x2="72" y2="40" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><line x1="72" y1="40" x2="62" y2="63" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/><polyline points="72,40 88,36 96,46" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M114 34 L114 20 M110 24 L114 19 L118 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" opacity="0.7"/></svg>`,

  // Standing lunge with light wall touch
  lunge: `<svg viewBox="0 0 180 74" class="w-40 h-16 mx-auto text-emerald-500"><line x1="16" y1="64" x2="164" y2="64" stroke="currentColor" stroke-width="2" opacity="0.28"/><line x1="142" y1="12" x2="142" y2="64" stroke="currentColor" stroke-width="3" opacity="0.35"/><circle cx="90" cy="18" r="5.5" fill="currentColor"/><line x1="90" y1="24" x2="88" y2="44" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><polyline points="88,44 108,46 108,63" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><polyline points="88,44 70,54 58,63" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><line x1="92" y1="30" x2="141" y2="30" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" opacity="0.65"/></svg>`,

  // Bodyweight squat reaching arms forward
  squat: `<svg viewBox="0 0 180 74" class="w-40 h-16 mx-auto text-emerald-500"><line x1="20" y1="64" x2="160" y2="64" stroke="currentColor" stroke-width="2" opacity="0.28"/><circle cx="84" cy="20" r="5.5" fill="currentColor"/><line x1="82" y1="26" x2="72" y2="44" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><polyline points="72,44 98,46 96,63" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><line x1="80" y1="30" x2="112" y2="28" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/></svg>`,

  // Calf raises rising onto tiptoes
  calfRaise: `<svg viewBox="0 0 180 74" class="w-40 h-16 mx-auto text-emerald-500"><line x1="18" y1="64" x2="162" y2="64" stroke="currentColor" stroke-width="2" opacity="0.28"/><rect x="66" y="54" width="48" height="10" rx="3" fill="currentColor" opacity="0.22"/><circle cx="90" cy="14" r="5.5" fill="currentColor"/><line x1="90" y1="20" x2="90" y2="42" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><polyline points="90,42 90,52 98,54" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/><path d="M114 48 L114 28 M110 32 L114 27 L118 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" opacity="0.75"/></svg>`,

  // Lying hip bridge (knees bent, hips lifted into ramp)
  bridge: `<svg viewBox="0 0 180 74" class="w-40 h-16 mx-auto text-teal-500"><line x1="16" y1="62" x2="164" y2="62" stroke="currentColor" stroke-width="2" opacity="0.28"/><circle cx="42" cy="54" r="5.5" fill="currentColor"/><line x1="48" y1="57" x2="108" y2="34" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><line x1="108" y1="34" x2="124" y2="61" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/><path d="M84 56 L84 42 M80 46 L84 41 L88 46" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" opacity="0.75"/></svg>`,

  // Side-lying knee opens (clamshell motion)
  sideKnee: `<svg viewBox="0 0 180 74" class="w-40 h-16 mx-auto text-sky-500"><line x1="16" y1="62" x2="164" y2="62" stroke="currentColor" stroke-width="2" opacity="0.28"/><circle cx="42" cy="50" r="5.5" fill="currentColor"/><line x1="48" y1="53" x2="96" y2="54" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><polyline points="96,54 120,58 134,54" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" opacity="0.45"/><polyline points="96,54 118,36 134,54" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M116 46 Q124 38 118 28" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" opacity="0.8"/></svg>`,

  // Lying on back lifting one straight leg while other knee is bent
  straightLeg: `<svg viewBox="0 0 180 74" class="w-40 h-16 mx-auto text-sky-500"><line x1="16" y1="62" x2="164" y2="62" stroke="currentColor" stroke-width="2" opacity="0.28"/><circle cx="40" cy="54" r="5.5" fill="currentColor"/><line x1="46" y1="57" x2="96" y2="57" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><polyline points="96,57 114,40 128,61" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" opacity="0.45"/><line x1="96" y1="57" x2="138" y2="28" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/><path d="M142 46 L142 30 M138 34 L142 29 L146 34" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" opacity="0.75"/></svg>`,

  // Lying ankle pumps (pointing & flexing foot)
  anklePump: `<svg viewBox="0 0 180 74" class="w-40 h-16 mx-auto text-sky-500"><line x1="16" y1="60" x2="164" y2="60" stroke="currentColor" stroke-width="2" opacity="0.28"/><line x1="44" y1="48" x2="112" y2="48" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><line x1="112" y1="48" x2="118" y2="28" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/><line x1="112" y1="48" x2="134" y2="44" stroke="currentColor" stroke-width="3" stroke-linecap="round" opacity="0.45"/><path d="M126 24 Q138 30 138 40" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`,

  // Lying on back pedaling air bicycle
  airBike: `<svg viewBox="0 0 180 74" class="w-40 h-16 mx-auto text-rose-500"><line x1="16" y1="62" x2="164" y2="62" stroke="currentColor" stroke-width="2" opacity="0.28"/><circle cx="40" cy="54" r="5.5" fill="currentColor"/><line x1="46" y1="57" x2="96" y2="57" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><polyline points="96,57 110,36 130,34" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/><polyline points="96,57 116,48 136,48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" opacity="0.5"/><circle cx="128" cy="36" r="11" fill="none" stroke="currentColor" stroke-width="1.8" stroke-dasharray="4 3" opacity="0.75"/></svg>`,

  // Lying on back (dead-bug style) kicking legs & punching up to ceiling
  kicksPunch: `<svg viewBox="0 0 180 74" class="w-40 h-16 mx-auto text-rose-500"><line x1="16" y1="62" x2="164" y2="62" stroke="currentColor" stroke-width="2" opacity="0.28"/><circle cx="42" cy="54" r="5.5" fill="currentColor"/><line x1="48" y1="57" x2="98" y2="57" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><line x1="66" y1="55" x2="66" y2="24" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><line x1="76" y1="55" x2="76" y2="34" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" opacity="0.55"/><line x1="98" y1="57" x2="136" y2="30" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/><line x1="98" y1="57" x2="138" y2="44" stroke="currentColor" stroke-width="3" stroke-linecap="round" opacity="0.55"/><path d="M66 18 L66 10 M62 14 L66 9 L70 14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`,

  // Lying opposite arm & leg reach (tabletop dead bug)
  deadbug: `<svg viewBox="0 0 180 74" class="w-40 h-16 mx-auto text-teal-500"><line x1="16" y1="62" x2="164" y2="62" stroke="currentColor" stroke-width="2" opacity="0.28"/><circle cx="58" cy="54" r="5.5" fill="currentColor"/><line x1="64" y1="57" x2="108" y2="57" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><line x1="76" y1="56" x2="76" y2="28" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" opacity="0.45"/><line x1="72" y1="56" x2="40" y2="40" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><polyline points="108,57 108,36 126,36" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" opacity="0.45"/><line x1="108" y1="57" x2="146" y2="44" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/></svg>`,

  // Hands & knees opposite arm-leg reach (bird-dog)
  birdDog: `<svg viewBox="0 0 180 74" class="w-40 h-16 mx-auto text-teal-500"><line x1="16" y1="62" x2="164" y2="62" stroke="currentColor" stroke-width="2" opacity="0.28"/><circle cx="116" cy="30" r="5.5" fill="currentColor"/><line x1="68" y1="36" x2="110" y2="34" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><line x1="106" y1="36" x2="106" y2="61" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><line x1="72" y1="38" x2="72" y2="61" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><line x1="110" y1="34" x2="146" y2="32" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><line x1="68" y1="36" x2="32" y2="34" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/></svg>`,

  // Lying raised-leg core hold
  legLift: `<svg viewBox="0 0 180 74" class="w-40 h-16 mx-auto text-teal-500"><line x1="16" y1="62" x2="164" y2="62" stroke="currentColor" stroke-width="2" opacity="0.28"/><circle cx="40" cy="54" r="5.5" fill="currentColor"/><line x1="46" y1="57" x2="98" y2="57" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><line x1="98" y1="57" x2="144" y2="42" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/><path d="M148 56 L148 44" fill="none" stroke="currentColor" stroke-width="1.8" stroke-dasharray="2 2" opacity="0.7"/></svg>`,

  // Seated core twists (sitting upright with knees bent, twisting torso left <-> right!)
  seatedTwist: `<svg viewBox="0 0 180 74" class="w-40 h-16 mx-auto text-teal-500"><line x1="18" y1="62" x2="162" y2="62" stroke="currentColor" stroke-width="2" opacity="0.28"/><circle cx="72" cy="22" r="5.5" fill="currentColor"/><line x1="76" y1="28" x2="88" y2="56" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><polyline points="88,56 112,40 128,61" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><line x1="80" y1="36" x2="104" y2="34" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M64 14 Q90 6 116 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M68 10 L63 14 L69 17 M112 10 L117 14 L111 17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`,

  // Standing knee-lift / side-crunch core
  standingCore: `<svg viewBox="0 0 180 74" class="w-40 h-16 mx-auto text-teal-500"><line x1="20" y1="64" x2="160" y2="64" stroke="currentColor" stroke-width="2" opacity="0.28"/><circle cx="88" cy="14" r="5.5" fill="currentColor"/><line x1="88" y1="20" x2="88" y2="42" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><line x1="88" y1="42" x2="84" y2="63" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/><polyline points="88,42 106,40 104,54" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><line x1="90" y1="26" x2="105" y2="39" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/></svg>`,

  // Sitting on edge of bed marching knees & swinging arms
  sitMarch: `<svg viewBox="0 0 180 74" class="w-40 h-16 mx-auto text-violet-500"><line x1="18" y1="64" x2="162" y2="64" stroke="currentColor" stroke-width="2" opacity="0.28"/><rect x="34" y="44" width="54" height="18" rx="4" fill="currentColor" opacity="0.22"/><circle cx="76" cy="16" r="5.5" fill="currentColor"/><line x1="76" y1="22" x2="76" y2="44" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><polyline points="76,44 102,44 102,63" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" opacity="0.45"/><polyline points="76,44 102,36 108,52" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/><polyline points="78,28 92,34 100,26" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/></svg>`,

  // Doorway chest stretch
  doorway: `<svg viewBox="0 0 180 74" class="w-40 h-16 mx-auto text-sky-500"><polyline points="56,64 56,12 124,12 124,64" fill="none" stroke="currentColor" stroke-width="3" opacity="0.35"/><circle cx="90" cy="22" r="5.5" fill="currentColor"/><line x1="90" y1="28" x2="90" y2="50" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><line x1="90" y1="50" x2="84" y2="63" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/><line x1="90" y1="50" x2="96" y2="63" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/><polyline points="86,34 62,34 57,22" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/><polyline points="94,34 118,34 123,22" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/></svg>`,

  // Lying knee hugs & calm breathing
  kneeHug: `<svg viewBox="0 0 180 74" class="w-40 h-16 mx-auto text-sky-500"><line x1="16" y1="62" x2="164" y2="62" stroke="currentColor" stroke-width="2" opacity="0.28"/><circle cx="48" cy="54" r="5.5" fill="currentColor"/><line x1="54" y1="57" x2="102" y2="57" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><polyline points="102,57 94,38 112,44" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><line x1="68" y1="54" x2="92" y2="40" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/><path d="M54 34 Q68 24 82 34" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" opacity="0.65"/></svg>`,

  // Forearm plank
  plank: `<svg viewBox="0 0 180 74" class="w-40 h-16 mx-auto text-sage-500"><line x1="14" y1="62" x2="166" y2="62" stroke="currentColor" stroke-width="2" opacity="0.28"/><circle cx="136" cy="36" r="6" fill="currentColor"/><line x1="128" y1="40" x2="42" y2="56" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><polyline points="128,40 128,59 148,59" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>`,

  // Bonus / Equipment classics
  taps: `<svg viewBox="0 0 180 74" class="w-40 h-16 mx-auto text-amber-500"><rect x="24" y="50" width="132" height="10" rx="4" fill="currentColor" opacity="0.2"/><path d="M55 36 Q75 20 95 36 L125 36" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/><circle cx="125" cy="40" r="4" fill="currentColor"/><path d="M117 26 L125 33 L133 26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
  glide: `<svg viewBox="0 0 180 74" class="w-40 h-16 mx-auto text-sky-500"><rect x="24" y="50" width="132" height="10" rx="5" fill="currentColor" opacity="0.2"/><path d="M68 40 L112 40" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><path d="M54 40 L44 40 M48 35 L43 40 L48 45 M126 40 L136 40 M132 35 L137 40 L132 45" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`,
  towel: `<svg viewBox="0 0 180 74" class="w-40 h-16 mx-auto text-sage-500"><rect x="44" y="30" width="92" height="14" rx="7" fill="currentColor" opacity="0.28"/><path d="M66 24 A14 14 0 0 0 66 50 M114 24 A14 14 0 0 1 114 50" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>`,
  treadmill: `<svg viewBox="0 0 180 74" class="w-40 h-16 mx-auto text-rose-500"><line x1="25" y1="62" x2="155" y2="48" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><circle cx="92" cy="18" r="6" fill="currentColor"/><line x1="92" y1="25" x2="88" y2="42" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/><polyline points="88,42 76,56 104,53" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>`,
  cycle: `<svg viewBox="0 0 180 74" class="w-40 h-16 mx-auto text-sky-500"><line x1="36" y1="60" x2="144" y2="60" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M62 58 Q90 16 118 58" fill="currentColor" opacity="0.22" stroke="currentColor" stroke-width="2.5"/><circle cx="90" cy="42" r="9" fill="none" stroke="currentColor" stroke-width="2.5"/><line x1="66" y1="42" x2="114" y2="42" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><rect x="54" y="37" width="12" height="10" rx="2" fill="currentColor"/><rect x="114" y="37" width="12" height="10" rx="2" fill="currentColor"/></svg>`,
  boxing: `<svg viewBox="0 0 180 74" class="w-40 h-16 mx-auto text-rose-500"><circle cx="90" cy="37" r="28" fill="currentColor" opacity="0.16" stroke="currentColor" stroke-width="2.5"/><circle cx="90" cy="37" r="7" fill="currentColor" opacity="0.5"/><circle cx="90" cy="16" r="5" fill="currentColor"/><circle cx="109" cy="27" r="5" fill="currentColor" opacity="0.75"/><circle cx="109" cy="47" r="5" fill="currentColor" opacity="0.75"/><circle cx="90" cy="58" r="5" fill="currentColor" opacity="0.75"/><circle cx="71" cy="47" r="5" fill="currentColor" opacity="0.75"/><circle cx="71" cy="27" r="5" fill="currentColor"/></svg>`,
  core: `<svg viewBox="0 0 180 74" class="w-40 h-16 mx-auto text-teal-500"><line x1="15" y1="60" x2="165" y2="60" stroke="currentColor" stroke-width="2" opacity="0.3"/><circle cx="44" cy="50" r="6" fill="currentColor"/><path d="M52 54 Q90 58 120 50 L152 36" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>`
};
