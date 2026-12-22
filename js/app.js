// Main UI Controller: Decluttered Header/Menus, Collapsible Setup, Express Mode, Customizer, Undo Toast, RPE Checkout & PWA
window.App = window.App || {};

App.ALL_MODALS = [
  'clearHistoryModal', 'archiveModal', 'historyModal', 'gearModal',
  'addCustomExModal', 'swapModal', 'quickScoreModal', 'quickBoostModal', 'passcodePromptModal',
  'historyDetailModal', 'addPastModal',
  'guidedModal', 'perfLabModal', 'tapLabModal', 'syncModal'
];

App.syncBodyScrollLock = function () {
  const anyOpen = App.ALL_MODALS.some(id => {
    const el = document.getElementById(id);
    return el && !el.classList.contains('hidden');
  });
  document.body.classList.toggle('overflow-hidden', anyOpen);
};

App.openModal = function (id) {
  App.closeAllDropdowns();
  const el = document.getElementById(id);
  if (el) {
    el.classList.remove('hidden');
    el.classList.add('flex');
    App.syncBodyScrollLock();
  }
};

App.closeModal = function (id) {
  const el = document.getElementById(id);
  if (el) {
    el.classList.add('hidden');
    el.classList.remove('flex');
    App.syncBodyScrollLock();
  }
};

App.handleBackdropClose = function (e, id, customCloseFn = null) {
  if (e.target && e.target.id === id) {
    if (typeof customCloseFn === 'function') customCloseFn();
    else App.closeModal(id);
  }
};

// Dropdown Menus (Header '⋯' and Day '⋯')
App.closeAllDropdowns = function () {
  ['headerMoreMenu', 'dayActionsMenu'].forEach(id => {
    document.getElementById(id)?.classList.add('hidden');
  });
};

App.toggleDropdown = function (e, id) {
  if (e) e.stopPropagation();
  const el = document.getElementById(id);
  if (!el) return;
  const wasHidden = el.classList.contains('hidden');
  App.closeAllDropdowns();
  if (wasHidden) el.classList.remove('hidden');
};

document.addEventListener('click', () => App.closeAllDropdowns());

// Global Toast with optional Undo callback
App._toastTimer = null;
App._toastUndoFn = null;

App.showToast = function (msg, undoFn = null) {
  const el = document.getElementById('appToast');
  const txt = document.getElementById('appToastText');
  const undoBtn = document.getElementById('appToastUndoBtn');
  if (!el || !txt) return;
  txt.textContent = msg;
  App._toastUndoFn = typeof undoFn === 'function' ? undoFn : null;
  if (undoBtn) undoBtn.classList.toggle('hidden', !App._toastUndoFn);
  el.classList.remove('hidden');
  el.classList.add('flex');
  clearTimeout(App._toastTimer);
  App._toastTimer = setTimeout(() => {
    el.classList.add('hidden');
    el.classList.remove('flex');
    App._toastUndoFn = null;
  }, 5000);
};

App.triggerToastUndo = function () {
  if (typeof App._toastUndoFn === 'function') {
    const fn = App._toastUndoFn;
    App._toastUndoFn = null;
    clearTimeout(App._toastTimer);
    document.getElementById('appToast')?.classList.add('hidden');
    fn();
  }
};

// Theme & Core Controls
App.toggleTheme = function () {
  App.state.theme = App.state.theme === 'dark' ? 'light' : 'dark';
  App.applyTheme();
  App.saveState();
};

App.applyTheme = function () {
  document.documentElement.classList.toggle('dark', App.state.theme === 'dark');
  const lbl = document.getElementById('themeLabel');
  if (lbl) lbl.textContent = App.state.theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode';
};

App.setLevel = function (l) { App.state.level = l; App.saveState(); App.renderAll(); };

App.setReadiness = function (r) {
  App.state.readiness = r === 'tired' ? 'tired' : 'fresh';
  App.saveState();
  App.renderAll();
};

App.toggleEnergyMode = function () {
  App.setReadiness(App.state.readiness === 'tired' ? 'fresh' : 'tired');
};

App.selectDay = function (d) { App.state.activeDay = d; App.saveState(); App.renderAll(); };

App.toggleDayCustomizePanel = function () {
  const panel = document.getElementById('dayCustomizePanel');
  const btn = document.getElementById('dayCustomizeToggleBtn');
  if (!panel) return;
  const open = panel.classList.toggle('hidden') === false;
  if (btn) btn.textContent = open ? 'Focus ▴' : 'Focus ▾';
};

App.openQuickBoostModal = function () {
  const listEl = document.getElementById('quickBoostList');
  if (!listEl) return;
  const day = App.state.activeDay;
  const esc = App.escapeHtml;
  const items = App.getVisibleFinishers().filter(f => f.id !== 'none' && App.FINISHER_EXERCISES[f.id]);
  listEl.innerHTML = items.map(f => {
    const ex = App.FINISHER_EXERCISES[f.id];
    const v = App.resolveVariant(ex, day);
    const sets = App.getTargetSets(ex, day);
    const sec = App.getTargetSec(ex, day);
    const durStr = `${sets} × ${App.formatShortDur(sec)}`;
    return `<button onclick="App.startQuickBoost('${f.id}')" class="w-full text-left p-3 rounded-xl bg-stone-50 dark:bg-stone-900 hover:bg-sage-500/10 border border-stone-200 dark:border-stone-800 hover:border-sage-500/40 transition flex items-center justify-between gap-3">
      <div class="min-w-0">
        <div class="text-xs font-bold text-stone-900 dark:text-stone-100 truncate">${esc(v.name)}</div>
        <div class="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5">${esc(durStr)}${v.gearTag ? ` • ${esc(v.gearTag)}` : ''}</div>
      </div>
      <span class="px-3 py-1.5 rounded-lg text-[11px] font-bold bg-sage-600 text-white shrink-0">▶ Go</span>
    </button>`;
  }).join('');
  App.openModal('quickBoostModal');
};

App.setWeeklyPreset = function (presetId) {
  if (!App.WEEKLY_PRESETS[presetId]) return;
  App.state.weeklyPreset = presetId;
  App.state.dayOverrides = {};
  App.state.dayFinishers = {};
  App.state.dayVariantSwaps = {};
  App.saveState();
  App.renderAll();
};

App._pendingPrivateFocus = null;

App.overrideDayFocus = function (focusId) {
  const day = App.state.activeDay;
  if (!App.FOCUSES[focusId]) return;
  if (App.FOCUSES[focusId].privateModule && !App.isPrivateVisible()) {
    App._pendingPrivateFocus = { day, focusId };
    // Keep dropdown on current unlocked focus until passcode succeeds
    const sel = document.getElementById('dayFocusOverrideSelect');
    if (sel) sel.value = App.getDayConfig(day).focusId;
    const inp = document.getElementById('quickAccessCodeInput');
    if (inp) inp.value = '';
    const err = document.getElementById('quickAccessCodeError');
    if (err) { err.textContent = ''; err.classList.add('hidden'); }
    App.openModal('passcodePromptModal');
    setTimeout(() => inp?.focus(), 60);
    return;
  }
  const cfg = App.getDayConfig(day);
  if (focusId === cfg.presetFocusId) delete App.state.dayOverrides[day];
  else App.state.dayOverrides[day] = focusId;
  App.saveState();
  App.renderAll();
};

App.cancelPasscodePrompt = function () {
  App._pendingPrivateFocus = null;
  App.closeModal('passcodePromptModal');
};

App.submitQuickAccessCode = function () {
  const inp = document.getElementById('quickAccessCodeInput');
  const err = document.getElementById('quickAccessCodeError');
  const val = inp ? inp.value : '';
  if (App.unlockPrivateModule(val)) {
    const pending = App._pendingPrivateFocus;
    App._pendingPrivateFocus = null;
    if (inp) inp.value = '';
    App.closeModal('passcodePromptModal');
    if (pending && App.FOCUSES[pending.focusId]) {
      const cfg = App.getDayConfig(pending.day);
      if (pending.focusId === cfg.presetFocusId) delete App.state.dayOverrides[pending.day];
      else App.state.dayOverrides[pending.day] = pending.focusId;
      App.saveState();
    }
    App.playPing();
    App.renderAll();
    App.showToast('Unlocked for this session ✓');
  } else if (err) {
    err.textContent = 'Incorrect access code.';
    err.classList.remove('hidden');
  }
};

App.overrideDayFinisher = function (finisherId) {
  const day = App.state.activeDay;
  if (!App.FINISHERS[finisherId]) return;
  const cfg = App.getDayConfig(day);
  if (finisherId === cfg.presetFinisherId) delete App.state.dayFinishers[day];
  else App.state.dayFinishers[day] = finisherId;
  App.saveState();
  App.renderAll();
};

// Simple 2-Button Swap Popup (Option 2: Another Move / In-Bed Version)
App._swapTargetExId = null;

App.openSwapModal = function (exId) {
  const day = App.state.activeDay;
  const ex = App.getDayExercises(day).find(e => e.id === exId);
  if (!ex) return;
  const compat = App.getCompatibleVariants(ex);
  if (compat.length <= 1) return;

  App._swapTargetExId = exId;
  const key = App.getSetKey(day, exId);
  const curIdx = ((App.state.dayVariantSwaps && Number.isInteger(App.state.dayVariantSwaps[key])) ? App.state.dayVariantSwaps[key] : 0) % compat.length;
  const curV = compat[curIdx] || compat[0];
  const fullIdxs = compat.map((v, i) => v.mode !== 'bed' ? i : -1).filter(i => i !== -1);
  const bedIdxs = compat.map((v, i) => v.mode === 'bed' ? i : -1).filter(i => i !== -1);

  const sub = document.getElementById('swapModalSubtitle');
  if (sub) sub.textContent = App.formatCue(curV.name);

  const anotherBtn = document.getElementById('swapAnotherMoveBtn');
  if (anotherBtn) {
    anotherBtn.classList.toggle('hidden', fullIdxs.length <= 1);
  }
  const bedBtn = document.getElementById('swapBedToggleBtn');
  if (bedBtn) {
    bedBtn.classList.toggle('hidden', bedIdxs.length === 0);
    bedBtn.textContent = curV.mode === 'bed' ? '🏠 Normal Version' : '🛏️ In-Bed Version';
  }

  App.openModal('swapModal');
};

App.applySwapVariantIdx = function (exId, nextIdx) {
  const day = App.state.activeDay;
  const ex = App.getDayExercises(day).find(e => e.id === exId);
  if (!ex) return;
  const key = App.getSetKey(day, exId);
  const prev = (App.state.dayVariantSwaps && Number.isInteger(App.state.dayVariantSwaps[key])) ? App.state.dayVariantSwaps[key] : 0;
  if (nextIdx === 0) delete App.state.dayVariantSwaps[key];
  else App.state.dayVariantSwaps[key] = nextIdx;
  App.saveState();
  App.closeModal('swapModal');
  App.renderAll();

  if (nextIdx !== prev) {
    const newV = App.resolveVariant(ex, day);
    App.showToast(`Swapped to ${newV.name}`, () => {
      if (prev === 0) delete App.state.dayVariantSwaps[key];
      else App.state.dayVariantSwaps[key] = prev;
      App.saveState();
      App.renderAll();
    });
  }
};

App.swapToAnotherOutOfBed = function () {
  const exId = App._swapTargetExId;
  const day = App.state.activeDay;
  const ex = App.getDayExercises(day).find(e => e.id === exId);
  if (!ex) return;
  const compat = App.getCompatibleVariants(ex);
  const fullIdxs = compat.map((v, i) => v.mode !== 'bed' ? i : -1).filter(i => i !== -1);
  if (fullIdxs.length <= 1) return;
  const key = App.getSetKey(day, exId);
  const curIdx = ((App.state.dayVariantSwaps && Number.isInteger(App.state.dayVariantSwaps[key])) ? App.state.dayVariantSwaps[key] : 0) % compat.length;
  const pos = fullIdxs.indexOf(curIdx);
  const nextIdx = pos === -1 ? fullIdxs[0] : fullIdxs[(pos + 1) % fullIdxs.length];
  App.applySwapVariantIdx(exId, nextIdx);
};

App.toggleSwapInBed = function () {
  const exId = App._swapTargetExId;
  const day = App.state.activeDay;
  const ex = App.getDayExercises(day).find(e => e.id === exId);
  if (!ex) return;
  const compat = App.getCompatibleVariants(ex);
  const key = App.getSetKey(day, exId);
  const curIdx = ((App.state.dayVariantSwaps && Number.isInteger(App.state.dayVariantSwaps[key])) ? App.state.dayVariantSwaps[key] : 0) % compat.length;
  const curV = compat[curIdx] || compat[0];
  if (curV.mode === 'bed') {
    App.applySwapVariantIdx(exId, 0);
  } else {
    const bedIdx = compat.findIndex(v => v.mode === 'bed');
    if (bedIdx !== -1) App.applySwapVariantIdx(exId, bedIdx);
  }
};

App.resetDayOverride = function () {
  const day = App.state.activeDay;
  delete App.state.dayOverrides[day];
  delete App.state.dayFinishers[day];
  const prefix = `${day}:`;
  Object.keys(App.state.dayVariantSwaps || {}).forEach(k => {
    if (k.startsWith(prefix)) delete App.state.dayVariantSwaps[k];
  });
  App.saveState();
  App.renderAll();
};

App.resetAllWeekOverrides = function () {
  App.state.dayOverrides = {};
  App.state.dayFinishers = {};
  App.state.dayVariantSwaps = {};
  App.saveState();
  App.renderAll();
};

// Automatic New-Week Rollover actions
App.archiveAndStartNewWeek = function () {
  const activeCount = App.DAYS.filter(d => App.getDayCompletion(d).anySetDone).length;
  App.state.streak++;
  App.state.history.unshift({
    date: App.state.weekStartDate || new Date().toLocaleDateString(),
    isoDate: App.getIsoDate(),
    activeDays: activeCount,
    level: App.state.level,
    preset: App.getEffectivePreset().name,
    note: App.state.weeklyNote || 'Auto-archived on new week'
  });
  App.state.completedSets = {};
  App.state.dayVariantSwaps = {};
  App.state.weekStartDate = App.getCurrentWeekStartIso();
  App.state.activeDay = App.getTodayDayName();
  if (!App.hasCloudSync()) {
    App._promptBackupNow = true;
    App.state.backupReminderDismissedAt = 0;
  }
  App.saveState();
  App.renderAll();
  App.playChime();
  App.showToast('Last week archived — fresh week ready! 🎉');
};

App.dismissWeekRollover = function () {
  App.state.weekStartDate = App.getCurrentWeekStartIso();
  App.saveState();
  App.renderBanners();
};

// Auto-Progression Nudge actions
App.acceptLevelUpNudge = function () {
  if (App.state.level < 3) {
    App.state.level++;
    App.state.dismissedLevelNudge = 0;
    App.saveState();
    App.renderAll();
    App.playChime();
    App.showToast(`Leveled up to Lv.${App.state.level}! 🎉`);
  }
};

App.dismissLevelUpNudge = function () {
  App.state.dismissedLevelNudge = App.state.level;
  App.saveState();
  App.renderBanners();
};

// Optional End-of-Day Feel Check-In (in Training Notes card) — upserts once per (date, day)
App.logDayRpe = function (rpe) {
  const day = App.state.activeDay;
  const cfg = App.getDayConfig(day);
  const min = App.estimateDayMinutes(day);
  const todayStr = new Date().toLocaleDateString();
  const iso = App.getIsoDate();
  const entry = {
    date: todayStr,
    isoDate: iso,
    time: App.getTimeHHMM(),
    day,
    focusId: cfg.focusId,
    focus: cfg.focus.short,
    level: App.state.level,
    rpe,
    min
  };
  const existingIdx = (App.state.sessionLogs || []).findIndex(s => s && (s.isoDate === iso || s.date === todayStr) && s.day === day);
  if (existingIdx !== -1) {
    App.state.sessionLogs[existingIdx] = entry;
  } else {
    App.state.sessionLogs.unshift(entry);
    App.recordActivityToday(2);
  }
  App.state.sessionLogs = App.state.sessionLogs.slice(0, 1000);
  App.saveState();
  App.playPing();
  const labels = { easy: '😌 Easy', right: '👍 Just Right', tough: '🔥 Tough' };
  App.renderNotesRpeState();
  App.renderBanners();
  App.showToast(`Logged feel: ${labels[rpe]}`);
};

// Detailed per-set analytics logging + exact undo on uncheck
App.logCompletedSetEntry = function (day, ex, source = 'manual') {
  if (!ex) return;
  const cfg = App.getDayConfig(day);
  const v = App.resolveVariant(ex, day);
  const entry = {
    date: App.getIsoDate(),
    day,
    time: App.getTimeHHMM(),
    focus: cfg.focusId,
    exId: ex.id,
    name: v.name,
    gear: v.gearTag || (v.mode === 'bed' ? 'In-Bed' : 'Bodyweight'),
    location: v.mode === 'bed' ? 'in_bed' : 'out_of_bed',
    energy: App.state.readiness === 'tired' ? 'low_energy' : 'fresh',
    level: App.state.level,
    sec: App.getTargetSec(ex, day),
    reps: App.getTargetReps(ex, day) || '',
    source,
    isPrivate: App.isExercisePrivate(ex.id, day)
  };
  if (!Array.isArray(App.state.setHistory)) App.state.setHistory = [];
  App.state.setHistory.unshift(entry);
  App.state.setHistory = App.state.setHistory.slice(0, 5000);
  App.recordActivityToday(1);
};

App.unlogCompletedSetEntry = function (day, exId) {
  const weekStartIso = App.state.weekStartDate || App.getCurrentWeekStartIso();
  let targetIso = App.getIsoDate();
  if (Array.isArray(App.state.setHistory)) {
    const idx = App.state.setHistory.findIndex(s => s && s.day === day && s.exId === exId && s.date >= weekStartIso);
    if (idx !== -1) {
      targetIso = App.state.setHistory[idx].date || targetIso;
      App.state.setHistory.splice(idx, 1);
    } else if (day !== App.getTodayDayName()) {
      targetIso = App.getIsoDateForDay(day);
    }
  }
  App.recordActivityForDate(targetIso, -1);
};

// Exercise Set Tracking (auto-logs detailed setHistory; unchecking cleanly reverses it; prompts Quick Score on final set of Boxing/Treadmill/Cycle)
App.toggleSet = function (exId, idx, totalSets) {
  const day = App.state.activeDay;
  const ex = App.getDayExercises(day).find(e => e.id === exId);
  const key = App.getSetKey(day, exId);
  const existing = Array.isArray(App.state.completedSets[key]) ? App.state.completedSets[key] : [];
  const arr = App.getSetArray(day, exId, Math.max(existing.length, totalSets));
  const wasAllDone = arr.slice(0, totalSets).every(Boolean);
  arr[idx] = !arr[idx];
  App.state.completedSets[key] = arr;

  if (arr[idx]) {
    App.logCompletedSetEntry(day, ex, 'manual');
  } else {
    App.unlogCompletedSetEntry(day, exId);
  }
  App.saveState();
  App.renderAll();
  if (App.syncNativeReminders) App.syncNativeReminders(false);

  // If checking this set just completed a Boxing / Treadmill / Mini-Cycle exercise, prompt for optional score
  const nowAllDone = arr.slice(0, totalSets).every(Boolean);
  if (arr[idx] && !wasAllDone && nowAllDone && ex) {
    const v = App.resolveVariant(ex, day);
    if (v.tool === 'cardio' && ['boxing', 'treadmill', 'cycle-legs', 'cycle-arms'].includes(v.cardioType)) {
      App.openQuickScoreModal(ex.id, day);
    }
  }
};

App.markNextIncompleteSet = function (exId, targetDay = null, source = 'player') {
  const day = targetDay || App.state.activeDay;
  const exercises = App.getDayExercises(day);
  const ex = exercises.find(e => e.id === exId);
  if (!ex) return;
  const total = App.getTargetSets(ex, day);
  const key = App.getSetKey(day, exId);
  const existing = Array.isArray(App.state.completedSets[key]) ? App.state.completedSets[key] : [];
  const arr = App.getSetArray(day, exId, Math.max(existing.length, total));
  const nextIdx = arr.slice(0, total).findIndex(v => !v);
  if (nextIdx !== -1) {
    arr[nextIdx] = true;
    App.state.completedSets[key] = arr;
    App.logCompletedSetEntry(day, ex, source);
    App.saveState();
    App.renderAll();
    if (App.syncNativeReminders) App.syncNativeReminders(false);
  }
};

// ---------------- QUICK SCORE POPUP (Boxing / Treadmill / Mini-Cycle) ----------------
App._quickScoreCtx = null;

App.openQuickScoreModal = function (exId, day = null) {
  const targetDay = day || App.state.activeDay;
  const ex = App.getDayExercises(targetDay).find(e => e.id === exId);
  if (!ex) return;
  const v = App.resolveVariant(ex, targetDay);
  const type = v.cardioType || 'treadmill';
  const totalSets = App.getTargetSets(ex, targetDay);
  const totalMin = Math.max(1, Math.round((App.getTargetSec(ex, targetDay) * totalSets) / 60));
  App._quickScoreCtx = { exId, day: targetDay, type, min: totalMin };

  const titleEl = document.getElementById('quickScoreTitle');
  const boxEl = document.getElementById('qsBoxingFields');
  const tmEl = document.getElementById('qsTreadmillFields');
  const cycEl = document.getElementById('qsCycleFields');
  boxEl?.classList.toggle('hidden', type !== 'boxing');
  tmEl?.classList.toggle('hidden', type !== 'treadmill');
  cycEl?.classList.toggle('hidden', type !== 'cycle-legs' && type !== 'cycle-arms');

  if (type === 'boxing') {
    if (titleEl) titleEl.textContent = '🥊 Save Boxing Score?';
    const hitsInp = document.getElementById('qsBoxHitsInput');
    const modeInp = document.getElementById('qsBoxModeInput');
    if (hitsInp) hitsInp.value = '';
    if (modeInp) modeInp.value = App.state.lastBoxingMode || '';
    setTimeout(() => hitsInp?.focus(), 60);
  } else if (type === 'treadmill') {
    if (titleEl) titleEl.textContent = `🏃 Save Treadmill (${App.state.treadmill.unit})?`;
    const spdInp = document.getElementById('qsTmSpeedInput');
    const incInp = document.getElementById('qsTmInclineInput');
    if (spdInp) spdInp.value = App.state.treadmill.inclineWalkSpeed;
    if (incInp) incInp.value = App.state.treadmill.inclineLevel;
  } else {
    if (titleEl) titleEl.textContent = '🚴 Save Mini-Cycle Tension?';
    const resSel = document.getElementById('qsCycleResInput');
    if (resSel) resSel.value = 'Moderate';
  }
  App.openModal('quickScoreModal');
};

App.saveQuickScore = function () {
  const ctx = App._quickScoreCtx;
  if (!ctx) { App.closeModal('quickScoreModal'); return; }
  const entry = {
    date: new Date().toLocaleDateString(),
    isoDate: App.getIsoDate(),
    time: App.getTimeHHMM(),
    type: ctx.type,
    min: ctx.min
  };
  let summary = `${ctx.min}m`;
  if (ctx.type === 'boxing') {
    const hits = (document.getElementById('qsBoxHitsInput')?.value || '').trim();
    const mode = (document.getElementById('qsBoxModeInput')?.value || '').trim();
    entry.hits = hits || '—';
    entry.level = mode || '—';
    if (mode) App.state.lastBoxingMode = mode;
    summary = [mode, hits ? `${hits} hits` : ''].filter(Boolean).join(' • ') || `${ctx.min}m Boxing`;
  } else if (ctx.type === 'treadmill') {
    entry.speed = document.getElementById('qsTmSpeedInput')?.value || App.state.treadmill.inclineWalkSpeed;
    entry.incline = document.getElementById('qsTmInclineInput')?.value || App.state.treadmill.inclineLevel;
    summary = `Spd ${entry.speed} • Inc ${entry.incline}`;
  } else {
    entry.resistance = document.getElementById('qsCycleResInput')?.value || 'Moderate';
    summary = `${ctx.min}m (${entry.resistance})`;
  }
  App.state.cardioLogs.unshift(entry);
  App.state.cardioLogs = App.state.cardioLogs.slice(0, 1000);
  if (ctx.exId) App.recordLastPerformance(ctx.exId, summary);
  App.saveState();
  App.closeModal('quickScoreModal');
  App.renderExercises();
  App.playPing();
  App.showToast(`Saved: ${summary} ✓`);
};

// ---------------- WATER TRACKER & REMINDER SNOOZE ----------------
App.renderWaterCard = function () {
  const todayMl = App.getTodayWaterMl();
  const goalMl = App.state.waterGoalMl || 2000;
  const cupMl = App.state.waterCupMl || 200;
  const pct = Math.min(100, Math.round((todayMl / Math.max(1, goalMl)) * 100));

  const txt = document.getElementById('waterProgressText');
  if (txt) txt.textContent = `${todayMl} / ${goalMl} ml`;
  const bar = document.getElementById('waterProgressBar');
  if (bar) {
    bar.style.width = `${pct}%`;
    bar.className = `h-full transition-all duration-300 ${todayMl >= goalMl ? 'bg-sage-500' : 'bg-sky-500'}`;
  }
  const doneEl = document.getElementById('waterGoalDoneText');
  if (doneEl) doneEl.classList.toggle('hidden', todayMl < goalMl);
  const addBtn = document.getElementById('waterAddBtn');
  if (addBtn) addBtn.textContent = `💧 +${cupMl}ml`;
};

App.addWaterCup = function (fromNotification = false) {
  const iso = App.getIsoDate();
  const cupMl = App.state.waterCupMl || 200;
  const goalMl = App.state.waterGoalMl || 2000;
  const prev = App.getTodayWaterMl();
  const next = Math.min(10000, prev + cupMl);
  if (!App.state.waterLogs) App.state.waterLogs = {};
  App.state.waterLogs[iso] = next;
  App.saveState();
  App.renderWaterCard();
  if (prev < goalMl && next >= goalMl) {
    App.playChime();
    App.showToast(`Daily water goal hit! (${next} ml) 💧🎉`);
    if (App.syncNativeReminders) App.syncNativeReminders(false);
  } else {
    App.playPing();
    if (fromNotification) App.showToast(`Logged +${cupMl}ml (${next}/${goalMl} ml) 💧`);
  }
};

App.undoWaterCup = function () {
  const iso = App.getIsoDate();
  const cupMl = App.state.waterCupMl || 200;
  const prev = App.getTodayWaterMl();
  if (prev <= 0) return;
  const next = Math.max(0, prev - cupMl);
  if (!App.state.waterLogs) App.state.waterLogs = {};
  App.state.waterLogs[iso] = next;
  App.saveState();
  App.renderWaterCard();
  if (App.syncNativeReminders) App.syncNativeReminders(false);
};

App.showReminderSnoozeBanner = function () {
  const banner = document.getElementById('reminderSnoozeBanner');
  const sel = document.getElementById('reminderSnoozeSelect');
  if (sel) sel.value = '';
  if (banner) banner.classList.remove('hidden');
};

App.hideReminderSnoozeBanner = function () {
  document.getElementById('reminderSnoozeBanner')?.classList.add('hidden');
};

App.handleSnoozeSelect = function (sel) {
  const val = sel && sel.value;
  if (!val) return;
  if (App.snoozeWorkoutReminder) App.snoozeWorkoutReminder(val);
  sel.value = '';
};

App.openAddCustomExModal = function () {
  const cfg = App.getDayConfig(App.state.activeDay);
  document.getElementById('addCustomExFocusLabel').textContent = `Adding to: ${cfg.focus.icon} ${cfg.focus.name}`;
  document.getElementById('newExNameInput').value = '';
  document.getElementById('newExGearInput').value = '';
  document.getElementById('newExSetsInput').value = '3';
  document.getElementById('newExRepsInput').value = '10 reps';
  document.getElementById('newExSecInput').value = '40';
  document.getElementById('newExCueInput').value = '';
  App.openModal('addCustomExModal');
};

App.submitAddCustomEx = function () {
  const name = (document.getElementById('newExNameInput').value || '').trim();
  if (!name) return;
  const cfg = App.getDayConfig(App.state.activeDay);
  if (!Array.isArray(App.state.customExercises[cfg.focusId])) {
    App.state.customExercises[cfg.focusId] = [];
  }
  App.state.customExercises[cfg.focusId].push({
    id: `custom-${Date.now().toString(36)}`,
    name,
    gearTag: (document.getElementById('newExGearInput').value || '').trim() || 'Custom',
    sets: parseInt(document.getElementById('newExSetsInput').value, 10) || 3,
    reps: (document.getElementById('newExRepsInput').value || '').trim(),
    sec: parseInt(document.getElementById('newExSecInput').value, 10) || 40,
    cue: (document.getElementById('newExCueInput').value || '').trim() || 'Move with smooth control and steady breathing.'
  });
  App.saveState();
  App.closeModal('addCustomExModal');
  App.renderAll();
  App.showToast(App.state.expressMode
    ? `Added "${name}" (turn off 10m Express to view all moves)`
    : `Added "${name}" to ${cfg.focus.short} ✓`);
};

// ---------------- GEAR & SETTINGS MODAL ----------------
App.openGearModal = function () {
  if (!App.isPrivateVisible()) {
    const det = document.getElementById('accessCodeDetails');
    if (det) det.open = false;
  }
  App.renderGearModalContents();
  App.openModal('gearModal');
};

App.renderGearModalContents = function () {
  const eqWrap = document.getElementById('gearTogglesGrid');
  if (eqWrap) {
    eqWrap.innerHTML = Object.values(App.EQUIPMENT).map(eq => {
      const checked = App.state.equipment[eq.id] !== false;
      const label = eq.id === 'kettlebell' ? `${App.state.kettlebellKg || 6} kg Kettlebell` : eq.label;
      return `<label class="flex items-center justify-between gap-2 p-2.5 rounded-xl border cursor-pointer transition ${
        checked
          ? 'bg-sage-500/10 border-sage-500/40 text-stone-900 dark:text-stone-100'
          : 'bg-stone-50 dark:bg-stone-950 border-stone-200 dark:border-stone-800 text-stone-400'
      }">
        <span class="flex items-center gap-2 text-xs font-semibold"><span>${eq.icon}</span><span>${App.escapeHtml(label)}</span></span>
        <input type="checkbox" ${checked ? 'checked' : ''} onchange="App.toggleEquipment('${eq.id}', this.checked)" class="rounded accent-sage-600">
      </label>`;
    }).join('');
  }

  const tm = App.state.treadmill;
  const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
  setVal('kbWeightInput', App.state.kettlebellKg || 6);
  setVal('tmUnitSelect', tm.unit || 'km/h');
  setVal('tmWalkSpeedInput', tm.walkSpeed);
  setVal('tmInclineWalkSpeedInput', tm.inclineWalkSpeed);
  setVal('tmInclineLevelInput', tm.inclineLevel);
  setVal('tmJogSpeedInput', tm.jogSpeed);

  // Workout & Water Reminders fields
  const rem = App.state.reminders || {};
  App.renderReminderModeButtons();
  setVal('remWorkStartInput', rem.workStartTime || '10:00');
  setVal('remHolidayStartInput', rem.holidayStartTime || '13:00');
  setVal('remEndTimeInput', rem.endTime || '21:00');

  const wTog = document.getElementById('remWorkoutToggle');
  if (wTog) wTog.checked = !!rem.workoutEnabled;
  setVal('remTime1Input', rem.defaultTime1 || '13:00');
  setVal('remTime2Input', rem.defaultTime2 != null ? rem.defaultTime2 : '21:00');

  const perDayEl = document.getElementById('remPerDayContainer');
  if (perDayEl) {
    const overrides = rem.perDayTimes || {};
    perDayEl.innerHTML = App.DAYS.map(d => {
      const val = overrides[d] || '';
      const isOff = val === 'off';
      const timeVal = isOff ? '' : val;
      return `<div class="flex items-center justify-between gap-2">
        <span class="w-9 font-semibold text-stone-600 dark:text-stone-300">${d}</span>
        <input id="remDayTime_${d}" type="time" value="${App.escapeHtml(timeVal)}" ${isOff ? 'disabled' : ''} class="flex-1 px-2 py-1 rounded-lg bg-white dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-[11px] disabled:opacity-40">
        <label class="inline-flex items-center gap-1 text-[10px] text-stone-500 cursor-pointer shrink-0">
          <input id="remDayOff_${d}" type="checkbox" ${isOff ? 'checked' : ''} onchange="App.toggleRemDayOff('${d}', this.checked)" class="rounded accent-rose-500">
          <span>Off</span>
        </label>
      </div>`;
    }).join('');
  }

  const hTog = document.getElementById('remWaterToggle');
  if (hTog) hTog.checked = !!rem.waterEnabled;
  setVal('waterCupInput', App.state.waterCupMl || 200);
  setVal('waterGoalInput', App.state.waterGoalMl || 2000);
  setVal('remWaterIntervalSelect', String(rem.waterIntervalMin || 120));
  const remFb = document.getElementById('remSaveFeedback');
  if (remFb) remFb.textContent = '';

  const priv = App.isPrivateVisible();
  document.getElementById('accessLockedView')?.classList.toggle('hidden', priv);
  document.getElementById('accessUnlockedView')?.classList.toggle('hidden', !priv);
  const fb = document.getElementById('accessCodeFeedback');
  if (fb) fb.textContent = '';
};

App.toggleRemDayOff = function (day, isOff) {
  const inp = document.getElementById(`remDayTime_${day}`);
  if (inp) {
    inp.disabled = !!isOff;
    if (isOff) inp.value = '';
  }
};

App.renderReminderModeButtons = function () {
  const mode = (App.state.reminders && App.state.reminders.scheduleMode) || 'work';
  const act = 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-sm font-semibold';
  const inact = 'text-stone-500 dark:text-stone-400 font-medium';
  const wBtn = document.getElementById('remModeWorkBtn');
  const hBtn = document.getElementById('remModeHolidayBtn');
  if (wBtn) wBtn.className = `px-2 py-1 rounded-md text-[11px] transition ${mode === 'work' ? act : inact}`;
  if (hBtn) hBtn.className = `px-2 py-1 rounded-md text-[11px] transition ${mode === 'holiday' ? act : inact}`;
};

App.setReminderScheduleMode = async function (mode) {
  if (!App.state.reminders) App.state.reminders = { ...App.DEFAULT_STATE.reminders, perDayTimes: {} };
  App.state.reminders.scheduleMode = mode === 'holiday' ? 'holiday' : 'work';
  App.saveState();
  App.renderReminderModeButtons();
  App.renderControls();
  if (App.syncNativeReminders) await App.syncNativeReminders(false);
  App.playPing();
  App.showToast(mode === 'holiday' ? '🌴 Holiday Mode: reminders start at 1pm' : '💼 Work Mode: 10am Mon–Fri, 1pm Sat–Sun');
};

App.saveReminderSettings = async function () {
  const isHHMM = s => typeof s === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(s);
  const workStart = document.getElementById('remWorkStartInput')?.value || '10:00';
  const holStart = document.getElementById('remHolidayStartInput')?.value || '13:00';
  const endTime = document.getElementById('remEndTimeInput')?.value || '21:00';
  const t1 = document.getElementById('remTime1Input')?.value || '13:00';
  const t2 = document.getElementById('remTime2Input')?.value || '';
  const perDayTimes = {};
  App.DAYS.forEach(d => {
    const isOff = !!document.getElementById(`remDayOff_${d}`)?.checked;
    const tv = document.getElementById(`remDayTime_${d}`)?.value || '';
    if (isOff) perDayTimes[d] = 'off';
    else if (isHHMM(tv)) perDayTimes[d] = tv;
  });

  const cupRaw = Number(document.getElementById('waterCupInput')?.value);
  const goalRaw = Number(document.getElementById('waterGoalInput')?.value);
  App.state.waterCupMl = Number.isFinite(cupRaw) ? Math.max(50, Math.min(1000, Math.round(cupRaw))) : 200;
  App.state.waterGoalMl = Number.isFinite(goalRaw) ? Math.max(400, Math.min(6000, Math.round(goalRaw))) : 2000;

  const wInt = Number(document.getElementById('remWaterIntervalSelect')?.value);

  App.state.reminders = {
    scheduleMode: (App.state.reminders && App.state.reminders.scheduleMode) || 'work',
    workStartTime: isHHMM(workStart) ? workStart : '10:00',
    holidayStartTime: isHHMM(holStart) ? holStart : '13:00',
    endTime: isHHMM(endTime) ? endTime : '21:00',
    workoutEnabled: !!document.getElementById('remWorkoutToggle')?.checked,
    defaultTime1: isHHMM(t1) ? t1 : '13:00',
    defaultTime2: isHHMM(t2) ? t2 : '',
    perDayTimes,
    waterEnabled: !!document.getElementById('remWaterToggle')?.checked,
    waterIntervalMin: [60, 90, 120].includes(wInt) ? wInt : 120
  };

  App.saveState();
  App.renderWaterCard();
  App.renderControls();
  if (App.syncNativeReminders) await App.syncNativeReminders(true);
  App.playPing();
  const fb = document.getElementById('remSaveFeedback');
  if (fb) {
    fb.textContent = 'Reminders saved ✓';
    setTimeout(() => { fb.textContent = ''; }, 2000);
  }
};

App.toggleEquipment = function (eqId, enabled) {
  App.state.equipment[eqId] = !!enabled;
  App.saveState();
  App.renderGearModalContents();
  App.renderAll();
};

App.saveTreadmillCalibration = function () {
  const clamp = (id, min, max, fb, stepDiv = 10) => {
    const n = Number(document.getElementById(id)?.value);
    return Number.isFinite(n) ? Math.max(min, Math.min(max, Math.round(n * stepDiv) / stepDiv)) : fb;
  };
  App.state.kettlebellKg = clamp('kbWeightInput', 1, 48, 6, 2);
  App.state.treadmill = {
    unit: document.getElementById('tmUnitSelect')?.value === 'mph' ? 'mph' : 'km/h',
    walkSpeed: clamp('tmWalkSpeedInput', 1, 12, 4.0),
    inclineWalkSpeed: clamp('tmInclineWalkSpeedInput', 1, 12, 4.5),
    inclineLevel: clamp('tmInclineLevelInput', 0, 12, 4),
    jogSpeed: clamp('tmJogSpeedInput', 1, 12, 6.0)
  };
  App.saveState();
  App.renderGearModalContents();
  App.renderAll();
  App.playPing();
  const status = document.getElementById('tmSaveFeedback');
  if (status) {
    status.textContent = 'Saved gear calibration ✓';
    setTimeout(() => { status.textContent = ''; }, 1800);
  }
};

App.submitAccessCode = function () {
  const input = document.getElementById('accessCodeInput');
  const fb = document.getElementById('accessCodeFeedback');
  const val = input ? input.value : '';
  if (App.unlockPrivateModule(val)) {
    if (input) input.value = '';
    App.playPing();
    App.renderGearModalContents();
    App.renderAll();
    if (fb) { fb.textContent = 'Access unlocked for this session.'; fb.className = 'text-[11px] font-medium text-sage-500'; }
  } else {
    if (fb) { fb.textContent = 'Code not recognized.'; fb.className = 'text-[11px] font-medium text-rose-500'; }
  }
};

App.handleLockNow = function () {
  App.lockPrivateModule();
  const det = document.getElementById('accessCodeDetails');
  if (det) det.open = false;
  App.closeTapLabModal();
  App.closePerfLabModal();

  const guidedOpen = !document.getElementById('guidedModal')?.classList.contains('hidden');
  if (guidedOpen && App.guided.queue.some(s => s.isPrivate)) {
    App.closeGuidedWorkout();
  }

  App.renderGearModalContents();
  App.renderAll();
};

App.submitNewPasscode = function () {
  const input = document.getElementById('newPasscodeInput');
  const fb = document.getElementById('accessCodeFeedback');
  const val = input ? input.value : '';
  if (App.updatePasscode(val)) {
    if (input) input.value = '';
    App.playPing();
    if (fb) { fb.textContent = 'Passcode updated ✓'; fb.className = 'text-[11px] font-medium text-sage-500'; }
  } else {
    if (fb) { fb.textContent = 'Use at least 3 characters.'; fb.className = 'text-[11px] font-medium text-rose-500'; }
  }
};

// ---------------- RENDERING ----------------
App.renderPrivateHeaderControls = function () {
  const priv = App.isPrivateVisible();
  document.getElementById('headerReflexLabBtn')?.classList.toggle('hidden', !priv);
  document.getElementById('headerLockPrivateBtn')?.classList.toggle('hidden', !priv);
  document.getElementById('headerPrivateDivider')?.classList.toggle('hidden', !priv);
};

App.renderBanners = function () {
  // 1. New Week Rollover Banner
  const rolloverEl = document.getElementById('weekRolloverBanner');
  if (rolloverEl) {
    const show = App.needsWeekRollover();
    rolloverEl.classList.toggle('hidden', !show);
    if (show) {
      const cnt = App.DAYS.filter(d => App.getDayCompletion(d).anySetDone).length;
      const txt = document.getElementById('weekRolloverText');
      if (txt) txt.textContent = `New week started! Archive last week (${cnt}/7 active days) & start fresh?`;
    }
  }

  // 2. Auto-Progression Level-Up Nudge Banner
  const lvlEl = document.getElementById('levelUpBanner');
  if (lvlEl) {
    const msg = App.getProgressionNudge();
    lvlEl.classList.toggle('hidden', !msg);
    if (msg) {
      const txt = document.getElementById('levelUpText');
      if (txt) txt.textContent = msg;
      const btn = document.getElementById('levelUpAcceptBtn');
      if (btn) btn.textContent = `Step Up to Lv.${App.state.level + 1}`;
    }
  }

  // 3. Weekly Backup Nudge (only if Gist auto-backup isn't connected)
  const bkEl = document.getElementById('backupReminderBanner');
  if (bkEl) {
    const now = Date.now();
    const sevenDaysMs = 7 * 86400000;
    const recentlyDismissed = App.state.backupReminderDismissedAt && (now - App.state.backupReminderDismissedAt) < sevenDaysMs;
    const recentlyBackedUp = App.state.lastBackupAt && (now - App.state.lastBackupAt) < sevenDaysMs;
    const hasMeaningfulProgress = App.state.history.length > 0 || Object.keys(App.state.activityDates || {}).length >= 5;
    const showBackupNudge = !App.hasCloudSync() && !recentlyDismissed && !recentlyBackedUp && (App._promptBackupNow || hasMeaningfulProgress);
    bkEl.classList.toggle('hidden', !showBackupNudge);
  }
};

App.dismissBackupReminder = function () {
  App._promptBackupNow = false;
  App.state.backupReminderDismissedAt = Date.now();
  App.saveState();
  App.renderBanners();
};

App.renderControls = function () {
  const activePill = 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-sm font-semibold';
  const inactivePill = 'text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200 font-medium';

  const activeGearCount = Object.values(App.state.equipment).filter(Boolean).length;
  const modeBadge = document.getElementById('modeBadge');
  if (modeBadge) modeBadge.textContent = `${activeGearCount}/6 Gear Active`;

  [1, 2, 3].forEach(l => {
    const btn = document.getElementById(`btnLevel${l}`);
    if (btn) btn.className = `flex-1 px-2 py-1.5 rounded-lg text-xs whitespace-nowrap transition ${App.state.level === l ? activePill : inactivePill}`;
  });

  // Header Level + Active Low Energy / Holiday flags (Option B)
  const lvEl = document.getElementById('headerLevelLabel');
  if (lvEl) lvEl.textContent = `Lv.${App.state.level}`;
  const flagsEl = document.getElementById('headerStatusFlags');
  if (flagsEl) {
    const flags = [];
    if (App.state.readiness === 'tired') flags.push('🪫 Low');
    if (App.state.reminders && App.state.reminders.scheduleMode === 'holiday') flags.push('🌴 Holiday');
    if (flags.length) {
      flagsEl.textContent = `• ${flags.join(' • ')}`;
      flagsEl.classList.remove('hidden');
    } else {
      flagsEl.classList.add('hidden');
    }
  }
};

App.renderReadiness = function () {
  const isTired = App.state.readiness === 'tired';
  const mainBtn = document.getElementById('mainEnergyBtn');
  if (mainBtn) {
    mainBtn.innerHTML = isTired ? '<span>🪫</span><span>Low</span>' : '<span>🔋</span><span>Fresh</span>';
    mainBtn.className = `flex-1 inline-flex justify-center px-2.5 py-2 rounded-xl text-xs font-semibold border transition items-center gap-1 ${
      isTired
        ? 'bg-amber-600 text-white border-amber-600 shadow-sm'
        : 'bg-sage-500/15 hover:bg-sage-500/25 border-sage-500/35 text-sage-700 dark:text-sage-300'
    }`;
  }

  const freshBtn = document.getElementById('readinessFreshBtn');
  const tiredBtn = document.getElementById('readinessTiredBtn');
  if (freshBtn) {
    freshBtn.className = `px-2.5 py-1 rounded-lg text-[11px] border transition ${
      !isTired
        ? 'bg-sage-600 text-white border-sage-600 font-semibold'
        : 'bg-white dark:bg-stone-950 text-stone-600 dark:text-stone-300 border-stone-200 dark:border-stone-800 font-medium'
    }`;
  }
  if (tiredBtn) {
    tiredBtn.className = `px-2.5 py-1 rounded-lg text-[11px] border transition ${
      isTired
        ? 'bg-amber-600 text-white border-amber-600 font-semibold'
        : 'bg-white dark:bg-stone-950 text-stone-600 dark:text-stone-300 border-stone-200 dark:border-stone-800 font-medium'
    }`;
  }

  const banner = document.getElementById('readinessHintBanner');
  if (banner) {
    if (isTired) {
      banner.textContent = 'Low Energy Mode: Sets trimmed by 1 today (~10–12 min) so you keep momentum without burning out.';
      banner.classList.remove('hidden');
    } else {
      banner.classList.add('hidden');
    }
  }
};

App.renderDayTabs = function () {
  const container = document.getElementById('dayTabsContainer');
  const today = App.getTodayDayName();
  let activeDays = 0;

  container.innerHTML = App.DAYS.map(day => {
    const cfg = App.getDayConfig(day);
    const comp = App.getDayCompletion(day);
    if (comp.anySetDone) activeDays++;
    const isSel = App.state.activeDay === day;
    const isToday = day === today;
    return `<button onclick="App.selectDay('${day}')" class="relative px-1 sm:px-2.5 py-1.5 rounded-xl text-xs border transition flex flex-col items-center sm:items-start sm:min-w-[68px] ${
      isSel
        ? 'bg-sage-600 text-white border-sage-600 shadow-sm'
        : isToday
          ? 'bg-white dark:bg-stone-900 border-sage-500/80 text-stone-800 dark:text-stone-100 shadow-sm'
          : 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-800 text-stone-700 dark:text-stone-300 hover:border-sage-500/50'
    }">
      <span class="w-full flex items-center justify-center sm:justify-between gap-0.5 font-bold text-[11px] sm:text-xs">
        <span class="flex items-center gap-1">${day}${isToday ? `<span class="hidden sm:inline text-[8px] uppercase tracking-wider px-1 rounded ${isSel ? 'bg-white/20 text-white' : 'bg-sage-500/20 text-sage-700 dark:text-sage-300'}">Now</span>` : ''}</span>
        ${comp.allDone ? '<span class="hidden sm:inline text-[11px]">✓</span>' : comp.anySetDone ? `<span class="hidden sm:inline text-[9px] font-bold ${isSel ? 'text-white/90' : 'text-sage-500'}">${comp.completedSetsCount}/${comp.totalSetsCount}</span>` : ''}
      </span>
      <span class="sm:hidden text-[11px] leading-none mt-0.5">${comp.allDone ? '✓' : cfg.focus.icon}</span>
      <span class="hidden sm:block text-[10px] truncate max-w-[74px] ${isSel ? 'text-white/85' : 'text-stone-400'}">${cfg.focus.short}${cfg.isFocusOverridden ? '*' : ''}</span>
      ${isToday && !isSel ? '<span class="sm:hidden w-1 h-1 rounded-full bg-sage-500 mt-0.5"></span>' : ''}
    </button>`;
  }).join('');

  document.getElementById('activeDaysCount').textContent = `${activeDays}/7`;
  document.getElementById('weekStreakCount').textContent = `${App.state.streak}w`;
  document.getElementById('archivedWeeksBadge').textContent = App.state.history.length;
};

App.renderExercises = function () {
  const day = App.state.activeDay;
  const cfg = App.getDayConfig(day);
  const exercises = App.getDayExercises(day);
  const estMin = App.estimateDayMinutes(day);
  const comp = App.getDayCompletion(day);

  document.getElementById('dayFocusTitle').textContent = `${day} • ${cfg.focus.name}`;
  document.getElementById('dayEstDurationBadge').textContent = `⏱️ ~${estMin} min`;

  const focusSel = document.getElementById('dayFocusOverrideSelect');
  if (focusSel) {
    const privOpen = App.isPrivateVisible();
    focusSel.innerHTML = App.FOCUS_ORDER.map(id => {
      const f = App.FOCUSES[id];
      const prefix = (f.privateModule && !privOpen) ? '🔒' : f.icon;
      return `<option value="${id}" ${id === cfg.focusId ? 'selected' : ''}>${prefix} ${f.name}</option>`;
    }).join('');
  }

  const dayHasSwap = Object.keys(App.state.dayVariantSwaps || {}).some(k => k.startsWith(`${day}:`));
  const resetDayBtn = document.getElementById('dayOverrideResetBtn');
  if (resetDayBtn) resetDayBtn.classList.toggle('hidden', !(cfg.isFocusOverridden || dayHasSwap));

  // Day Completion Banner + Tomorrow Preview + 1-Tap RPE Checkout
  const doneBanner = document.getElementById('dayCompleteBanner');
  if (doneBanner) {
    if (comp.allDone) {
      const nextDay = App.DAYS[(App.DAYS.indexOf(day) + 1) % 7];
      const nextCfg = App.getDayConfig(nextDay);
      const nextMin = App.estimateDayMinutes(nextDay);
      document.getElementById('dayCompleteNextText').textContent =
        `${day} Complete! Tomorrow (${nextDay}): ${nextCfg.focus.icon} ${nextCfg.focus.name} (~${nextMin} min)`;
      doneBanner.classList.remove('hidden');
    } else {
      doneBanner.classList.add('hidden');
    }
  }

  const html = exercises.map(ex => {
    const v = App.resolveVariant(ex, day);
    const totalSets = App.getTargetSets(ex, day);
    const targetSec = App.getTargetSec(ex, day);
    const repMode = App.isRepModeFor(ex, day);
    const targetReps = App.getTargetReps(ex, day);
    const setsArr = App.getSetArray(day, ex.id, totalSets);
    const isDone = setsArr.length > 0 && setsArr.every(Boolean);
    const lastPerf = (App.state.lastPerformance && App.state.lastPerformance[ex.id]) || '';

    const durLabel = App.formatShortDur(targetSec);
    const volLabel = targetReps ? `${totalSets} × ${durLabel} · ~${targetReps}` : `${totalSets} × ${durLabel}`;
    const cadenceTag = !targetReps
      ? (v.breathCue ? ' • 4–6 breath' : v.subPhases ? ' • live intervals' : v.pacerBpm ? ` • ${v.pacerBpm} BPM` : '')
      : '';

    const gearPill = v.gearTag
      ? `<span class="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-stone-200/80 dark:bg-stone-800 text-stone-700 dark:text-stone-300">${App.escapeHtml(v.gearTag)}</span>`
      : '';
    const swapPill = v.mode === 'bed'
      ? `<span class="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-sky-500/15 text-sky-700 dark:text-sky-300 border border-sky-500/30">🛏️ In Bed</span>`
      : v.manualSwapped
        ? `<span class="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-violet-500/15 text-violet-700 dark:text-violet-300 border border-violet-500/30">Alt Move</span>`
        : v.swappedForGear
          ? `<span class="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">Gear Swap</span>`
          : '';
    const finPill = ex.isFinisher
      ? `<span class="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30">Finisher</span>`
      : '';

    // Primary action button opens the full-screen Player for JUST this one exercise immediately
    const playLabel = v.breathCue ? `▶ 🌬️ ${durLabel}` : `▶ Play · ${durLabel}`;
    let primaryBtn = `<button onclick="App.openGuidedWorkout('${ex.id}')" class="px-3 py-1.5 rounded-lg text-[11px] font-bold bg-sage-600 hover:bg-sage-500 text-white transition shadow-sm" title="Start just this exercise in full-screen player">${playLabel}</button>`;
    let extraLogBtn = '';
    if (v.tool === 'tapLab' && App.isPrivateVisible()) {
      primaryBtn = `<button onclick="App.openTapLabModal('${ex.id}', ${targetSec}, '${day}')" class="px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-amber-600 hover:bg-amber-500 text-white transition shadow-sm">⚡ ${durLabel} Lab</button>`;
    } else if (v.tool === 'pacer') {
      primaryBtn = `<button onclick="App.openPerfLabModal('rhythm', '${ex.id}', ${targetSec}, ${v.pacerBpm || 120}, ${!!v.pacerRamp}, null, '${day}')" class="px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-sky-600 hover:bg-sky-500 text-white transition shadow-sm">🎵 ${durLabel} Pacer</button>`;
    } else if (v.tool === 'cardio' && ['boxing', 'treadmill', 'cycle-legs', 'cycle-arms'].includes(v.cardioType)) {
      const icon = v.cardioType === 'boxing' ? '🥊' : v.cardioType === 'treadmill' ? '🏃' : '🚴';
      extraLogBtn = `<button onclick="App.openQuickScoreModal('${ex.id}', '${day}')" class="px-2 py-1 rounded-lg text-[11px] font-medium bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30 transition">${icon} Score</button>`;
    }

    const swapBtn = v.canSwap
      ? `<button onclick="App.openSwapModal('${ex.id}')" class="px-2 py-1 rounded-lg text-[11px] text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-200/60 dark:hover:bg-stone-800 transition" title="Swap to another out-of-bed or in-bed move">↻ Swap</button>`
      : '';

    const setPills = setsArr.map((checked, idx) => {
      const sideTag = ex.unilateral ? ` (${idx % 2 === 0 ? 'L' : 'R'})` : '';
      const pillLabel = totalSets === 1 ? (checked ? 'Done ✓' : 'Mark Done') : `Set ${idx + 1}${sideTag}${checked ? ' ✓' : ''}`;
      return `<button onclick="App.toggleSet('${ex.id}', ${idx}, ${totalSets})" class="px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition ${
        checked
          ? 'bg-sage-600 text-white border-sage-600'
          : 'bg-white dark:bg-stone-950 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-800 hover:border-sage-500/50'
      }">${pillLabel}</button>`;
    }).join('');

    const memoryLine = [
      lastPerf ? `Last: ${App.escapeHtml(lastPerf)}` : '',
      v.personalNote ? `Note: ${App.escapeHtml(v.personalNote)}` : ''
    ].filter(Boolean).join(' • ');

    const formattedCue = App.escapeHtml(App.formatCue(v.cue));
    const formattedSteps = (v.steps || []).map(s => `<li>${App.escapeHtml(App.formatCue(s))}</li>`).join('');

    return `<div class="p-3.5 sm:p-4 rounded-xl border transition space-y-2 ${
      isDone
        ? 'bg-sage-500/10 border-sage-500/40'
        : ex.isFinisher
          ? 'bg-rose-500/[0.04] dark:bg-rose-950/20 border-rose-500/25'
          : 'bg-stone-50/80 dark:bg-stone-950/70 border-stone-200 dark:border-stone-800'
    }">
      <div class="flex items-start justify-between gap-2.5">
        <div class="min-w-0 space-y-1">
          <div class="flex flex-wrap items-center gap-1.5">
            ${finPill}
            <h3 class="text-sm font-bold leading-snug ${isDone ? 'line-through text-stone-400' : 'text-stone-900 dark:text-stone-100'}">${App.escapeHtml(v.name)}</h3>
          </div>
          <div class="flex flex-wrap items-center gap-1.5 text-[11px]">
            ${gearPill}
            <span class="font-semibold text-sage-600 dark:text-sage-400">${App.escapeHtml(volLabel)}${App.escapeHtml(cadenceTag)}</span>
            ${swapPill}
            ${memoryLine ? `<span class="px-1.5 py-0.5 rounded bg-stone-200/60 dark:bg-stone-800/80 text-stone-600 dark:text-stone-300 text-[10px] font-medium">${memoryLine}</span>` : ''}
          </div>
        </div>
        <div class="shrink-0">${primaryBtn}</div>
      </div>

      <p class="text-xs leading-relaxed text-stone-600 dark:text-stone-300">${formattedCue}</p>

      <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-stone-200/70 dark:border-stone-800/70">
        <div class="flex flex-wrap items-center gap-1.5">${setPills}</div>
        <div class="flex items-center gap-1">${extraLogBtn}${swapBtn}</div>
      </div>

      <details class="text-[11px] text-stone-500 dark:text-stone-400">
        <summary class="cursor-pointer hover:text-sage-500 select-none font-medium">Form guide &amp; tips</summary>
        <div class="mt-2 p-2.5 rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-1.5">
          ${App.DIAGRAMS[v.diagram] || ''}
          <ul class="list-disc pl-4 space-y-1 text-stone-600 dark:text-stone-300">${formattedSteps}</ul>
        </div>
      </details>
    </div>`;
  }).join('');

  document.getElementById('exerciseListContainer').innerHTML = html;

  const pct = comp.totalSetsCount ? Math.round((comp.completedSetsCount / comp.totalSetsCount) * 100) : 0;
  document.getElementById('dayProgressText').textContent = `${comp.completedSetsCount}/${comp.totalSetsCount} sets (${comp.completedEx}/${comp.totalEx} moves)`;
  document.getElementById('dayProgressBar').style.width = `${pct}%`;
};

// Notes & Optional Feel Check-In
App.setNoteScope = function (scope) { App.state.noteScope = scope; App.saveState(); App.renderNotes(); };

App.renderNotesRpeState = function () {
  const todayIso = App.getIsoDate();
  const todayStr = new Date().toLocaleDateString();
  const day = App.state.activeDay;
  const saved = (App.state.sessionLogs || []).find(s => s && (s.isoDate === todayIso || s.date === todayStr) && s.day === day);
  const current = saved ? saved.rpe : '';
  const map = { easy: 'noteRpeEasyBtn', right: 'noteRpeRightBtn', tough: 'noteRpeToughBtn' };
  Object.entries(map).forEach(([key, btnId]) => {
    const btn = document.getElementById(btnId);
    if (!btn) return;
    const isSel = current === key;
    btn.className = `px-2.5 py-1 rounded-lg border font-semibold transition ${
      isSel
        ? 'bg-sage-600 text-white border-sage-600'
        : 'bg-stone-50 dark:bg-stone-950 border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:border-sage-500'
    }`;
  });
};

App.renderNotes = function () {
  const isDaily = App.state.noteScope === 'daily';
  document.getElementById('noteTabDaily').className = `px-2.5 py-1 rounded-md text-[11px] transition ${isDaily ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-sm font-semibold' : 'text-stone-500 font-medium'}`;
  document.getElementById('noteTabWeekly').className = `px-2.5 py-1 rounded-md text-[11px] transition ${!isDaily ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-sm font-semibold' : 'text-stone-500 font-medium'}`;
  document.getElementById('trainingNotesTextarea').value = isDaily
    ? (App.state.dailyNotes[App.state.activeDay] || '')
    : (App.state.weeklyNote || '');
  App.renderNotesRpeState();
};

App._noteSavedTimer = null;
App.handleNoteInput = function () {
  const val = document.getElementById('trainingNotesTextarea').value;
  if (App.state.noteScope === 'daily') {
    App.state.dailyNotes[App.state.activeDay] = val;
    if (!App.state.noteHistory) App.state.noteHistory = {};
    const isoForDay = App.getIsoDateForDay(App.state.activeDay);
    if (val.trim()) App.state.noteHistory[isoForDay] = val;
    else delete App.state.noteHistory[isoForDay];
  } else {
    App.state.weeklyNote = val;
  }
  App.saveState();
  const badge = document.getElementById('noteSavedStatus');
  if (badge) {
    badge.textContent = 'Saved ✓';
    badge.className = 'text-[10px] text-sage-500 font-medium';
    clearTimeout(App._noteSavedTimer);
    App._noteSavedTimer = setTimeout(() => {
      badge.textContent = 'Auto-saved';
      badge.className = 'text-[10px] text-stone-400';
    }, 1400);
  }
};

// ---------------- UNIFIED CLEAR HISTORY (Today / This Week / All History + 2-Step Confirmation) ----------------
App._pendingClearScope = null;

App.openClearHistoryModal = function () {
  App._pendingClearScope = null;
  document.getElementById('clearHistoryChoices')?.classList.remove('hidden');
  document.getElementById('clearHistoryConfirmBox')?.classList.add('hidden');
  App.openModal('clearHistoryModal');
};

App.selectClearHistoryScope = function (scope) {
  App._pendingClearScope = scope;
  const msgs = {
    today: `Are you sure? This will clear today's (${App.getTodayDayName()}) checkmarks, heatmap, effort rating, water, and today's logs — and update your cloud backup.`,
    week: 'Are you sure? This will clear Mon–Sun checkmarks, swaps, and all logs from this week — and update your cloud backup.',
    all: 'Are you sure? This will clear ALL workout history, heatmap, scores, water logs, and streak (your Settings, Gear, Reminders & GitHub Gist stay connected).'
  };
  const desc = document.getElementById('clearHistoryConfirmDesc');
  if (desc) desc.textContent = msgs[scope] || 'Are you sure?';
  document.getElementById('clearHistoryChoices')?.classList.add('hidden');
  document.getElementById('clearHistoryConfirmBox')?.classList.remove('hidden');
};

App.cancelClearHistoryConfirm = function () {
  App._pendingClearScope = null;
  document.getElementById('clearHistoryChoices')?.classList.remove('hidden');
  document.getElementById('clearHistoryConfirmBox')?.classList.add('hidden');
};

App.executeClearHistory = function () {
  const scope = App._pendingClearScope;
  if (!scope) return;
  const prevStateJson = JSON.stringify(App.state);
  const todayIso = App.getIsoDate();
  const todayStr = new Date().toLocaleDateString();
  const todayDay = App.getTodayDayName();
  const weekStartIso = App.state.weekStartDate || App.getCurrentWeekStartIso();

  let toastMsg = 'History cleared';
  if (scope === 'today') {
    toastMsg = `Cleared today's (${todayDay}) logs`;
    const prefix = `${todayDay}:`;
    Object.keys(App.state.completedSets || {}).forEach(k => { if (k.startsWith(prefix)) delete App.state.completedSets[k]; });
    if (App.state.activityDates) delete App.state.activityDates[todayIso];
    if (App.state.waterLogs) delete App.state.waterLogs[todayIso];
    App.state.setHistory = (App.state.setHistory || []).filter(s => s && s.date !== todayIso);
    App.state.sessionLogs = (App.state.sessionLogs || []).filter(s => s && s.isoDate !== todayIso && s.date !== todayStr);
    App.state.cardioLogs = (App.state.cardioLogs || []).filter(c => c && c.isoDate !== todayIso && c.date !== todayStr);
    App.state.holdPrs = (App.state.holdPrs || []).filter(h => h && h.isoDate !== todayIso && h.date !== todayStr);
    App.state.tapHistory = (App.state.tapHistory || []).filter(t => t && t.isoDate !== todayIso && t.date !== todayStr);
  } else if (scope === 'week') {
    toastMsg = 'Cleared this week’s logs';
    const weekLocaleDates = new Set();
    const [wy, wm, wd] = weekStartIso.split('-').map(Number);
    for (let i = 0; i < 7; i++) {
      weekLocaleDates.add(new Date(wy, (wm || 1) - 1, (wd || 1) + i).toLocaleDateString());
    }
    const isFromThisWeek = entry => {
      if (!entry) return false;
      if (entry.isoDate) return entry.isoDate >= weekStartIso;
      return weekLocaleDates.has(entry.date);
    };
    App.state.completedSets = {};
    App.state.dayVariantSwaps = {};
    Object.keys(App.state.activityDates || {}).forEach(iso => { if (iso >= weekStartIso) delete App.state.activityDates[iso]; });
    Object.keys(App.state.waterLogs || {}).forEach(iso => { if (iso >= weekStartIso) delete App.state.waterLogs[iso]; });
    App.state.setHistory = (App.state.setHistory || []).filter(s => s && s.date < weekStartIso);
    App.state.sessionLogs = (App.state.sessionLogs || []).filter(s => !isFromThisWeek(s));
    App.state.cardioLogs = (App.state.cardioLogs || []).filter(c => !isFromThisWeek(c));
    App.state.holdPrs = (App.state.holdPrs || []).filter(h => !isFromThisWeek(h));
    App.state.tapHistory = (App.state.tapHistory || []).filter(t => !isFromThisWeek(t));
  } else if (scope === 'all') {
    toastMsg = 'All workout history cleared';
    App.state.completedSets = {};
    App.state.dayVariantSwaps = {};
    App.state.activityDates = {};
    App.state.waterLogs = {};
    App.state.setHistory = [];
    App.state.sessionLogs = [];
    App.state.cardioLogs = [];
    App.state.holdPrs = [];
    App.state.tapHistory = [];
    App.state.history = [];
    App.state.streak = 0;
    App.state.lastPerformance = {};
    App.state.dailyNotes = {};
    App.state.noteHistory = {};
    App.state.weeklyNote = '';
  }

  App.saveState();
  if (App.pushGistSyncNow && App.hasCloudSync()) App.pushGistSyncNow(true);
  if (App.syncNativeReminders) App.syncNativeReminders(false);
  App.closeModal('clearHistoryModal');
  App.renderAll();
  App.showToast(toastMsg, () => {
    try {
      App.state = App.sanitizeImportedState(JSON.parse(prevStateJson));
      App.saveState();
      if (App.pushGistSyncNow && App.hasCloudSync()) App.pushGistSyncNow(true);
      if (App.syncNativeReminders) App.syncNativeReminders(false);
      App.renderAll();
    } catch (e) {}
  });
};

App.openArchiveModal = function () {
  const activeCount = App.DAYS.filter(d => App.getDayCompletion(d).anySetDone).length;
  document.getElementById('archiveStatsSummary').textContent =
    `Active Days Completed: ${activeCount} / 7 • Current Streak: ${App.state.streak} Week(s)`;
  App.openModal('archiveModal');
};

App.confirmArchiveWeek = function () {
  const prevSnapshot = {
    streak: App.state.streak,
    history: App.state.history.slice(),
    completedSets: JSON.parse(JSON.stringify(App.state.completedSets)),
    dayVariantSwaps: JSON.parse(JSON.stringify(App.state.dayVariantSwaps || {})),
    weekStartDate: App.state.weekStartDate,
    promptBackupNow: !!App._promptBackupNow,
    backupReminderDismissedAt: App.state.backupReminderDismissedAt
  };
  const activeCount = App.DAYS.filter(d => App.getDayCompletion(d).anySetDone).length;
  App.state.streak++;
  App.state.history.unshift({
    date: new Date().toLocaleDateString(),
    isoDate: App.getIsoDate(),
    activeDays: activeCount,
    level: App.state.level,
    preset: App.getEffectivePreset().name,
    note: document.getElementById('archiveSummaryNote').value.trim() || App.state.weeklyNote || ''
  });
  if (document.getElementById('archiveResetCheck').checked) {
    App.state.completedSets = {};
    App.state.dayVariantSwaps = {};
  }
  App.state.weekStartDate = App.getCurrentWeekStartIso();
  document.getElementById('archiveSummaryNote').value = '';
  if (!App.hasCloudSync()) {
    App._promptBackupNow = true;
    App.state.backupReminderDismissedAt = 0;
  }
  App.saveState();
  App.closeModal('archiveModal');
  App.renderAll();
  App.playChime();
  App.showToast('Week archived to History ✓', () => {
    App.state.streak = prevSnapshot.streak;
    App.state.history = prevSnapshot.history;
    App.state.completedSets = prevSnapshot.completedSets;
    App.state.dayVariantSwaps = prevSnapshot.dayVariantSwaps;
    App.state.weekStartDate = prevSnapshot.weekStartDate;
    App._promptBackupNow = prevSnapshot.promptBackupNow;
    App.state.backupReminderDismissedAt = prevSnapshot.backupReminderDismissedAt;
    App.saveState();
    App.renderAll();
  });
};

App.openHistoryModal = function () {
  const esc = App.escapeHtml;
  const priv = App.isPrivateVisible();
  document.getElementById('historyListContainer').innerHTML = App.state.history.length
    ? App.state.history.map((h, i) => {
        const presetStr = (!priv && /grip|dexterity/i.test(String(h.preset || ''))) ? 'Balanced Home Fitness' : (h.preset || '');
        return `<div class="p-3 rounded-xl bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-xs">
          <div class="flex justify-between font-bold">
            <span>Week #${App.state.history.length - i} (${esc(h.date)})</span>
            <span class="text-sage-500">${esc(h.activeDays)}/7 Days • Lv.${esc(h.level)}</span>
          </div>
          ${presetStr ? `<div class="text-[11px] text-stone-500 mt-0.5">${esc(presetStr)}</div>` : ''}
          ${h.note ? `<div class="text-stone-400 mt-1">${esc(h.note)}</div>` : ''}
        </div>`;
      }).join('')
    : '<div class="text-xs text-stone-400 py-4 text-center">No archived weeks yet.</div>';
  App.openModal('historyModal');
};

App.renderAll = function () {
  App.renderPrivateHeaderControls();
  App.renderBanners();
  App.renderControls();
  App.renderReadiness();
  App.renderDayTabs();
  App.renderExercises();
  App.renderWaterCard();
  App.renderNotes();
  App.updateSyncBadge();
};

// Close top-most open overlay (used by Escape key & Pixel hardware swipe-back)
App.closeTopOpenOverlay = function () {
  const openDropdown = ['headerMoreMenu', 'dayActionsMenu'].some(id => !document.getElementById(id)?.classList.contains('hidden'));
  if (openDropdown) {
    App.closeAllDropdowns();
    return true;
  }
  if (!document.getElementById('guidedModal')?.classList.contains('hidden')) {
    App.closeGuidedWorkout();
    return true;
  }
  if (!document.getElementById('tapLabModal')?.classList.contains('hidden')) {
    App.closeTapLabModal();
    return true;
  }
  if (!document.getElementById('historyDetailModal')?.classList.contains('hidden')) {
    App.closeModal('historyDetailModal');
    return true;
  }
  if (!document.getElementById('addPastModal')?.classList.contains('hidden')) {
    App.closeModal('addPastModal');
    return true;
  }
  if (!document.getElementById('perfLabModal')?.classList.contains('hidden')) {
    App.closePerfLabModal();
    return true;
  }
  if (!document.getElementById('passcodePromptModal')?.classList.contains('hidden')) {
    App.cancelPasscodePrompt();
    return true;
  }
  const simpleModals = ['clearHistoryModal', 'swapModal', 'quickScoreModal', 'quickBoostModal', 'archiveModal', 'historyModal', 'gearModal', 'addCustomExModal', 'syncModal'];
  for (const id of simpleModals) {
    if (!document.getElementById(id)?.classList.contains('hidden')) {
      App.closeModal(id);
      return true;
    }
  }
  return false;
};

// Clean Escape-to-close handler
document.addEventListener('keydown', e => {
  if (e.code === 'Escape') App.closeTopOpenOverlay();
});

// PWA Manifest, Icon & Offline Service Worker
App.initPWA = function () {
  try {
    const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="112" fill="#131514"/><path d="M276 88L128 288h116l-28 136 168-200H268z" fill="#6f8e76"/></svg>`;
    const iconUrl = 'data:image/svg+xml;base64,' + btoa(iconSvg);
    const appleIcon = document.getElementById('dynamicAppleIcon');
    if (appleIcon) appleIcon.href = iconUrl;
    const startUrl = location.protocol.startsWith('http') ? new URL('./', location.href).href : location.href;
    const manifest = {
      name: 'Home Fitness & Stamina Tracker',
      short_name: 'Fitness',
      start_url: startUrl,
      display: 'standalone',
      background_color: '#131514',
      theme_color: '#131514',
      icons: [{ src: iconUrl, sizes: '512x512', type: 'image/svg+xml', purpose: 'any maskable' }]
    };
    const manifestLink = document.getElementById('dynamicManifestLink');
    if (manifestLink) manifestLink.href = 'data:application/manifest+json;charset=utf-8,' + encodeURIComponent(JSON.stringify(manifest));

    const isRemoteOrWeb = !App.isNativeAndroid || !App.isNativeAndroid() || location.hostname !== 'localhost';
    if (isRemoteOrWeb && 'serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  } catch (e) {}
};

App.renderVersionBadge = function () {
  const mode = (App.isNativeAndroid && App.isNativeAndroid()) ? 'Android Live' : 'Web';
  const label = `${App.APP_VERSION || 'v2.6'} · ${mode}`;
  const m = document.getElementById('menuVersionLabel');
  if (m) m.textContent = label;
  const f = document.getElementById('footerVersionLabel');
  if (f) f.textContent = label;
};

App.forceAppRefresh = async function () {
  App.closeAllDropdowns();
  if (App.showToast) App.showToast('Checking for latest version...');
  try {
    if ('caches' in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map(k => caches.delete(k)));
    }
    if ('serviceWorker' in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map(r => r.update()));
    }
  } catch (e) {}
  location.reload();
};

App._lastActiveIsoDate = '';

// Daily rollover: auto-reset Low Energy -> Fresh & clear In-Bed swaps each new morning (keeps all logs intact!)
App.performNewDayRolloverIfNeeded = function () {
  const todayIso = App.getIsoDate();
  if (App.state.lastActiveDate !== todayIso) {
    App.state.lastActiveDate = todayIso;
    App.state.readiness = 'fresh';
    // Clear any in-bed swaps so every new day opens on normal Out-of-Bed workouts
    if (App.state.dayVariantSwaps && typeof App.state.dayVariantSwaps === 'object') {
      Object.entries({ ...App.state.dayVariantSwaps }).forEach(([key, swapIdx]) => {
        const [d, exId] = key.split(':');
        const ex = d && exId ? App.getDayExercises(d, true).find(e => e.id === exId) : null;
        if (ex) {
          const compat = App.getCompatibleVariants(ex);
          const v = compat[swapIdx % compat.length];
          if (v && v.mode === 'bed') delete App.state.dayVariantSwaps[key];
        }
      });
    }
    try { localStorage.setItem(App.STORAGE_KEY, JSON.stringify(App.state)); } catch (e) {}
  }
  App._lastActiveIsoDate = todayIso;
  App.state.activeDay = App.getTodayDayName();
  if (App.state.readiness === 'tight') App.state.readiness = 'fresh';
};

// Auto-switch to Today & run daily resets whenever the app is resumed on a new calendar day
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    const todayIso = App.getIsoDate();
    if (App._lastActiveIsoDate && todayIso !== App._lastActiveIsoDate) {
      App.performNewDayRolloverIfNeeded();
      App.syncWeekStartIfClean();
      App.renderAll();
      if (App.syncNativeReminders) App.syncNativeReminders(false);
    }
  }
});

// Bootstrap on DOM Ready
App.init = function () {
  App.initPWA();
  if (App.initNativeAndroid) App.initNativeAndroid();
  App.renderVersionBadge();
  App.syncWeekStartIfClean();
  App.performNewDayRolloverIfNeeded();
  App.applyTheme();
  App.syncAudioControlsUI();
  App.renderAll();
  if (App.state.gistToken && App.state.gistId) App.pullGistSyncNow(true);
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', App.init);
} else {
  App.init();
}
