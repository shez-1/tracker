// Main UI Controller: Decluttered Header/Menus, Collapsible Setup, Express Mode, Customizer, Undo Toast, RPE Checkout & PWA
window.App = window.App || {};

App.ALL_MODALS = [
  'confirmModal', 'archiveModal', 'historyModal', 'prepModal', 'gearModal',
  'customizeExModal', 'addCustomExModal',
  'guidedModal', 'perfLabModal', 'tapLabModal', 'syncModal', 'shortcutsModal'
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

App.toggleSetupPanel = function () {
  App.state.setupExpanded = !App.state.setupExpanded;
  App.saveState();
  App.renderControls();
};

App.setMode = function (m) { App.state.mode = m; App.saveState(); App.renderAll(); };
App.setStrengthStyle = function (s) { App.state.strengthStyle = s; App.saveState(); App.renderAll(); };
App.setLevel = function (l) { App.state.level = l; App.updatePresetsForLevel(); App.saveState(); App.renderAll(); };

App.toggleExpressMode = function () {
  App.state.expressMode = !App.state.expressMode;
  App.updatePresetsForLevel();
  App.saveState();
  App.renderAll();
  App.showToast(App.state.expressMode ? '⚡ 10-Min Express Mode on' : 'Full session mode restored');
};

App.toggleIncludeWarmup = function (val) {
  App.state.includeWarmup = !!val;
  App.saveState();
  App.renderExercises();
};

App.setReadiness = function (r) {
  App.state.readiness = r;
  App.saveState();
  App.renderAll();
};

App.selectDay = function (d) { App.state.activeDay = d; App.saveState(); App.renderAll(); };
App.jumpToToday = function () { App.selectDay(App.getTodayDayName()); };

App.scrollToTimer = function () {
  const det = document.getElementById('customTimerDetails');
  if (det) det.open = true;
  document.getElementById('timerCardSection')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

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
    App.updatePresetsForLevel();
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

App.swapExerciseVariant = function (exId) {
  const day = App.state.activeDay;
  const ex = App.getDayExercises(day).find(e => e.id === exId);
  if (!ex) return;
  const compat = App.getCompatibleVariants(ex);
  if (compat.length <= 1) return;
  const key = App.getSetKey(day, exId);
  const prev = (App.state.dayVariantSwaps && Number.isInteger(App.state.dayVariantSwaps[key])) ? App.state.dayVariantSwaps[key] : 0;
  const next = (prev + 1) % compat.length;
  if (next === 0) delete App.state.dayVariantSwaps[key];
  else App.state.dayVariantSwaps[key] = next;
  App.saveState();
  App.renderAll();

  const newV = App.resolveVariant(ex, day);
  App.showToast(`Swapped to ${newV.name}`, () => {
    if (prev === 0) delete App.state.dayVariantSwaps[key];
    else App.state.dayVariantSwaps[key] = prev;
    App.saveState();
    App.renderAll();
  });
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
    activeDays: activeCount,
    level: App.state.level,
    preset: App.getEffectivePreset().name,
    note: 'Auto-archived on new week'
  });
  App.state.completedSets = {};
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
    App.updatePresetsForLevel();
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

// 1-Tap RPE Checkout (Easy / Just Right / Tough) — upserts once per (date, day) to prevent duplicates
App.logDayRpe = function (rpe, source = 'card') {
  const day = source === 'guided' ? App.guided.day : App.state.activeDay;
  const cfg = App.getDayConfig(day);
  const min = App.estimateDayMinutes(day);
  const todayStr = new Date().toLocaleDateString();
  const entry = {
    date: todayStr,
    day,
    focusId: cfg.focusId,
    focus: cfg.focus.short,
    level: App.state.level,
    rpe,
    min
  };
  const existingIdx = (App.state.sessionLogs || []).findIndex(s => s && s.date === todayStr && s.day === day);
  if (existingIdx !== -1) {
    App.state.sessionLogs[existingIdx] = entry;
  } else {
    App.state.sessionLogs.unshift(entry);
    App.recordActivityToday(2);
  }
  App.state.sessionLogs = App.state.sessionLogs.slice(0, 40);
  App.saveState();
  App.playPing();
  const labels = { easy: '😌 Easy', right: '👍 Just Right', tough: '🔥 Tough' };
  if (source === 'guided') {
    const st = document.getElementById('guidedRpeStatus');
    if (st) st.textContent = `Logged effort: ${labels[rpe]} ✓`;
  }
  App.renderBanners();
  App.showToast(`Saved session check-in: ${labels[rpe]}`);
};

// Exercise Set Tracking (preserves sets beyond temporary Express/Tired counts)
App.toggleSet = function (exId, idx, totalSets) {
  const day = App.state.activeDay;
  const key = App.getSetKey(day, exId);
  const existing = Array.isArray(App.state.completedSets[key]) ? App.state.completedSets[key] : [];
  const arr = App.getSetArray(day, exId, Math.max(existing.length, totalSets));
  arr[idx] = !arr[idx];
  App.state.completedSets[key] = arr;
  if (arr[idx]) App.recordActivityToday(1);
  App.saveState();
  App.renderAll();
};

App.markNextIncompleteSet = function (exId, targetDay = null) {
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
    App.recordActivityToday(1);
    App.saveState();
    App.renderAll();
  }
};

App.launchExerciseTimerById = function (exId) {
  const day = App.state.activeDay;
  const exercises = App.getDayExercises(day);
  const ex = exercises.find(e => e.id === exId);
  if (!ex) return;
  const v = App.resolveVariant(ex, day);
  const sec = App.getTargetSec(ex, day);
  const subPhases = App.resolveSubPhases(v, sec);
  const isPriv = App.isExercisePrivate(ex.id, day);
  App.launchCardTimer(ex.id, sec, v.name, v.cadenceSec || 0, !!v.breathCue, day, subPhases, isPriv);
  if (window.innerWidth < 1024) App.scrollToTimer();
};

// ---------------- IN-APP EXERCISE CUSTOMIZER ----------------
App._editingExId = null;
App._editingBaseDefaults = null;

App.openCustomizeExModal = function (exId) {
  const day = App.state.activeDay;
  const ex = App.getDayExercises(day, true).find(e => e.id === exId);
  if (!ex) return;
  App._editingExId = exId;
  const ov = (App.state.exerciseOverrides && App.state.exerciseOverrides[exId]) || {};
  // Compute unadjusted base level defaults so saving only a note never freezes level progression
  const compat = App.getCompatibleVariants(ex);
  const key = App.getSetKey(day, ex.id);
  const swapIdx = (App.state.dayVariantSwaps && Number.isInteger(App.state.dayVariantSwaps[key])) ? App.state.dayVariantSwaps[key] : 0;
  const baseV = compat[swapIdx % compat.length] || ex.variants[0];
  const lvIdx = App.state.level - 1;
  const baseSets = (baseV.sets && baseV.sets[lvIdx]) || 3;
  const baseSec = (baseV.sec && baseV.sec[lvIdx]) || 30;
  const baseReps = Array.isArray(baseV.reps) ? (baseV.reps[lvIdx] || baseV.reps[0] || '') : '';
  App._editingBaseDefaults = { sets: baseSets, sec: baseSec, reps: baseReps };

  const v = App.resolveVariant(ex, day);
  document.getElementById('customExModalTitle').textContent = `Customize: ${v.name}`;
  document.getElementById('customExSetsInput').value = ov.sets || baseSets;
  document.getElementById('customExRepsInput').value = ov.reps ? ov.reps : baseReps;
  document.getElementById('customExSecInput').value = ov.sec || baseSec;
  document.getElementById('customExNoteInput').value = ov.note || '';
  document.getElementById('customExDeleteBtn')?.classList.toggle('hidden', !ex.isCustom);
  App.openModal('customizeExModal');
};

App.saveExerciseCustomization = function () {
  const exId = App._editingExId;
  if (!exId) return;
  const base = App._editingBaseDefaults || {};
  const sets = parseInt(document.getElementById('customExSetsInput').value, 10);
  const sec = parseInt(document.getElementById('customExSecInput').value, 10);
  const reps = (document.getElementById('customExRepsInput').value || '').trim();
  const note = (document.getElementById('customExNoteInput').value || '').trim();

  const setsOv = (Number.isFinite(sets) && sets > 0 && sets !== base.sets) ? Math.min(10, sets) : null;
  const secOv = (Number.isFinite(sec) && sec >= 10 && sec !== base.sec) ? Math.min(3600, sec) : null;
  const repsOv = (reps && reps !== (base.reps || '')) ? reps : '';

  if (!setsOv && !secOv && !repsOv && !note) {
    delete App.state.exerciseOverrides[exId];
  } else {
    App.state.exerciseOverrides[exId] = { sets: setsOv, sec: secOv, reps: repsOv, note };
  }
  App.saveState();
  App.closeModal('customizeExModal');
  App.renderAll();
  App.showToast('Saved exercise customization ✓');
};

App.resetExerciseCustomization = function () {
  const exId = App._editingExId;
  if (!exId) return;
  delete App.state.exerciseOverrides[exId];
  App.saveState();
  App.closeModal('customizeExModal');
  App.renderAll();
  App.showToast('Restored default sets & timing');
};

App.hideEditingExercise = function () {
  const exId = App._editingExId;
  if (!exId) return;
  if (!App.state.hiddenExercises.includes(exId)) {
    App.state.hiddenExercises.push(exId);
  }
  App.saveState();
  App.closeModal('customizeExModal');
  App.renderAll();
  App.showToast('Move hidden from this focus', () => {
    App.state.hiddenExercises = App.state.hiddenExercises.filter(id => id !== exId);
    App.saveState();
    App.renderAll();
  });
};

App.deleteCustomExercise = function () {
  const exId = App._editingExId;
  if (!exId) return;
  const cfg = App.getDayConfig(App.state.activeDay);
  const list = App.state.customExercises[cfg.focusId];
  if (Array.isArray(list)) {
    App.state.customExercises[cfg.focusId] = list.filter(c => c.id !== exId);
  }
  delete App.state.exerciseOverrides[exId];
  App.saveState();
  App.closeModal('customizeExModal');
  App.renderAll();
  App.showToast('Removed custom move');
};

App.restoreHiddenExercisesForDay = function () {
  const all = App.getDayExercises(App.state.activeDay, true).map(e => e.id);
  App.state.hiddenExercises = App.state.hiddenExercises.filter(id => !all.includes(id));
  App.saveState();
  App.renderAll();
  App.showToast('Restored hidden moves ✓');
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

  const priv = App.isPrivateVisible();
  document.getElementById('accessLockedView')?.classList.toggle('hidden', priv);
  document.getElementById('accessUnlockedView')?.classList.toggle('hidden', !priv);
  const fb = document.getElementById('accessCodeFeedback');
  if (fb) fb.textContent = '';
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
    App.updatePresetsForLevel();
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

  const lbl = `${App.timer.label || ''} ${App.timer.workLabel || ''}`;
  if (App.timer.isPrivate || /Reflex|Tempo.*Glide|Dexterity|Towel Wringing|Tendon Glide/i.test(lbl)) {
    const stdSec = [35, 45, 55][App.state.level - 1];
    App.setTimerPreset(stdSec, `${stdSec}s Strength Set`);
  }

  App.updatePresetsForLevel();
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
  document.getElementById('shortcutTapLabRow')?.classList.toggle('hidden', !priv);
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

  document.getElementById('btnFullMode').className = `flex-1 flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg text-xs transition ${App.state.mode === 'full' ? activePill : inactivePill}`;
  document.getElementById('btnBedMode').className = `flex-1 flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg text-xs transition ${App.state.mode === 'bed' ? activePill : inactivePill}`;
  document.getElementById('btnStyleReps').className = `flex-1 px-2.5 py-1.5 rounded-lg text-xs transition ${App.state.strengthStyle === 'reps' ? activePill : inactivePill}`;
  document.getElementById('btnStyleTimed').className = `flex-1 px-2.5 py-1.5 rounded-lg text-xs transition ${App.state.strengthStyle === 'timed' ? activePill : inactivePill}`;

  const activeGearCount = Object.values(App.state.equipment).filter(Boolean).length;
  const modeBadge = document.getElementById('modeBadge');
  if (modeBadge) modeBadge.textContent = App.state.mode === 'bed' ? 'In-Bed Only' : `${activeGearCount}/6 Gear Active`;

  [1, 2, 3].forEach(l => {
    document.getElementById(`btnLevel${l}`).className = `flex-1 px-2 py-1.5 rounded-lg text-xs transition ${App.state.level === l ? activePill : inactivePill}`;
  });

  // Compact Setup & Balance summary pill (shows non-default Body Check flags right on the pill)
  const preset = App.getEffectivePreset();
  const sumEl = document.getElementById('setupSummaryLabel');
  if (sumEl) {
    const loc = App.state.mode === 'bed' ? '🛏️ Bed' : '🏠 Home';
    const sty = App.state.strengthStyle === 'reps' ? 'Reps' : 'Timed';
    const parts = [loc, sty, `Lv.${App.state.level}`, preset.name.split(' ')[0]];
    if (App.state.readiness === 'tired') parts.push('Low Energy');
    if (App.state.readiness === 'tight') parts.push('Wrists Tight');
    sumEl.textContent = parts.join(' · ');
  }
  const chev = document.getElementById('setupSummaryChevron');
  if (chev) chev.textContent = App.state.setupExpanded ? '▴' : '▾';
  document.getElementById('setupBalancePanel')?.classList.toggle('hidden', !App.state.setupExpanded);
};

App.renderReadiness = function () {
  const map = {
    fresh: ['readinessFreshBtn', 'bg-sage-600 text-white border-sage-600 font-semibold', ''],
    tired: ['readinessTiredBtn', 'bg-amber-600 text-white border-amber-600 font-semibold', 'Low Energy Mode: Target sets trimmed by 1 today (~10–12 min) so you keep momentum without burning out.'],
    tight: ['readinessTightBtn', 'bg-sky-600 text-white border-sky-600 font-semibold', 'Wrists Tight Mode: High-impact boxing & floor push-ups auto-swapped to wrist-safe moves. Run the 2-Min Prep first.']
  };
  Object.entries(map).forEach(([key, [btnId, activeCls]]) => {
    const isAct = App.state.readiness === key;
    document.getElementById(btnId).className = `px-2 py-1.5 rounded-lg text-[11px] border transition ${
      isAct ? activeCls : 'bg-stone-50 dark:bg-stone-950 text-stone-600 dark:text-stone-300 border-stone-200 dark:border-stone-800 font-medium'
    }`;
  });
  const banner = document.getElementById('readinessHintBanner');
  const hint = map[App.state.readiness][2];
  if (hint) {
    banner.innerHTML = `<span>${hint}</span>${App.state.readiness === 'tight' ? `<button onclick="App.openModal('prepModal')" class="px-2.5 py-1 rounded-lg bg-amber-600 text-white font-semibold text-[11px] shrink-0">Open 2-Min Prep</button>` : ''}`;
    banner.classList.remove('hidden');
  } else {
    banner.classList.add('hidden');
  }
};

App.renderWeeklyBalance = function () {
  const presetSel = document.getElementById('weeklyPresetSelect');
  const effectivePreset = App.getEffectivePreset();
  if (presetSel) {
    presetSel.innerHTML = App.getVisiblePresets().map(p =>
      `<option value="${p.id}" ${p.id === effectivePreset.id ? 'selected' : ''}>${p.name}</option>`
    ).join('');
  }

  const bal = App.getWeeklyBalance();
  const strip = document.getElementById('weeklyBalancePills');
  if (strip) {
    strip.innerHTML = bal.pillars.map(p => {
      const sched = bal.scheduled[p.id] || 0;
      const done = bal.completed[p.id] || 0;
      const cls = sched === 0
        ? 'bg-stone-100 dark:bg-stone-950 border-dashed border-stone-300 dark:border-stone-700 text-stone-400'
        : done > 0
          ? 'bg-sage-500/15 border-sage-500/40 text-sage-700 dark:text-sage-300'
          : 'bg-stone-50 dark:bg-stone-950 border-stone-200 dark:border-stone-800 text-stone-600 dark:text-stone-300';
      return `<span class="inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] font-medium ${cls}" title="${done} done of ${sched} scheduled this week">
        <span>${p.icon}</span><span>${p.label}</span>
        <span class="font-bold tabular-nums">${done}/${sched}</span>
      </span>`;
    }).join('');
  }

  const hasAnySwaps = Object.keys(App.state.dayVariantSwaps || {}).length > 0;
  const resetBtn = document.getElementById('resetWeekOverridesBtn');
  if (resetBtn) resetBtn.classList.toggle('hidden', bal.overrideCount === 0 && !hasAnySwaps);

  const nudgeEl = document.getElementById('weeklyBalanceNudge');
  if (nudgeEl) {
    const msgs = [];
    if (bal.warnings.length) msgs.push(`💡 ${bal.warnings[0]}`);
    else if (bal.missing.length) msgs.push(`💡 Balance tip: ${bal.missing.join(', ')} not scheduled yet — override any day or add a finisher.`);
    if (msgs.length) {
      nudgeEl.textContent = msgs[0];
      nudgeEl.classList.remove('hidden');
    } else {
      nudgeEl.classList.add('hidden');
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

  document.getElementById('jumpTodayBtn')?.classList.toggle('hidden', App.state.activeDay === today);

  // Spotlight Archive Week button prominently on Sunday or once 4+ days are active
  const showSpotlightArchive = (today === 'Sun' || App.state.activeDay === 'Sun' || activeDays >= 4) && activeDays > 0;
  document.getElementById('archiveSpotlightBtn')?.classList.toggle('hidden', !showSpotlightArchive);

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
  document.getElementById('dayFocusSubtitle').textContent = App.formatCue(cfg.focus.subtitle);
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
    const volLabel = repMode ? `${totalSets} × ${targetReps}` : `${totalSets} × ${durLabel}`;
    const cadenceTag = !repMode
      ? (v.breathCue ? ' • 4–6 breath' : v.subPhases ? ' • live intervals' : v.cadenceSec ? ` • ${v.cadenceSec}s cue` : v.pacerBpm ? ` • ${v.pacerBpm} BPM` : '')
      : '';

    const gearPill = v.gearTag
      ? `<span class="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-stone-200/80 dark:bg-stone-800 text-stone-700 dark:text-stone-300">${App.escapeHtml(v.gearTag)}</span>`
      : '';
    const swapPill = v.manualSwapped
      ? `<span class="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-violet-500/15 text-violet-700 dark:text-violet-300 border border-violet-500/30">Alt Move</span>`
      : v.swappedForWrist
        ? `<span class="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-sky-500/15 text-sky-700 dark:text-sky-300 border border-sky-500/30">Wrist-Safe Swap</span>`
        : v.swappedForGear
          ? `<span class="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">Gear Swap</span>`
          : '';
    const finPill = ex.isFinisher
      ? `<span class="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30">Finisher</span>`
      : '';

    // Primary action button opens the full-screen Player for JUST this one exercise immediately (no scrolling!)
    const playLabel = repMode ? '▶ Play' : (v.breathCue ? `▶ 🌬️ ${durLabel}` : `▶ Play · ${durLabel}`);
    let primaryBtn = `<button onclick="App.openGuidedWorkout('${ex.id}')" class="px-3 py-1.5 rounded-lg text-[11px] font-bold bg-sage-600 hover:bg-sage-500 text-white transition shadow-sm" title="Start just this exercise in full-screen player">${playLabel}</button>`;
    let extraLogBtn = '';
    if (v.tool === 'tapLab' && App.isPrivateVisible()) {
      primaryBtn = `<button onclick="App.openTapLabModal('${ex.id}', ${targetSec}, '${day}')" class="px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-amber-600 hover:bg-amber-500 text-white transition shadow-sm">⚡ ${durLabel} Lab</button>`;
    } else if (v.tool === 'pacer') {
      primaryBtn = `<button onclick="App.openPerfLabModal('rhythm', '${ex.id}', ${targetSec}, ${v.pacerBpm || 120}, ${!!v.pacerRamp}, null, '${day}')" class="px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-sky-600 hover:bg-sky-500 text-white transition shadow-sm">🎵 ${durLabel} Pacer</button>`;
    } else if (v.tool === 'hold') {
      extraLogBtn = `<button onclick="App.openPerfLabModal('hold', '${ex.id}', ${targetSec}, null, false, null, '${day}')" class="px-2 py-1 rounded-lg text-[11px] font-medium bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30 transition">🏆 PR</button>`;
    } else if (v.tool === 'cardio') {
      const cType = v.cardioType || 'treadmill';
      const icon = cType === 'boxing' ? '🥊' : cType.startsWith('cycle') ? '🚴' : '🏃';
      extraLogBtn = `<button onclick="App.openPerfLabModal('cardio', '${ex.id}', ${targetSec}, null, false, '${cType}', '${day}')" class="px-2 py-1 rounded-lg text-[11px] font-medium bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30 transition">${icon} Log</button>`;
    }

    const swapBtn = v.canSwap
      ? `<button onclick="App.swapExerciseVariant('${ex.id}')" class="px-2 py-1 rounded-lg text-[11px] text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-200/60 dark:hover:bg-stone-800 transition" title="Swap to another compatible move">↻ Swap</button>`
      : '';
    const editBtn = `<button onclick="App.openCustomizeExModal('${ex.id}')" class="px-2 py-1 rounded-lg text-[11px] text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-200/60 dark:hover:bg-stone-800 transition" title="Customize sets, reps, note, or hide">✏️</button>`;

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
        <div class="flex items-center gap-1">${extraLogBtn}${swapBtn}${editBtn}</div>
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

  // Restore hidden moves link
  const hiddenCount = App.getHiddenCountForDay(day);
  const restoreBtn = document.getElementById('restoreHiddenMovesBtn');
  if (restoreBtn) {
    restoreBtn.classList.toggle('hidden', hiddenCount === 0);
    restoreBtn.textContent = `Restore hidden (${hiddenCount})`;
  }

  const pct = comp.totalSetsCount ? Math.round((comp.completedSetsCount / comp.totalSetsCount) * 100) : 0;
  document.getElementById('dayProgressText').textContent = `${comp.completedSetsCount}/${comp.totalSetsCount} sets (${comp.completedEx}/${comp.totalEx} moves)`;
  document.getElementById('dayProgressBar').style.width = `${pct}%`;
};

// Notes
App.setNoteScope = function (scope) { App.state.noteScope = scope; App.saveState(); App.renderNotes(); };

App.renderNotes = function () {
  const isDaily = App.state.noteScope === 'daily';
  document.getElementById('noteTabDaily').className = `px-2.5 py-1 rounded-md text-[11px] transition ${isDaily ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-sm font-semibold' : 'text-stone-500 font-medium'}`;
  document.getElementById('noteTabWeekly').className = `px-2.5 py-1 rounded-md text-[11px] transition ${!isDaily ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-sm font-semibold' : 'text-stone-500 font-medium'}`;
  document.getElementById('trainingNotesTextarea').value = isDaily
    ? (App.state.dailyNotes[App.state.activeDay] || '')
    : (App.state.weeklyNote || '');
};

App._noteSavedTimer = null;
App.handleNoteInput = function () {
  const val = document.getElementById('trainingNotesTextarea').value;
  if (App.state.noteScope === 'daily') App.state.dailyNotes[App.state.activeDay] = val;
  else App.state.weeklyNote = val;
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

// Reset, Archive & History (with Undo support!)
App._pendingResetType = 'day';
App.openResetModal = function (type) {
  App._pendingResetType = type;
  document.getElementById('confirmModalTitle').textContent = type === 'day' ? `Reset ${App.state.activeDay}?` : 'Reset Entire Week?';
  document.getElementById('confirmModalDesc').textContent = type === 'day'
    ? `Clear all set checkmarks for ${App.state.activeDay}?`
    : 'Clear all set checkmarks across Monday–Sunday?';
  App.openModal('confirmModal');
};

App.executeConfirmedReset = function () {
  const prevSets = JSON.parse(JSON.stringify(App.state.completedSets));
  const label = App._pendingResetType === 'day' ? `${App.state.activeDay} checkmarks cleared` : 'Week checkmarks cleared';
  if (App._pendingResetType === 'day') {
    const prefix = `${App.state.activeDay}:`;
    Object.keys(App.state.completedSets).forEach(k => {
      if (k.startsWith(prefix)) delete App.state.completedSets[k];
    });
  } else {
    App.state.completedSets = {};
  }
  App.saveState();
  App.closeModal('confirmModal');
  App.renderAll();
  App.showToast(label, () => {
    App.state.completedSets = prevSets;
    App.saveState();
    App.renderAll();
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
    weekStartDate: App.state.weekStartDate,
    promptBackupNow: !!App._promptBackupNow,
    backupReminderDismissedAt: App.state.backupReminderDismissedAt
  };
  const activeCount = App.DAYS.filter(d => App.getDayCompletion(d).anySetDone).length;
  App.state.streak++;
  App.state.history.unshift({
    date: new Date().toLocaleDateString(),
    activeDays: activeCount,
    level: App.state.level,
    preset: App.getEffectivePreset().name,
    note: document.getElementById('archiveSummaryNote').value.trim()
  });
  if (document.getElementById('archiveResetCheck').checked) App.state.completedSets = {};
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
  App.renderWeeklyBalance();
  App.renderDayTabs();
  App.renderExercises();
  App.renderNotes();
  App.updateSyncBadge();
};

// Keyboard Shortcuts
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;

  const guidedOpen = !document.getElementById('guidedModal')?.classList.contains('hidden');
  if (guidedOpen) {
    if (App.isPrivateVisible() && ['Space', 'KeyD', 'KeyF', 'KeyJ', 'KeyK'].includes(e.code)) {
      const step = App.guided.queue[App.guided.idx];
      if (step && step.tool === 'tapLab' && (App.guided.phase === 'WORK' || App.guided.phase === 'READY')) {
        if (e.repeat) { e.preventDefault(); return; }
        e.preventDefault();
        App.registerGuidedTap(e.code);
        return;
      }
    }
    if (e.code === 'Enter' && App.guided.phase === 'REPS') { e.preventDefault(); App.completeGuidedRepSet(); return; }
    if (e.code === 'Escape') App.closeGuidedWorkout();
    return;
  }

  const tapOpen = !document.getElementById('tapLabModal')?.classList.contains('hidden');
  if (tapOpen) {
    if (['Space', 'KeyD', 'KeyF', 'KeyJ', 'KeyK'].includes(e.code)) {
      if (e.repeat) { e.preventDefault(); return; }
      e.preventDefault();
      App.registerTapInput(e.code);
    }
    if (e.code === 'Escape') App.closeTapLabModal();
    return;
  }

  const perfOpen = !document.getElementById('perfLabModal')?.classList.contains('hidden');
  if (perfOpen) {
    if (e.code === 'Escape') App.closePerfLabModal();
    return;
  }

  const otherModals = ['confirmModal', 'passcodePromptModal', 'quickBoostModal', 'archiveModal', 'historyModal', 'prepModal', 'gearModal', 'customizeExModal', 'addCustomExModal', 'syncModal', 'shortcutsModal'];
  const anyOtherModalOpen = otherModals.some(id => !document.getElementById(id)?.classList.contains('hidden'));
  if (anyOtherModalOpen) {
    if (e.code === 'Escape') {
      App.closeAllDropdowns();
      otherModals.forEach(App.closeModal);
    }
    return;
  }

  if (e.code === 'Escape') {
    App.closeAllDropdowns();
  } else if (e.code === 'Space') {
    if (document.activeElement?.tagName === 'BUTTON') return;
    e.preventDefault();
    App.toggleTimer();
  } else if (e.key.toLowerCase() === 'r') {
    App.resetTimer();
  } else if (e.key.toLowerCase() === 't' && App.isPrivateVisible()) {
    App.openTapLabModal();
  } else if (e.key.toLowerCase() === 'p') {
    App.openPerfLabModal('cardio');
  } else if (e.key.toLowerCase() === 'g') {
    App.openGearModal();
  } else if (e.key === '?') {
    App.openModal('shortcutsModal');
  } else if (['1', '2', '3', '4', '5', '6', '7'].includes(e.key)) {
    App.selectDay(App.DAYS[Number(e.key) - 1]);
  }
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

// Bootstrap on DOM Ready
App.init = function () {
  App.initPWA();
  if (App.initNativeAndroid) App.initNativeAndroid();
  App.renderVersionBadge();
  App.syncWeekStartIfClean();
  App.applyTheme();
  App.syncAudioControlsUI();
  App.updatePresetsForLevel();
  const initSec = [35, 45, 55][App.state.level - 1];
  App.setTimerPreset(initSec, `${initSec}s Strength Set`);
  App.renderAll();
  if (App.state.gistToken && App.state.gistId) App.pullGistSyncNow(true);
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', App.init);
} else {
  App.init();
}
