// State management, defaults, weekly rollover, privacy isolation, and workout helpers
window.App = window.App || {};

App.getTodayDayName = function () {
  const map = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return map[new Date().getDay()] || 'Mon';
};

App.getIsoDate = function (d = new Date()) {
  const yr = d.getFullYear();
  const mo = String(d.getMonth() + 1).padStart(2, '0');
  const da = String(d.getDate()).padStart(2, '0');
  return `${yr}-${mo}-${da}`;
};

// Returns ISO YYYY-MM-DD for Monday of the given date's week
App.getCurrentWeekStartIso = function (d = new Date()) {
  const copy = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const day = copy.getDay(); // 0=Sun, 1=Mon
  const diff = day === 0 ? -6 : 1 - day;
  copy.setDate(copy.getDate() + diff);
  return App.getIsoDate(copy);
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
  version: 5,
  mode: 'full',            // 'full' | 'bed'
  level: 1,                // 1 | 2 | 3
  strengthStyle: 'reps',   // 'reps' | 'timed'
  expressMode: false,      // 10-Min Quick Win mode
  includeWarmup: false,    // Prepend 2-min warmup in Guided Player
  voiceEnabled: true,      // Web Speech API spoken timing cues
  setupExpanded: false,    // Collapsible Setup & Balance bar
  activeDay: App.getTodayDayName(),
  weekStartDate: App.getCurrentWeekStartIso(),
  readiness: 'fresh',      // 'fresh' | 'tired' | 'tight'
  theme: 'dark',
  weeklyPreset: 'balanced',
  dayOverrides: {},        // { [day]: focusId }
  dayFinishers: {},        // { [day]: finisherId }
  dayVariantSwaps: {},     // { "Tue:cardio-1": 1 }
  exerciseOverrides: {},   // { [exId]: { sets, sec, reps, note } }
  hiddenExercises: [],     // ['upper-4', ...]
  customExercises: {},     // { [focusId]: [ { id, name, sets, reps, sec, gearTag, cue } ] }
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
  activityDates: {},       // { "2026-12-22": 4 } (public activity count for heatmap)
  privateActivityDates: {}, // { "2026-12-22": 2 } (private bonus activity count — merged only when unlocked)
  bonusSwaps: {},          // { Mon: 1 } (index offset for Optional Bonus rotation)
  sessionLogs: [],         // [ { date, day, focus, rpe: 'easy'|'right'|'tough', min } ]
  lastPerformance: {},     // { [exId]: "Mode 3 • 245 hits" }
  dismissedLevelNudge: 0,  // level number dismissed
  enableOptionalBonus: false, // Settings gate: when false, zero trace of Optional Bonuses on main screen
  passcodeHash: App.DEFAULT_PASSCODE_HASH,
  volume: 70,
  muted: false,
  restBreathEnabled: true,
  updatedAt: 0,
  lastActiveDate: App.getIsoDate(),
  lastBackupAt: 0,
  backupReminderDismissedAt: 0,
  gistToken: '',
  gistId: '',
  lastBoxingMode: '',
  setHistory: [],          // [ { date, day, time, focus, exId, name, gear, location, energy, level, sec, reps, source, isPrivate } ]
  noteHistory: {},         // { "2026-12-22": "..." }
  waterCupMl: 200,
  waterGoalMl: 1000,
  waterGoalMigratedV411: true,
  waterLogs: {},           // { "2026-12-22": 1200 }
  waterGoalsByDate: {},    // { "2026-12-22": 1000 } (daily target snapshot)
  waterLogTimesByDate: {}, // { "2026-12-22": ["13:05", "15:12"] } (last-click history per day for undo)
  dayStatusByDate: {},     // { "2026-12-31": "sick" | "rest" } (visual Sick/Rest markers on 28-day grid & History)
  dayTargetsByDate: {},    // { "2026-12-22": 3 } (exercise count snapshot for 28-day grid)
  reminders: {
    scheduleMode: 'work',  // 'work' (Mon-Fri 10:00, Sat-Sun 13:00) | 'holiday' (all days 13:00)
    workStartTime: '10:00',
    holidayStartTime: '13:00',
    endTime: '21:00',
    workoutEnabled: false,
    defaultTime1: '13:00',
    defaultTime2: '21:00',
    perDayTimes: {},       // { Sat: '14:00', Sun: 'off' }
    workoutSnoozedDate: '', // YYYY-MM-DD when user tapped "Tomorrow" snooze
    waterEnabled: false,
    waterIntervalMin: 120
  }
};

App.cloneDefaultState = function () {
  return {
    ...App.DEFAULT_STATE,
    activeDay: App.getTodayDayName(),
    weekStartDate: App.getCurrentWeekStartIso(),
    lastActiveDate: App.getIsoDate(),
    dayOverrides: {},
    dayFinishers: {},
    dayVariantSwaps: {},
    exerciseOverrides: {},
    hiddenExercises: [],
    customExercises: {},
    equipment: { ...App.DEFAULT_STATE.equipment },
    treadmill: { ...App.DEFAULT_TREADMILL },
    completedSets: {},
    dailyNotes: {},
    history: [],
    tapHistory: [],
    holdPrs: [],
    cardioLogs: [],
    activityDates: {},
    privateActivityDates: {},
    bonusSwaps: {},
    sessionLogs: [],
    lastPerformance: {},
    setHistory: [],
    noteHistory: {},
    waterLogs: {},
    waterGoalsByDate: {},
    waterLogTimesByDate: {},
    dayStatusByDate: {},
    dayTargetsByDate: {},
    reminders: {
      ...App.DEFAULT_STATE.reminders,
      perDayTimes: {}
    }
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
  if (typeof raw.expressMode === 'boolean') clean.expressMode = raw.expressMode;
  if (typeof raw.includeWarmup === 'boolean') clean.includeWarmup = raw.includeWarmup;
  if (typeof raw.voiceEnabled === 'boolean') clean.voiceEnabled = raw.voiceEnabled;
  if (typeof raw.setupExpanded === 'boolean') clean.setupExpanded = raw.setupExpanded;
  if (App.DAYS.includes(raw.activeDay)) clean.activeDay = raw.activeDay;
  if (typeof raw.weekStartDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.weekStartDate)) {
    clean.weekStartDate = raw.weekStartDate;
  }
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
      if (typeof v === 'string' && /^bed:[a-zA-Z0-9_-]{1,48}$/.test(v)) {
        clean.dayVariantSwaps[k] = v;
      } else if (Number.isInteger(Number(v)) && Number(v) >= 0) {
        clean.dayVariantSwaps[k] = Number(v);
      }
    });
  }
  if (raw.exerciseOverrides && typeof raw.exerciseOverrides === 'object' && !Array.isArray(raw.exerciseOverrides)) {
    Object.entries(raw.exerciseOverrides).forEach(([id, ov]) => {
      if (ov && typeof ov === 'object') {
        clean.exerciseOverrides[id] = {
          sets: Number.isFinite(Number(ov.sets)) && Number(ov.sets) > 0 ? Math.min(10, Math.floor(Number(ov.sets))) : null,
          sec: Number.isFinite(Number(ov.sec)) && Number(ov.sec) >= 10 ? Math.min(3600, Math.floor(Number(ov.sec))) : null,
          reps: typeof ov.reps === 'string' ? ov.reps.slice(0, 40) : '',
          note: typeof ov.note === 'string' ? ov.note.slice(0, 80) : ''
        };
      }
    });
  }
  if (Array.isArray(raw.hiddenExercises)) {
    clean.hiddenExercises = raw.hiddenExercises.filter(x => typeof x === 'string').slice(0, 50);
  }
  if (raw.customExercises && typeof raw.customExercises === 'object' && !Array.isArray(raw.customExercises)) {
    Object.entries(raw.customExercises).forEach(([fid, list]) => {
      if (App.FOCUSES[fid] && Array.isArray(list)) {
        clean.customExercises[fid] = list.slice(0, 10)
          .filter(c => c && typeof c === 'object' && typeof c.name === 'string' && c.name.trim())
          .map((c, idx) => {
            const rawId = typeof c.id === 'string' ? c.id.trim() : '';
            const safeId = /^[a-zA-Z0-9_-]{1,48}$/.test(rawId) ? rawId : `custom-${fid}-${idx}`;
            return {
              id: safeId,
              name: c.name.trim().slice(0, 80),
              gearTag: typeof c.gearTag === 'string' && c.gearTag.trim() ? c.gearTag.trim().slice(0, 30) : 'Custom',
              sets: Number.isFinite(Number(c.sets)) ? Math.max(1, Math.min(10, Math.floor(Number(c.sets)))) : 3,
              reps: typeof c.reps === 'string' ? c.reps.trim().slice(0, 40) : '',
              sec: Number.isFinite(Number(c.sec)) ? Math.max(10, Math.min(3600, Math.floor(Number(c.sec)))) : 40,
              cue: typeof c.cue === 'string' && c.cue.trim() ? c.cue.trim().slice(0, 200) : 'Move smoothly with steady breathing.'
            };
          });
      }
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
  const validObj = x => x && typeof x === 'object' && !Array.isArray(x);
  if (Array.isArray(raw.history)) clean.history = raw.history.filter(validObj).slice(0, 260);
  if (Array.isArray(raw.tapHistory)) clean.tapHistory = raw.tapHistory.filter(validObj).slice(0, 500);
  if (Array.isArray(raw.holdPrs)) clean.holdPrs = raw.holdPrs.filter(validObj).slice(0, 500);

  if (Array.isArray(raw.cardioLogs)) {
    clean.cardioLogs = raw.cardioLogs.filter(validObj).slice(0, 1000);
  } else if (Array.isArray(raw.fitbitLogs)) {
    clean.cardioLogs = raw.fitbitLogs.filter(validObj).slice(0, 1000).map(f => ({
      date: f.date || '',
      type: 'treadmill',
      min: f.min || 20,
      avgHr: f.avgHr || '—',
      peakHr: f.peakHr || '—',
      azm: f.azm || '—'
    }));
  }

  if (raw.activityDates && typeof raw.activityDates === 'object' && !Array.isArray(raw.activityDates)) {
    Object.entries(raw.activityDates).forEach(([k, v]) => {
      if (/^\d{4}-\d{2}-\d{2}$/.test(k) && Number.isFinite(Number(v))) {
        clean.activityDates[k] = Math.max(0, Math.floor(Number(v)));
      }
    });
  }
  if (raw.privateActivityDates && typeof raw.privateActivityDates === 'object' && !Array.isArray(raw.privateActivityDates)) {
    Object.entries(raw.privateActivityDates).forEach(([k, v]) => {
      if (/^\d{4}-\d{2}-\d{2}$/.test(k) && Number.isFinite(Number(v))) {
        clean.privateActivityDates[k] = Math.max(0, Math.floor(Number(v)));
      }
    });
  }
  if (raw.bonusSwaps && typeof raw.bonusSwaps === 'object' && !Array.isArray(raw.bonusSwaps)) {
    App.DAYS.forEach(d => {
      if (Number.isInteger(raw.bonusSwaps[d]) && raw.bonusSwaps[d] >= 0) clean.bonusSwaps[d] = raw.bonusSwaps[d];
    });
  }
  if (Array.isArray(raw.sessionLogs)) clean.sessionLogs = raw.sessionLogs.filter(validObj).slice(0, 1000);
  if (Array.isArray(raw.setHistory)) clean.setHistory = raw.setHistory.filter(validObj).slice(0, 5000);
  if (raw.noteHistory && typeof raw.noteHistory === 'object' && !Array.isArray(raw.noteHistory)) {
    Object.entries(raw.noteHistory).forEach(([k, v]) => {
      if (/^\d{4}-\d{2}-\d{2}$/.test(k) && typeof v === 'string') clean.noteHistory[k] = v.slice(0, 1000);
    });
  }
  if (typeof raw.lastActiveDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.lastActiveDate)) {
    clean.lastActiveDate = raw.lastActiveDate;
  }
  if (typeof raw.lastBoxingMode === 'string') clean.lastBoxingMode = raw.lastBoxingMode.slice(0, 40);
  if (raw.lastPerformance && typeof raw.lastPerformance === 'object' && !Array.isArray(raw.lastPerformance)) {
    Object.entries(raw.lastPerformance).forEach(([k, v]) => {
      if (typeof v === 'string') clean.lastPerformance[k] = v.slice(0, 80);
    });
  }
  if (Number.isFinite(Number(raw.dismissedLevelNudge))) clean.dismissedLevelNudge = Number(raw.dismissedLevelNudge);

  if (typeof raw.enableOptionalBonus === 'boolean') clean.enableOptionalBonus = raw.enableOptionalBonus;
  if (typeof raw.passcodeHash === 'string' && raw.passcodeHash.length > 0) {
    clean.passcodeHash = raw.passcodeHash;
  }
  if (Number.isFinite(Number(raw.volume))) clean.volume = Math.max(0, Math.min(100, Number(raw.volume)));
  if (typeof raw.muted === 'boolean') clean.muted = raw.muted;
  if (typeof raw.restBreathEnabled === 'boolean') clean.restBreathEnabled = raw.restBreathEnabled;
  if (Number.isFinite(Number(raw.updatedAt))) clean.updatedAt = Number(raw.updatedAt);
  if (Number.isFinite(Number(raw.lastBackupAt))) clean.lastBackupAt = Number(raw.lastBackupAt);
  if (Number.isFinite(Number(raw.backupReminderDismissedAt))) clean.backupReminderDismissedAt = Number(raw.backupReminderDismissedAt);
  if (typeof raw.gistToken === 'string') clean.gistToken = raw.gistToken;
  if (typeof raw.gistId === 'string') clean.gistId = raw.gistId;

  if (Number.isFinite(Number(raw.waterCupMl))) {
    clean.waterCupMl = Math.max(50, Math.min(1000, Math.round(Number(raw.waterCupMl))));
  }
  if (Number.isFinite(Number(raw.waterGoalMl))) {
    clean.waterGoalMl = Math.max(400, Math.min(6000, Math.round(Number(raw.waterGoalMl))));
  }
  clean.waterGoalMigratedV411 = !!raw.waterGoalMigratedV411;
  let didMigrateWaterGoal = false;
  if (!clean.waterGoalMigratedV411) {
    if (clean.waterGoalMl === 2000) {
      clean.waterGoalMl = 1000;
      didMigrateWaterGoal = true;
    }
    clean.waterGoalMigratedV411 = true;
  }
  if (raw.waterLogs && typeof raw.waterLogs === 'object' && !Array.isArray(raw.waterLogs)) {
    Object.entries(raw.waterLogs).forEach(([k, v]) => {
      if (/^\d{4}-\d{2}-\d{2}$/.test(k) && Number.isFinite(Number(v))) {
        clean.waterLogs[k] = Math.max(0, Math.min(10000, Math.round(Number(v))));
      }
    });
  }
  if (raw.waterGoalsByDate && typeof raw.waterGoalsByDate === 'object' && !Array.isArray(raw.waterGoalsByDate)) {
    Object.entries(raw.waterGoalsByDate).forEach(([k, v]) => {
      if (/^\d{4}-\d{2}-\d{2}$/.test(k) && Number.isFinite(Number(v))) {
        clean.waterGoalsByDate[k] = Math.max(400, Math.min(6000, Math.round(Number(v))));
      }
    });
  }
  if (didMigrateWaterGoal) {
    const todayIso = App.getIsoDate();
    if (clean.waterGoalsByDate[todayIso] === 2000) clean.waterGoalsByDate[todayIso] = 1000;
  }
  if (raw.waterLogTimesByDate && typeof raw.waterLogTimesByDate === 'object' && !Array.isArray(raw.waterLogTimesByDate)) {
    const isHHMM = s => typeof s === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(s);
    Object.entries(raw.waterLogTimesByDate).forEach(([k, arr]) => {
      if (/^\d{4}-\d{2}-\d{2}$/.test(k) && Array.isArray(arr)) {
        const valid = arr.filter(isHHMM).slice(-50);
        if (valid.length) clean.waterLogTimesByDate[k] = valid;
      }
    });
  }
  if (raw.dayStatusByDate && typeof raw.dayStatusByDate === 'object' && !Array.isArray(raw.dayStatusByDate)) {
    Object.entries(raw.dayStatusByDate).forEach(([k, v]) => {
      if (/^\d{4}-\d{2}-\d{2}$/.test(k) && (v === 'sick' || v === 'rest')) {
        clean.dayStatusByDate[k] = v;
      }
    });
  }
  if (raw.dayTargetsByDate && typeof raw.dayTargetsByDate === 'object' && !Array.isArray(raw.dayTargetsByDate)) {
    Object.entries(raw.dayTargetsByDate).forEach(([k, v]) => {
      if (/^\d{4}-\d{2}-\d{2}$/.test(k) && Number.isFinite(Number(v))) {
        clean.dayTargetsByDate[k] = Math.max(1, Math.min(12, Math.round(Number(v))));
      }
    });
  }
  if (raw.reminders && typeof raw.reminders === 'object' && !Array.isArray(raw.reminders)) {
    const r = raw.reminders;
    const isHHMM = s => typeof s === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(s);
    if (r.scheduleMode === 'work' || r.scheduleMode === 'holiday') clean.reminders.scheduleMode = r.scheduleMode;
    if (isHHMM(r.workStartTime)) clean.reminders.workStartTime = r.workStartTime;
    else if (isHHMM(r.waterStartTime)) clean.reminders.workStartTime = r.waterStartTime;
    if (isHHMM(r.holidayStartTime)) clean.reminders.holidayStartTime = r.holidayStartTime;
    if (isHHMM(r.endTime)) clean.reminders.endTime = r.endTime;
    else if (isHHMM(r.waterEndTime)) clean.reminders.endTime = r.waterEndTime;
    if (typeof r.workoutEnabled === 'boolean') clean.reminders.workoutEnabled = r.workoutEnabled;
    if (isHHMM(r.defaultTime1)) clean.reminders.defaultTime1 = r.defaultTime1;
    if (r.defaultTime2 === '' || isHHMM(r.defaultTime2)) clean.reminders.defaultTime2 = r.defaultTime2;
    if (r.perDayTimes && typeof r.perDayTimes === 'object' && !Array.isArray(r.perDayTimes)) {
      App.DAYS.forEach(d => {
        const val = r.perDayTimes[d];
        if (val === 'off' || isHHMM(val)) clean.reminders.perDayTimes[d] = val;
      });
    }
    if (typeof r.workoutSnoozedDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(r.workoutSnoozedDate)) {
      clean.reminders.workoutSnoozedDate = r.workoutSnoozedDate;
    }
    if (typeof r.waterEnabled === 'boolean') clean.reminders.waterEnabled = r.waterEnabled;
    if ([60, 90, 120].includes(Number(r.waterIntervalMin))) clean.reminders.waterIntervalMin = Number(r.waterIntervalMin);
  }
  return clean;
};

App.loadInitialState = function () {
  try {
    const savedV4 = JSON.parse(localStorage.getItem(App.STORAGE_KEY) || 'null');
    if (savedV4) {
      const cleaned = App.sanitizeImportedState(savedV4);
      if (!savedV4.waterGoalMigratedV411) {
        try { localStorage.setItem(App.STORAGE_KEY, JSON.stringify(cleaned)); } catch (e) {}
      }
      return cleaned;
    }

    const savedV3 = JSON.parse(localStorage.getItem(App.LEGACY_STORAGE_KEY) || 'null');
    if (savedV3) {
      const migrated = App.sanitizeImportedState(savedV3);
      migrated.completedSets = {};
      migrated.activeDay = App.getTodayDayName();
      migrated.weekStartDate = App.getCurrentWeekStartIso();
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
  if (App.pushCloudSyncDebounced) App.pushCloudSyncDebounced();
};

App.getTimeHHMM = function (d = new Date()) {
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

// Map Mon..Sun of the active week to its ISO date YYYY-MM-DD
App.getIsoDateForDay = function (day) {
  const startIso = App.state.weekStartDate || App.getCurrentWeekStartIso();
  const idx = App.DAYS.indexOf(day);
  if (idx === -1) return App.getIsoDate();
  const [y, m, da] = startIso.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, (da || 1) + idx);
  return App.getIsoDate(dt);
};

App.recordActivityForDate = function (iso, points = 1, isPrivate = false) {
  const key = iso || App.getIsoDate();
  const field = isPrivate ? 'privateActivityDates' : 'activityDates';
  if (!App.state[field]) App.state[field] = {};
  const next = Math.max(0, (Number(App.state[field][key]) || 0) + points);
  if (next === 0) delete App.state[field][key];
  else App.state[field][key] = next;
};

App.recordActivityToday = function (points = 1, isPrivate = false) {
  App.recordActivityForDate(App.getIsoDate(), points, isPrivate);
};

// Returns public activityDates when locked, or public + private merged when Bonus is unlocked
App.getEffectiveActivityDates = function () {
  const merged = {};
  Object.entries(App.state.activityDates || {}).forEach(([iso, pts]) => {
    if (Number(pts) > 0) merged[iso] = Number(pts);
  });
  if (App.isPrivateVisible()) {
    Object.entries(App.state.privateActivityDates || {}).forEach(([iso, pts]) => {
      if (Number(pts) > 0) merged[iso] = (merged[iso] || 0) + Number(pts);
    });
  }
  return merged;
};

App.getTodayWaterMl = function () {
  const iso = App.getIsoDate();
  return (App.state.waterLogs && Number(App.state.waterLogs[iso])) || 0;
};

App.getWaterGoalForDate = function (iso) {
  const saved = iso && App.state.waterGoalsByDate && Number(App.state.waterGoalsByDate[iso]);
  return (Number.isFinite(saved) && saved >= 400) ? saved : (App.state.waterGoalMl || 1000);
};

App.snapshotWaterGoalForDate = function (iso, goalMl = null) {
  if (!iso) return;
  if (!App.state.waterGoalsByDate) App.state.waterGoalsByDate = {};
  const val = Number.isFinite(Number(goalMl)) && Number(goalMl) >= 400 ? Math.round(Number(goalMl)) : (App.state.waterGoalMl || 1000);
  App.state.waterGoalsByDate[iso] = val;
};

App.getDayStatusForDate = function (iso) {
  const val = iso && App.state && App.state.dayStatusByDate && App.state.dayStatusByDate[iso];
  return (val === 'sick' || val === 'rest') ? val : '';
};

App.snapshotDayTargetForDate = function (iso, count) {
  if (!iso || !Number.isFinite(Number(count)) || Number(count) < 1) return;
  if (!App.state.dayTargetsByDate) App.state.dayTargetsByDate = {};
  App.state.dayTargetsByDate[iso] = Math.max(1, Math.min(12, Math.round(Number(count))));
};

App.getExerciseTargetForDate = function (iso, daySets = []) {
  const saved = iso && App.state.dayTargetsByDate && Number(App.state.dayTargetsByDate[iso]);
  if (Number.isFinite(saved) && saved >= 1) return saved;
  if (Array.isArray(daySets) && daySets.length) {
    const pub = daySets.find(s => s && !s.isPrivate && s.focus && App.FOCUS_EXERCISES[s.focus]);
    if (pub) return App.FOCUS_EXERCISES[pub.focus].length || 3;
  }
  if (iso && /^\d{4}-\d{2}-\d{2}$/.test(iso)) {
    const [y, m, d] = iso.split('-').map(Number);
    const dayName = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date(y, (m || 1) - 1, d || 1).getDay()];
    if (dayName) {
      const cfg = App.getDayConfig(dayName);
      if (cfg && App.FOCUS_EXERCISES[cfg.focusId]) return App.FOCUS_EXERCISES[cfg.focusId].length || 3;
    }
  }
  return 3;
};

App.recordLastPerformance = function (exId, summary) {
  if (!exId || !summary) return;
  App.state.lastPerformance[exId] = String(summary).slice(0, 80);
};

// Privacy / passcode helpers (single gate: Enable Optional Bonuses in Settings)
App.isPrivateVisible = function () { return !!(App.state && App.state.enableOptionalBonus); };
App.getVisibleFocusIds = function () { return App.FOCUS_ORDER.filter(id => App.FOCUSES[id] && !App.FOCUSES[id].privateModule); };
App.getVisibleFinishers = function () { return Object.values(App.FINISHERS).filter(f => !f.privateModule); };

App.verifyPasscode = function (codeInput) {
  const candidateHash = App.hashPasscode((codeInput || '').trim());
  const expectedHash = (App.state && App.state.passcodeHash) || App.DEFAULT_PASSCODE_HASH;
  return candidateHash === expectedHash;
};

App.unlockPrivateModule = function (codeInput) {
  if (!App.verifyPasscode(codeInput)) return false;
  if (App.state) App.state.enableOptionalBonus = true;
  return true;
};
App.lockPrivateModule = function () {
  if (App.state) App.state.enableOptionalBonus = false;
};
App.updatePasscode = function (newCode) {
  const trimmed = (newCode || '').trim();
  if (trimmed.length < 3) return false;
  App.state.passcodeHash = App.hashPasscode(trimmed);
  App.saveState();
  return true;
};

// Day plan & exercise helpers
App.getEffectivePreset = function () {
  const rawPreset = App.WEEKLY_PRESETS[App.state.weeklyPreset] || App.WEEKLY_PRESETS.balanced;
  if (rawPreset.privateModule && !App.isPrivateVisible()) return App.WEEKLY_PRESETS.balanced;
  return rawPreset;
};

App.getDayConfig = function (day) {
  const preset = App.getEffectivePreset();
  const basePresetDay = preset.days[day] || { focus: 'recovery', finisher: 'none' };
  const unlockedDay = (App.isPrivateVisible() && preset.unlockedDays && preset.unlockedDays[day]) || null;
  const presetFocusId = unlockedDay ? unlockedDay.focus : basePresetDay.focus;
  const presetFinisherId = unlockedDay ? (unlockedDay.finisher || 'none') : (basePresetDay.finisher || 'none');

  let focusId = App.state.dayOverrides[day] && App.FOCUSES[App.state.dayOverrides[day]]
    ? App.state.dayOverrides[day] : presetFocusId;
  let finisherId = App.state.dayFinishers[day] && App.FINISHERS[App.state.dayFinishers[day]]
    ? App.state.dayFinishers[day] : presetFinisherId;

  if (!App.isPrivateVisible()) {
    if (App.FOCUSES[focusId] && App.FOCUSES[focusId].privateModule) focusId = presetFocusId;
    if (App.FINISHERS[finisherId] && App.FINISHERS[finisherId].privateModule) finisherId = presetFinisherId;
  }

  return {
    day, focusId, focus: App.FOCUSES[focusId] || App.FOCUSES.recovery,
    finisherId, finisher: App.FINISHERS[finisherId] || App.FINISHERS.none,
    presetFocusId, presetFinisherId,
    isFocusOverridden: focusId !== presetFocusId,
    isFinisherOverridden: finisherId !== presetFinisherId
  };
};

// Convert user-added custom exercise into standard exercise shape
App.wrapCustomExercise = function (c) {
  const sets = Math.max(1, Math.min(10, Number(c.sets) || 3));
  const sec = Math.max(10, Math.min(3600, Number(c.sec) || 40));
  const repsArr = c.reps ? [c.reps, c.reps, c.reps] : null;
  return {
    id: c.id,
    isCustom: true,
    isStrength: !!repsArr,
    variants: [
      {
        mode: 'full', requires: [], gearTag: c.gearTag || 'Custom',
        name: c.name, sets: [sets, sets, sets], reps: repsArr, sec: [sec, sec, sec],
        estRepSec: Math.min(60, sec), tool: 'timer', diagram: 'core',
        cue: c.cue || 'Move smoothly with steady breathing.',
        steps: [c.cue || 'Perform with clean control and steady breathing.']
      },
      {
        mode: 'bed', requires: [], gearTag: 'Custom',
        name: c.name, sets: [sets, sets, sets], reps: repsArr, sec: [sec, sec, sec],
        estRepSec: Math.min(60, sec), tool: 'timer', diagram: 'core',
        cue: c.cue || 'Move smoothly with steady breathing.',
        steps: [c.cue || 'Perform with clean control and steady breathing.']
      }
    ]
  };
};

App.getDayExercises = function (day, includeHidden = false) {
  const cfg = App.getDayConfig(day);
  const builtIn = (App.FOCUS_EXERCISES[cfg.focusId] || []).slice();
  const customs = ((App.state.customExercises && App.state.customExercises[cfg.focusId]) || []).map(App.wrapCustomExercise);
  let list = [...builtIn, ...customs];

  if (!includeHidden && Array.isArray(App.state.hiddenExercises) && App.state.hiddenExercises.length) {
    const visible = list.filter(ex => !App.state.hiddenExercises.includes(ex.id));
    if (visible.length) list = visible;
  }

  return list;
};

// Look up any exercise by ID for a given day (normal focus moves OR today's unlocked Bonus move)
App.findExerciseForDay = function (day, exId) {
  if (!exId) return null;
  const list = App.getDayExercises(day, true);
  const found = list.find(e => e.id === exId);
  if (found) return found;
  if (App.BONUS_EXERCISES) {
    const bonus = App.BONUS_EXERCISES.find(e => e.id === exId);
    if (bonus) return bonus;
  }
  return null;
};

App.getSetKey = function (day, exId) { return `${day}:${exId}`; };

App.getSetArray = function (day, exId, totalSets) {
  const existing = App.state.completedSets[App.getSetKey(day, exId)];
  return Array.from({ length: totalSets }, (_, i) => !!(Array.isArray(existing) && existing[i]));
};

App.getRestDuration = function () {
  return App.state.level === 3 ? 20 : 30;
};

App.isVariantUnilateral = function (ex, day = null) {
  if (!ex) return false;
  const v = App.resolveVariant(ex, day);
  return !!(ex.unilateral || (v && v.unilateral));
};

App.getTargetSets = function (ex, day = null) {
  const v = App.resolveVariant(ex, day);
  let base = (v.sets && v.sets[App.state.level - 1]) || 3;
  const isUni = !!(ex.unilateral || (v && v.unilateral));
  if (isUni) {
    if (base % 2 !== 0) base++;
    if (App.state.readiness === 'tired') base = Math.max(2, base - 2);
    return base;
  }
  if (App.state.readiness === 'tired') base = Math.max(1, base - 1);
  return base;
};

App.getTargetSec = function (ex, day = null) {
  const v = App.resolveVariant(ex, day);
  return (v.sec && v.sec[App.state.level - 1]) || 30;
};

App.getTargetReps = function (ex, day = null) {
  const v = App.resolveVariant(ex, day);
  if (!v.reps) return '';
  return v.reps[App.state.level - 1] || v.reps[0] || '';
};

// Parse target rep count (e.g. "8–10 reps" -> 10) for hands-free rep-pace beeps
App.getRepTargetCount = function (ex, day = null) {
  const raw = App.getTargetReps(ex, day);
  if (!raw) return 0;
  const nums = String(raw).match(/\d+/g);
  if (!nums || !nums.length) return 0;
  const val = parseInt(nums[nums.length - 1], 10);
  return Number.isFinite(val) && val > 0 ? val : 0;
};

App.getHandLeadLabel = function (ex, setIdx, day = null) {
  if (!App.isVariantUnilateral(ex, day)) return '';
  if (ex.handUnit) return setIdx % 2 === 0 ? 'Left Hand' : 'Right Hand';
  return setIdx % 2 === 0 ? 'Left Side' : 'Right Side';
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
    const sets = App.getTargetSets(ex, day);
    const perSetSec = App.getTargetSec(ex, day);
    totalSec += sets * perSetSec;
    totalSets += sets;
  });

  if (totalSets > 1) totalSec += (totalSets - 1) * restSec;
  if (exercises.length > 1) totalSec += exercises.length * 15;
  return Math.max(5, Math.round(totalSec / 60));
};

App.getDayCompletion = function (day) {
  const exercises = App.getDayExercises(day);
  let completedEx = 0;
  let completedSetsCount = 0;
  let totalSetsCount = 0;
  let anySetDone = false;

  exercises.forEach(ex => {
    const target = App.getTargetSets(ex, day);
    const arr = App.getSetArray(day, ex.id, target);
    const doneInEx = arr.filter(Boolean).length;
    completedSetsCount += doneInEx;
    totalSetsCount += target;
    if (doneInEx > 0) anySetDone = true;
    if (arr.length >= target && arr.every(Boolean)) completedEx++;
  });

  return {
    totalEx: exercises.length,
    completedEx,
    completedSetsCount,
    totalSetsCount,
    anySetDone,
    allDone: exercises.length > 0 && completedEx === exercises.length
  };
};

App.isExercisePrivate = function (exId, day = null) {
  if (exId && (exId.startsWith('bonus-') || exId.startsWith('dex-') || exId === 'fin-dexterity')) return true;
  if (day) {
    const cfg = App.getDayConfig(day);
    if (cfg && cfg.focusId === 'dexterity') return true;
  }
  return false;
};

App.hasAnyCompletedSet = function (includePrivate = false) {
  const allowPriv = includePrivate || App.isPrivateVisible();
  return Object.entries(App.state.completedSets || {}).some(([key, arr]) => {
    if (!Array.isArray(arr) || !arr.some(Boolean)) return false;
    const exId = key.split(':')[1] || '';
    if (!allowPriv && App.isExercisePrivate(exId)) return false;
    return true;
  });
};

App.hasMeaningfulLocalData = function () {
  return App.hasAnyCompletedSet()
    || (App.state.history || []).length > 0
    || (App.state.cardioLogs || []).length > 0
    || (App.state.holdPrs || []).length > 0
    || (App.state.sessionLogs || []).length > 0
    || (App.state.setHistory || []).length > 0
    || Object.keys(App.state.activityDates || {}).length > 0;
};

// Auto-calculate consecutive active weeks (Mon–Sun) directly from activityDates + current week sets
App.getAutoWeeklyStreak = function () {
  const toMondayIso = (iso) => {
    const [y, m, d] = String(iso).split('-').map(Number);
    if (!y || !m || !d) return '';
    const dt = new Date(y, m - 1, d);
    const diff = (dt.getDay() + 6) % 7;
    dt.setDate(dt.getDate() - diff);
    return App.getIsoDate(dt);
  };
  const shiftDays = (iso, delta) => {
    const [y, m, d] = String(iso).split('-').map(Number);
    const dt = new Date(y, (m || 1) - 1, (d || 1) + delta);
    return App.getIsoDate(dt);
  };

  const activeWeeks = new Set();
  Object.entries(App.getEffectiveActivityDates()).forEach(([iso, pts]) => {
    if (Number(pts) > 0 && /^\d{4}-\d{2}-\d{2}$/.test(iso)) {
      const mon = toMondayIso(iso);
      if (mon) activeWeeks.add(mon);
    }
  });
  if (App.hasAnyCompletedSet(false)) {
    activeWeeks.add(App.getCurrentWeekStartIso());
  }

  const curMonday = App.getCurrentWeekStartIso();
  const prevMonday = shiftDays(curMonday, -7);
  let cursor = activeWeeks.has(curMonday) ? curMonday : (activeWeeks.has(prevMonday) ? prevMonday : '');
  if (!cursor) return 0;

  let streak = 0;
  while (activeWeeks.has(cursor) && streak < 520) {
    streak++;
    cursor = shiftDays(cursor, -7);
  }
  return streak;
};

// Silent automatic Monday rollover: starts a fresh Mon–Sun grid while keeping 100% of past logs & dated notes
App.syncWeekStartIfClean = function () {
  const curMonday = App.getCurrentWeekStartIso();
  if (!App.state.weekStartDate) {
    App.state.weekStartDate = curMonday;
    return;
  }
  if (App.state.weekStartDate < curMonday) {
    App.state.completedSets = {};
    App.state.dayVariantSwaps = {};
    App.state.dailyNotes = {};
    App.state.weeklyNote = '';
    App.state.weekStartDate = curMonday;
    App._cardCollapseState = {};
    try { localStorage.setItem(App.STORAGE_KEY, JSON.stringify(App.state)); } catch (e) {}
  }
};

// Check whether user looks ready to level up (requires 5 consecutive non-Recovery Easy workouts at current level)
App.getProgressionNudge = function () {
  const lv = App.state.level;
  if (lv >= 3 || App.state.dismissedLevelNudge === lv) return null;
  const toSortIso = s => {
    if (s && typeof s.isoDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s.isoDate)) return s.isoDate;
    if (s && s.date) {
      const parsed = new Date(s.date);
      if (!Number.isNaN(parsed.getTime())) return App.getIsoDate(parsed);
    }
    return '';
  };
  const relevant = (App.state.sessionLogs || [])
    .filter(s => s && s.rpe && (Number(s.level) || 1) === lv && s.focusId !== 'recovery' && !/recovery/i.test(String(s.focus || '')))
    .map((s, idx) => ({ s, iso: toSortIso(s), idx }))
    .sort((a, b) => (b.iso.localeCompare(a.iso)) || (a.idx - b.idx));

  let easyStreak = 0;
  for (const item of relevant) {
    if (item.s.rpe === 'easy') easyStreak++;
    else break;
  }
  if (easyStreak >= 5) {
    return `Your last ${easyStreak} workouts at Lv.${lv} felt Easy in a row — ready to try Lv.${lv + 1} (${lv === 1 ? 'Build' : 'Pro'})?`;
  }
  return null;
};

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
      const inc = (l.incline !== '' && l.incline != null) ? Number(l.incline) : null;
      if (!topTreadmill || spd > topTreadmill.speed || (spd === topTreadmill.speed && (inc || 0) > (topTreadmill.incline || 0))) {
        if (spd > 0 || (inc !== null && inc >= 0)) topTreadmill = { speed: spd, incline: inc };
      }
    }
  });

  const priv = App.isPrivateVisible();
  let longestHold = 0;
  (App.state.holdPrs || []).forEach(h => {
    if (!h) return;
    const isPrivHold = !!(h.isPrivate || /grip|tap|glide/i.test(String(h.name || '')));
    if (!priv && isPrivHold) return;
    const sec = Number(h.sec) || 0;
    if (sec > longestHold) longestHold = sec;
  });

  return { totalCardioMin, bestBoxingHits, topTreadmill, longestHold };
};
