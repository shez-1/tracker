// State management, v3 -> v4 migration, privacy lock, HTML escaping, duration estimator, and weekly balance analyzer
window.App = window.App || {};

// Session-only unlock flag (never persisted to localStorage — auto-locks on reload)
App.privateUnlocked = false;

App.getTodayDayName = function () {
  const map = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return map[new Date().getDay()] || 'Mon';
};

App.escapeHtml = function (str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
};

App.DEFAULT_STATE = {
  version: 4,
  mode: 'full',            // 'full' | 'bed'
  level: 1,                // 1 | 2 | 3
  strengthStyle: 'reps',   // 'reps' | 'timed'
  activeDay: App.getTodayDayName(),
  readiness: 'fresh',      // 'fresh' | 'tired' | 'tight'
  theme: 'dark',
  weeklyPreset: 'balanced',
  dayOverrides: {},        // { [day]: focusId }
  dayFinishers: {},        // { [day]: finisherId }
  dayVariantSwaps: {},     // { "Tue:cardio-1": 1 }
  equipment: {
    treadmill: true,
    boxing: true,
    cycle: true,
    stepBands: true,
    kettlebell: true,
    mat: true
  },
  kettlebellKg: App.DEFAULT_KB_KG || 6,
  treadmill: { ...App.DEFAULT_TREADMILL },
  completedSets: {},       // { "Mon:upper-1": [true, false, false] }
  dailyNotes: {},
  weeklyNote: '',
  noteScope: 'daily',
  streak: 0,
  history: [],
  tapHistory: [],
  holdPrs: [],
  cardioLogs: [],
  passcodeHash: App.DEFAULT_PASSCODE_HASH,
  volume: 70,
  muted: false,
  restBreathEnabled: true,
  updatedAt: 0,
  syncWorkerUrl: '',
  syncCode: '',
  syncToken: ''
};

App.cloneDefaultState = function () {
  return {
    ...App.DEFAULT_STATE,
    activeDay: App.getTodayDayName(),
    dayOverrides: {},
    dayFinishers: {},
    dayVariantSwaps: {},
    equipment: { ...App.DEFAULT_STATE.equipment },
    treadmill: { ...App.DEFAULT_TREADMILL },
    completedSets: {},
    dailyNotes: {},
    history: [],
    tapHistory: [],
    holdPrs: [],
    cardioLogs: []
  };
};

App.sanitizeImportedState = function (raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error('Backup must be a JSON object');
  }
  const clean = App.cloneDefaultState();
  if (raw.mode === 'full' || raw.mode === 'bed') clean.mode = raw.mode;
  if ([1, 2, 3].includes(Number(raw.level))) clean.level = Number(raw.level);
  if (raw.strengthStyle === 'reps' || raw.strengthStyle === 'timed') clean.strengthStyle = raw.strengthStyle;
  if (App.DAYS.includes(raw.activeDay)) clean.activeDay = raw.activeDay;
  if (['fresh', 'tired', 'tight'].includes(raw.readiness)) clean.readiness = raw.readiness;
  if (raw.theme === 'dark' || raw.theme === 'light') clean.theme = raw.theme;
  if (raw.weeklyPreset && App.WEEKLY_PRESETS[raw.weeklyPreset]) clean.weeklyPreset = raw.weeklyPreset;

  if (raw.dayOverrides && typeof raw.dayOverrides === 'object' && !Array.isArray(raw.dayOverrides)) {
    App.DAYS.forEach(d => {
      const f = raw.dayOverrides[d] === 'forearm' ? 'dexterity' : raw.dayOverrides[d];
      if (f && App.FOCUSES[f]) clean.dayOverrides[d] = f;
    });
  }
  if (raw.dayFinishers && typeof raw.dayFinishers === 'object' && !Array.isArray(raw.dayFinishers)) {
    App.DAYS.forEach(d => {
      const fin = raw.dayFinishers[d] === 'forearm' ? 'dexterity' : raw.dayFinishers[d];
      if (fin && App.FINISHERS[fin]) clean.dayFinishers[d] = fin;
    });
  }
  if (raw.dayVariantSwaps && typeof raw.dayVariantSwaps === 'object' && !Array.isArray(raw.dayVariantSwaps)) {
    Object.entries(raw.dayVariantSwaps).forEach(([k, v]) => {
      if (Number.isInteger(Number(v)) && Number(v) >= 0) clean.dayVariantSwaps[k] = Number(v);
    });
  }
  if (raw.equipment && typeof raw.equipment === 'object' && !Array.isArray(raw.equipment)) {
    Object.keys(clean.equipment).forEach(k => {
      if (typeof raw.equipment[k] === 'boolean') clean.equipment[k] = raw.equipment[k];
    });
  }
  if (Number.isFinite(Number(raw.kettlebellKg))) {
    clean.kettlebellKg = Math.max(1, Math.min(48, Math.round(Number(raw.kettlebellKg) * 2) / 2));
  }
  if (raw.treadmill && typeof raw.treadmill === 'object') {
    if (raw.treadmill.unit === 'km/h' || raw.treadmill.unit === 'mph') clean.treadmill.unit = raw.treadmill.unit;
    const clampNum = (val, min, max, fallback) => {
      const n = Number(val);
      return Number.isFinite(n) ? Math.max(min, Math.min(max, Math.round(n * 10) / 10)) : fallback;
    };
    clean.treadmill.walkSpeed = clampNum(raw.treadmill.walkSpeed, 1, 12, clean.treadmill.walkSpeed);
    clean.treadmill.inclineWalkSpeed = clampNum(raw.treadmill.inclineWalkSpeed, 1, 12, clean.treadmill.inclineWalkSpeed);
    clean.treadmill.inclineLevel = clampNum(raw.treadmill.inclineLevel, 0, 12, clean.treadmill.inclineLevel);
    clean.treadmill.jogSpeed = clampNum(raw.treadmill.jogSpeed, 1, 12, clean.treadmill.jogSpeed);
  }

  if (raw.completedSets && typeof raw.completedSets === 'object' && !Array.isArray(raw.completedSets)) {
    Object.entries(raw.completedSets).forEach(([k, arr]) => {
      if (Array.isArray(arr)) clean.completedSets[k] = arr.map(Boolean);
    });
  }
  if (raw.dailyNotes && typeof raw.dailyNotes === 'object' && !Array.isArray(raw.dailyNotes)) {
    clean.dailyNotes = { ...raw.dailyNotes };
  }
  if (typeof raw.weeklyNote === 'string') clean.weeklyNote = raw.weeklyNote;
  if (raw.noteScope === 'daily' || raw.noteScope === 'weekly') clean.noteScope = raw.noteScope;
  if (Number.isFinite(Number(raw.streak))) clean.streak = Math.max(0, Math.floor(Number(raw.streak)));
  if (Array.isArray(raw.history)) clean.history = raw.history.slice(0, 50);
  if (Array.isArray(raw.tapHistory)) clean.tapHistory = raw.tapHistory.slice(0, 20);
  if (Array.isArray(raw.holdPrs)) clean.holdPrs = raw.holdPrs.slice(0, 20);

  if (Array.isArray(raw.cardioLogs)) {
    clean.cardioLogs = raw.cardioLogs.slice(0, 25);
  } else if (Array.isArray(raw.fitbitLogs)) {
    clean.cardioLogs = raw.fitbitLogs.slice(0, 25).map(f => ({
      date: f.date || '',
      type: 'treadmill',
      min: f.min || 20,
      avgHr: f.avgHr || '—',
      peakHr: f.peakHr || '—',
      azm: f.azm || '—'
    }));
  }

  if (typeof raw.passcodeHash === 'string' && raw.passcodeHash.length > 0) {
    clean.passcodeHash = raw.passcodeHash;
  }
  if (Number.isFinite(Number(raw.volume))) clean.volume = Math.max(0, Math.min(100, Number(raw.volume)));
  if (typeof raw.muted === 'boolean') clean.muted = raw.muted;
  if (typeof raw.restBreathEnabled === 'boolean') clean.restBreathEnabled = raw.restBreathEnabled;
  if (Number.isFinite(Number(raw.updatedAt))) clean.updatedAt = Number(raw.updatedAt);
  if (typeof raw.syncWorkerUrl === 'string') clean.syncWorkerUrl = raw.syncWorkerUrl;
  if (typeof raw.syncCode === 'string') clean.syncCode = raw.syncCode;
  if (typeof raw.syncToken === 'string') clean.syncToken = raw.syncToken;
  return clean;
};

App.loadInitialState = function () {
  try {
    const savedV4 = JSON.parse(localStorage.getItem(App.STORAGE_KEY) || 'null');
    if (savedV4) return App.sanitizeImportedState(savedV4);

    const savedV3 = JSON.parse(localStorage.getItem(App.LEGACY_STORAGE_KEY) || 'null');
    if (savedV3) {
      const migrated = App.sanitizeImportedState(savedV3);
      migrated.completedSets = {};
      migrated.activeDay = App.getTodayDayName();
      localStorage.setItem(App.STORAGE_KEY, JSON.stringify(migrated));
      return migrated;
    }
  } catch (e) {}
  return App.cloneDefaultState();
};

App.state = App.loadInitialState();

App.saveState = function () {
  App.state.updatedAt = Date.now();
  try { localStorage.setItem(App.STORAGE_KEY, JSON.stringify(App.state)); } catch (e) {}
  if (App.state.syncWorkerUrl && App.state.syncCode && App.pushCloudSyncDebounced) {
    App.pushCloudSyncDebounced();
  }
};

// Privacy / passcode helpers
App.isPrivateVisible = function () {
  return !!App.privateUnlocked;
};

App.getVisibleFocusIds = function () {
  return App.FOCUS_ORDER.filter(id => !App.FOCUSES[id].privateModule || App.isPrivateVisible());
};

App.getVisiblePresets = function () {
  return Object.values(App.WEEKLY_PRESETS).filter(p => !p.privateModule || App.isPrivateVisible());
};

App.getVisibleFinishers = function () {
  return Object.values(App.FINISHERS).filter(f => !f.privateModule || App.isPrivateVisible());
};

App.getVisiblePillars = function () {
  return App.BALANCE_PILLARS.filter(p => !p.privateModule || App.isPrivateVisible());
};

App.unlockPrivateModule = function (codeInput) {
  const candidateHash = App.hashPasscode((codeInput || '').trim());
  const expectedHash = App.state.passcodeHash || App.DEFAULT_PASSCODE_HASH;
  if (candidateHash !== expectedHash) return false;
  App.privateUnlocked = true;
  return true;
};

App.lockPrivateModule = function () {
  App.privateUnlocked = false;
};

App.updatePasscode = function (newCode) {
  const trimmed = (newCode || '').trim();
  if (trimmed.length < 3) return false;
  App.state.passcodeHash = App.hashPasscode(trimmed);
  App.saveState();
  return true;
};

// Day plan & exercise helpers (automatically masks private module while locked)
App.getEffectivePreset = function () {
  const rawPreset = App.WEEKLY_PRESETS[App.state.weeklyPreset] || App.WEEKLY_PRESETS.balanced;
  if (rawPreset.privateModule && !App.isPrivateVisible()) {
    return App.WEEKLY_PRESETS.balanced;
  }
  return rawPreset;
};

App.getDayConfig = function (day) {
  const preset = App.getEffectivePreset();
  const basePresetDay = preset.days[day] || { focus: 'recovery', finisher: 'none' };
  const unlockedDay = (App.isPrivateVisible() && preset.unlockedDays && preset.unlockedDays[day]) || null;
  const presetFocusId = unlockedDay ? unlockedDay.focus : basePresetDay.focus;
  const presetFinisherId = unlockedDay ? (unlockedDay.finisher || 'none') : (basePresetDay.finisher || 'none');

  let focusId = App.state.dayOverrides[day] && App.FOCUSES[App.state.dayOverrides[day]]
    ? App.state.dayOverrides[day]
    : presetFocusId;
  let finisherId = App.state.dayFinishers[day] && App.FINISHERS[App.state.dayFinishers[day]]
    ? App.state.dayFinishers[day]
    : presetFinisherId;

  if (!App.isPrivateVisible()) {
    if (App.FOCUSES[focusId] && App.FOCUSES[focusId].privateModule) focusId = presetFocusId;
    if (App.FINISHERS[finisherId] && App.FINISHERS[finisherId].privateModule) finisherId = presetFinisherId;
  }

  return {
    day,
    focusId,
    focus: App.FOCUSES[focusId] || App.FOCUSES.recovery,
    finisherId,
    finisher: App.FINISHERS[finisherId] || App.FINISHERS.none,
    presetFocusId,
    presetFinisherId,
    isFocusOverridden: focusId !== presetFocusId,
    isFinisherOverridden: finisherId !== presetFinisherId
  };
};

App.getDayExercises = function (day) {
  const cfg = App.getDayConfig(day);
  const base = (App.FOCUS_EXERCISES[cfg.focusId] || []).slice();
  if (cfg.finisherId && cfg.finisherId !== 'none' && App.FINISHER_EXERCISES[cfg.finisherId]) {
    base.push(App.FINISHER_EXERCISES[cfg.finisherId]);
  }
  return base;
};

App.getSetKey = function (day, exId) {
  return `${day}:${exId}`;
};

// Non-destructive set array reader (preserves completed checkmarks when Level/Readiness resizes target sets)
App.getSetArray = function (day, exId, totalSets) {
  const existing = App.state.completedSets[App.getSetKey(day, exId)];
  return Array.from({ length: totalSets }, (_, i) => !!(Array.isArray(existing) && existing[i]));
};

App.getRestDuration = function () {
  return App.state.level === 3 ? 20 : 30;
};

App.getTargetSets = function (ex, day = null) {
  const v = App.resolveVariant(ex, day);
  const base = (v.sets && v.sets[App.state.level - 1]) || 3;
  return App.state.readiness === 'tired' ? Math.max(1, base - 1) : base;
};

App.getTargetSec = function (ex, day = null) {
  const v = App.resolveVariant(ex, day);
  const base = (v.sec && v.sec[App.state.level - 1]) || 30;
  if (App.state.readiness === 'tight' && (ex.bothHands || v.tool === 'pacer' || v.tool === 'tapLab')) {
    return Math.max(15, Math.round(base * 0.75));
  }
  return base;
};

App.getTargetReps = function (ex, day = null) {
  const v = App.resolveVariant(ex, day);
  if (!v.reps) return '';
  return v.reps[App.state.level - 1] || v.reps[0] || '';
};

App.isRepModeFor = function (ex, day = null) {
  const v = App.resolveVariant(ex, day);
  return App.state.strengthStyle === 'reps' && Array.isArray(v.reps) && v.reps.length > 0;
};

App.getHandLeadLabel = function (ex, setIdx) {
  if (!ex || !ex.unilateral) return '';
  return setIdx % 2 === 0 ? 'L Hand Lead' : 'R Hand Lead';
};

App.formatTime = function (sec) {
  const s = Math.max(0, Math.ceil(sec));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};

App.formatShortDur = function (sec) {
  if (sec >= 60) {
    const m = Math.floor(sec / 60);
    const rem = sec % 60;
    return rem ? `${m}m ${rem}s` : `${m}m`;
  }
  return `${sec}s`;
};

App.estimateDayMinutes = function (day) {
  const exercises = App.getDayExercises(day);
  const restSec = App.getRestDuration();
  let totalSec = 0;
  let totalSets = 0;

  exercises.forEach(ex => {
    const v = App.resolveVariant(ex, day);
    const sets = App.getTargetSets(ex, day);
    const perSetSec = App.isRepModeFor(ex, day) ? (v.estRepSec || 40) : App.getTargetSec(ex, day);
    totalSec += sets * perSetSec;
    totalSets += sets;
  });

  if (totalSets > 1) totalSec += (totalSets - 1) * restSec;
  if (exercises.length > 1) totalSec += exercises.length * 20;
  return Math.max(5, Math.round(totalSec / 60));
};

App.getDayCompletion = function (day) {
  const exercises = App.getDayExercises(day);
  let completedEx = 0;
  let anySetDone = false;

  exercises.forEach(ex => {
    const target = App.getTargetSets(ex, day);
    const arr = App.getSetArray(day, ex.id, target);
    if (arr.some(Boolean)) anySetDone = true;
    if (arr.length >= target && arr.every(Boolean)) completedEx++;
  });

  return {
    totalEx: exercises.length,
    completedEx,
    anySetDone,
    allDone: exercises.length > 0 && completedEx === exercises.length
  };
};

App.getWeeklyBalance = function () {
  const pillars = App.getVisiblePillars();
  const scheduled = {};
  const completed = {};
  pillars.forEach(p => { scheduled[p.id] = 0; completed[p.id] = 0; });

  const dayConfigs = App.DAYS.map(d => App.getDayConfig(d));
  const warnings = [];

  dayConfigs.forEach((cfg, idx) => {
    const comp = App.getDayCompletion(cfg.day);
    const dayPillars = new Set([...(cfg.focus.pillars || []), ...(cfg.finisher.pillars || [])]);
    dayPillars.forEach(p => {
      if (scheduled[p] !== undefined) {
        scheduled[p]++;
        if (comp.anySetDone) completed[p]++;
      }
    });

    if (idx > 0) {
      const prev = dayConfigs[idx - 1];
      const overlap = (cfg.focus.heavyMuscles || []).filter(m => (prev.focus.heavyMuscles || []).includes(m));
      if (overlap.length > 0 && cfg.focusId !== 'fullbody' && prev.focusId !== 'fullbody') {
        const names = { upper: 'Upper Body', legs: 'Legs', dexterity: 'Grip & Dexterity', core: 'Core' };
        const mName = names[overlap[0]] || overlap[0];
        warnings.push(`${prev.day} & ${cfg.day} both train ${mName} back-to-back — consider spacing with Cardio or Recovery.`);
      }
    }
  });

  const missing = pillars.filter(p => scheduled[p.id] === 0).map(p => p.label);
  const overrideCount = dayConfigs.filter(c => c.isFocusOverridden || c.isFinisherOverridden).length;

  return { pillars, scheduled, completed, warnings, missing, overrideCount };
};

// Personal Bests summary stats across Cardio, Music Boxing, Treadmill & Hold PRs
App.getPersonalBests = function () {
  const logs = App.state.cardioLogs || [];
  let totalCardioMin = 0;
  let bestBoxingHits = 0;
  let topTreadmill = null;

  logs.forEach(l => {
    totalCardioMin += Number(l.min) || 0;
    if (l.type === 'boxing') {
      const hits = parseInt(l.hits, 10);
      if (Number.isFinite(hits) && hits > bestBoxingHits) bestBoxingHits = hits;
    }
    if (l.type === 'treadmill') {
      const spd = Number(l.speed) || 0;
      const inc = Number(l.incline) || 0;
      if (!topTreadmill || spd > topTreadmill.speed || (spd === topTreadmill.speed && inc > topTreadmill.incline)) {
        if (spd > 0 || inc > 0) topTreadmill = { speed: spd, incline: inc };
      }
    }
  });

  let longestHold = 0;
  (App.state.holdPrs || []).forEach(h => {
    const sec = Number(h.sec) || 0;
    if (sec > longestHold) longestHold = sec;
  });

  return { totalCardioMin, bestBoxingHits, topTreadmill, longestHold };
};
