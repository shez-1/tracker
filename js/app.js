// Main UI Controller, Rendering, Gear & Settings, Quick Swaps, Scroll Lock, Shortcuts, and PWA/SW init
window.App = window.App || {};

App.ALL_MODALS = [
  'confirmModal', 'archiveModal', 'historyModal', 'prepModal', 'gearModal',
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

// Theme & Core Controls
App.toggleTheme = function () {
  App.state.theme = App.state.theme === 'dark' ? 'light' : 'dark';
  App.applyTheme();
  App.saveState();
};

App.applyTheme = function () {
  document.documentElement.classList.toggle('dark', App.state.theme === 'dark');
  const lbl = document.getElementById('themeLabel');
  if (lbl) lbl.textContent = App.state.theme === 'dark' ? 'Light' : 'Dark';
};

App.setMode = function (m) { App.state.mode = m; App.saveState(); App.renderAll(); };
App.setStrengthStyle = function (s) { App.state.strengthStyle = s; App.saveState(); App.renderAll(); };
App.setLevel = function (l) { App.state.level = l; App.updatePresetsForLevel(); App.saveState(); App.renderAll(); };

App.setReadiness = function (r) {
  App.state.readiness = r;
  App.saveState();
  App.renderAll();
};

App.selectDay = function (d) { App.state.activeDay = d; App.saveState(); App.renderAll(); };
App.jumpToToday = function () { App.selectDay(App.getTodayDayName()); };

App.setWeeklyPreset = function (presetId) {
  if (!App.WEEKLY_PRESETS[presetId]) return;
  App.state.weeklyPreset = presetId;
  App.state.dayOverrides = {};
  App.state.dayFinishers = {};
  App.state.dayVariantSwaps = {};
  App.saveState();
  App.renderAll();
};

App.overrideDayFocus = function (focusId) {
  const day = App.state.activeDay;
  if (!App.FOCUSES[focusId]) return;
  const cfg = App.getDayConfig(day);
  if (focusId === cfg.presetFocusId) delete App.state.dayOverrides[day];
  else App.state.dayOverrides[day] = focusId;
  App.saveState();
  App.renderAll();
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
  const cur = (App.state.dayVariantSwaps && Number.isInteger(App.state.dayVariantSwaps[key])) ? App.state.dayVariantSwaps[key] : 0;
  const next = (cur + 1) % compat.length;
  if (next === 0) delete App.state.dayVariantSwaps[key];
  else App.state.dayVariantSwaps[key] = next;
  App.saveState();
  App.renderAll();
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

// Exercise Set Tracking (non-destructive resize preserves completed checkmarks)
App.toggleSet = function (exId, idx, totalSets) {
  const day = App.state.activeDay;
  const key = App.getSetKey(day, exId);
  const arr = App.getSetArray(day, exId, totalSets);
  arr[idx] = !arr[idx];
  App.state.completedSets[key] = arr;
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
  const arr = App.getSetArray(day, exId, total);
  const nextIdx = arr.findIndex(v => !v);
  if (nextIdx !== -1) {
    arr[nextIdx] = true;
    App.state.completedSets[key] = arr;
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
  App.launchCardTimer(ex.id, App.getTargetSec(ex, day), v.name, v.cadenceSec || 0, !!v.breathCue, day);
};

// Gear & Settings Modal (Equipment Toggles, KB Weight, Treadmill Calibration, Private Access Code)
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

  // Close guided player if it has any private step queued
  const guidedOpen = !document.getElementById('guidedModal')?.classList.contains('hidden');
  if (guidedOpen && App.guided.queue.some(s => s.isPrivate)) {
    App.closeGuidedWorkout();
  }

  // Clear timer if it is displaying a private preset
  const lbl = `${App.timer.label || ''} ${App.timer.workLabel || ''}`;
  if (/Reflex|Tempo Glide|Dexterity/i.test(lbl)) {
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

App.renderControls = function () {
  const activePill = 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-sm font-semibold';
  const inactivePill = 'text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200 font-medium';

  document.getElementById('btnFullMode').className = `flex-1 flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg text-xs transition ${App.state.mode === 'full' ? activePill : inactivePill}`;
  document.getElementById('btnBedMode').className = `flex-1 flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg text-xs transition ${App.state.mode === 'bed' ? activePill : inactivePill}`;

  document.getElementById('btnStyleReps').className = `flex-1 px-2.5 py-1.5 rounded-lg text-xs transition ${App.state.strengthStyle === 'reps' ? activePill : inactivePill}`;
  document.getElementById('btnStyleTimed').className = `flex-1 px-2.5 py-1.5 rounded-lg text-xs transition ${App.state.strengthStyle === 'timed' ? activePill : inactivePill}`;

  const activeGearCount = Object.values(App.state.equipment).filter(Boolean).length;
  const modeBadge = document.getElementById('modeBadge');
  if (modeBadge) {
    modeBadge.textContent = App.state.mode === 'bed' ? 'In-Bed Only' : `${activeGearCount}/6 Gear Active`;
  }

  [1, 2, 3].forEach(l => {
    document.getElementById(`btnLevel${l}`).className = `flex-1 px-2 py-1.5 rounded-lg text-xs transition ${App.state.level === l ? activePill : inactivePill}`;
  });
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
      return `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-medium ${cls}" title="${done} done of ${sched} scheduled this week">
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
    else if (bal.missing.length) msgs.push(`💡 Weekly balance tip: You haven't scheduled ${bal.missing.join(', ')} yet — override any day or add a quick finisher.`);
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
    return `<button onclick="App.selectDay('${day}')" class="relative px-2.5 py-1.5 rounded-xl text-xs border transition flex flex-col items-start min-w-[68px] ${
      isSel
        ? 'bg-sage-600 text-white border-sage-600 shadow-sm'
        : isToday
          ? 'bg-white dark:bg-stone-900 border-sage-500/70 text-stone-800 dark:text-stone-100 shadow-sm'
          : 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-800 text-stone-700 dark:text-stone-300 hover:border-sage-500/50'
    }">
      <span class="w-full flex items-center justify-between gap-1 font-bold">
        <span class="flex items-center gap-1">${day}${isToday ? `<span class="text-[8px] uppercase tracking-wider px-1 rounded ${isSel ? 'bg-white/20 text-white' : 'bg-sage-500/20 text-sage-700 dark:text-sage-300'}">Now</span>` : ''}</span>
        ${comp.allDone ? '<span class="text-[11px]">✓</span>' : comp.anySetDone ? `<span class="w-1.5 h-1.5 rounded-full ${isSel ? 'bg-white' : 'bg-sage-500'}"></span>` : ''}
      </span>
      <span class="text-[10px] truncate max-w-[74px] ${isSel ? 'text-white/85' : 'text-stone-400'}">${cfg.focus.short}${cfg.isFocusOverridden ? '*' : ''}</span>
    </button>`;
  }).join('');

  const jumpBtn = document.getElementById('jumpTodayBtn');
  if (jumpBtn) jumpBtn.classList.toggle('hidden', App.state.activeDay === today);

  document.getElementById('activeDaysCount').textContent = `${activeDays} / 7 Days`;
  document.getElementById('weekStreakCount').textContent = `${App.state.streak} Week${App.state.streak === 1 ? '' : 's'}`;
  document.getElementById('archivedWeeksBadge').textContent = App.state.history.length;
};

App.renderExercises = function () {
  const day = App.state.activeDay;
  const cfg = App.getDayConfig(day);
  const exercises = App.getDayExercises(day);
  const estMin = App.estimateDayMinutes(day);

  document.getElementById('dayFocusTitle').textContent = `${day} • ${cfg.focus.name}`;
  document.getElementById('dayFocusSubtitle').textContent = App.formatCue(cfg.focus.subtitle);
  document.getElementById('dayEstDurationBadge').textContent = `⏱️ ~${estMin} min`;

  const focusSel = document.getElementById('dayFocusOverrideSelect');
  if (focusSel) {
    focusSel.innerHTML = App.getVisibleFocusIds().map(id => {
      const f = App.FOCUSES[id];
      return `<option value="${id}" ${id === cfg.focusId ? 'selected' : ''}>${f.icon} ${f.name}</option>`;
    }).join('');
  }

  const finSel = document.getElementById('dayFinisherSelect');
  if (finSel) {
    finSel.innerHTML = App.getVisibleFinishers().map(fin =>
      `<option value="${fin.id}" ${fin.id === cfg.finisherId ? 'selected' : ''}>${fin.label}</option>`
    ).join('');
  }

  const dayHasSwap = Object.keys(App.state.dayVariantSwaps || {}).some(k => k.startsWith(`${day}:`));
  const resetDayBtn = document.getElementById('dayOverrideResetBtn');
  if (resetDayBtn) resetDayBtn.classList.toggle('hidden', !(cfg.isFocusOverridden || cfg.isFinisherOverridden || dayHasSwap));

  let completedEx = 0;
  const html = exercises.map(ex => {
    const v = App.resolveVariant(ex, day);
    const totalSets = App.getTargetSets(ex, day);
    const targetSec = App.getTargetSec(ex, day);
    const repMode = App.isRepModeFor(ex, day);
    const targetReps = App.getTargetReps(ex, day);
    const setsArr = App.getSetArray(day, ex.id, totalSets);
    const isDone = setsArr.length > 0 && setsArr.every(Boolean);
    if (isDone) completedEx++;

    const durLabel = App.formatShortDur(targetSec);
    const volLabel = repMode ? `${totalSets} × ${targetReps}` : `${totalSets} × ${durLabel}`;
    const cadenceTag = !repMode
      ? (v.breathCue ? ' • 4–6 breath' : v.cadenceSec ? ` • ${v.cadenceSec}s cue` : v.pacerBpm ? ` • ${v.pacerBpm} BPM` : '')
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

    let toolBtn = `<button onclick="App.launchExerciseTimerById('${ex.id}')" class="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-sage-500/15 hover:bg-sage-500/25 text-sage-700 dark:text-sage-300 border border-sage-500/30 transition">${v.breathCue ? '🌬️' : '⏱️'} ${durLabel} Timer</button>`;
    if (v.tool === 'tapLab' && App.isPrivateVisible()) {
      toolBtn = `<button onclick="App.openTapLabModal('${ex.id}', ${targetSec}, '${day}')" class="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-amber-500/15 hover:bg-amber-500/25 text-amber-800 dark:text-amber-300 border border-amber-500/35 transition">⚡ ${durLabel} Reflex Lab</button>`;
    } else if (v.tool === 'pacer') {
      toolBtn = `<button onclick="App.openPerfLabModal('rhythm', '${ex.id}', ${targetSec}, ${v.pacerBpm || 120}, ${!!v.pacerRamp}, null, '${day}')" class="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-sky-500/15 hover:bg-sky-500/25 text-sky-800 dark:text-sky-300 border border-sky-500/35 transition">🎵 ${durLabel} Pacer</button>`;
    } else if (v.tool === 'hold') {
      toolBtn += ` <button onclick="App.openPerfLabModal('hold', '${ex.id}', ${targetSec}, null, false, null, '${day}')" class="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/35 transition">🏆 PR</button>`;
    } else if (v.tool === 'cardio') {
      const cType = v.cardioType || 'treadmill';
      const icon = cType === 'boxing' ? '🥊' : cType.startsWith('cycle') ? '🚴' : '🏃';
      toolBtn += ` <button onclick="App.openPerfLabModal('cardio', '${ex.id}', ${targetSec}, null, false, '${cType}', '${day}')" class="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/35 transition">${icon} Log</button>`;
    }

    const swapBtn = v.canSwap
      ? `<button onclick="App.swapExerciseVariant('${ex.id}')" class="px-2 py-1.5 rounded-lg text-[11px] font-medium bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-600 dark:text-stone-300 transition" title="Swap to another compatible exercise for today">↻ Swap</button>`
      : '';

    const setPills = setsArr.map((checked, idx) => {
      const sideTag = ex.unilateral ? ` (${idx % 2 === 0 ? 'L' : 'R'})` : '';
      return `<button onclick="App.toggleSet('${ex.id}', ${idx}, ${totalSets})" class="px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition ${
        checked
          ? 'bg-sage-600 text-white border-sage-600'
          : 'bg-stone-100 dark:bg-stone-950 text-stone-600 dark:text-stone-300 border-stone-200 dark:border-stone-800 hover:border-sage-500/50'
      }">Set ${idx + 1}${sideTag} ${checked ? '✓' : ''}</button>`;
    }).join('');

    const formattedCue = App.escapeHtml(App.formatCue(v.cue));
    const formattedSteps = (v.steps || []).map(s => `<li>${App.escapeHtml(App.formatCue(s))}</li>`).join('');

    return `<div class="p-3.5 sm:p-4 rounded-xl border transition ${
      isDone
        ? 'bg-sage-500/10 border-sage-500/40'
        : ex.isFinisher
          ? 'bg-rose-500/[0.04] dark:bg-rose-950/20 border-rose-500/25'
          : 'bg-stone-50/80 dark:bg-stone-950/70 border-stone-200 dark:border-stone-800'
    }">
      <div class="flex flex-wrap items-start justify-between gap-2">
        <div class="space-y-1 flex-1 min-w-[200px]">
          <div class="flex flex-wrap items-center gap-1.5">
            ${finPill}
            <h3 class="text-sm font-bold ${isDone ? 'line-through text-stone-400' : 'text-stone-900 dark:text-stone-100'}">${App.escapeHtml(v.name)}</h3>
            ${gearPill}${swapPill}
          </div>
          <div class="text-[11px] font-semibold text-sage-600 dark:text-sage-400">${App.escapeHtml(volLabel)}${App.escapeHtml(cadenceTag)}</div>
          <p class="text-xs text-stone-600 dark:text-stone-300">${formattedCue}</p>
        </div>
        <div class="flex flex-wrap items-center gap-1.5 shrink-0">${toolBtn}${swapBtn}</div>
      </div>
      <div class="mt-3 flex flex-wrap items-center justify-between gap-2">
        <div class="flex flex-wrap items-center gap-1.5">
          ${setPills}
          ${ex.unilateral ? `<span class="text-[11px] text-sky-600 dark:text-sky-400 ml-1">L/R Lead Balance</span>` : ''}
        </div>
        <details class="text-[11px] text-stone-500 dark:text-stone-400">
          <summary class="cursor-pointer hover:text-sage-500 select-none font-medium">Form Guide</summary>
          <div class="mt-2 p-2.5 rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-1.5 max-w-sm">
            ${App.DIAGRAMS[v.diagram] || ''}
            <ul class="list-disc pl-4 space-y-1 text-stone-600 dark:text-stone-300">${formattedSteps}</ul>
          </div>
        </details>
      </div>
    </div>`;
  }).join('');

  document.getElementById('exerciseListContainer').innerHTML = html;
  const pct = exercises.length ? Math.round((completedEx / exercises.length) * 100) : 0;
  document.getElementById('dayProgressText').textContent = `${completedEx} of ${exercises.length} completed`;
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

// Reset, Archive & History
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
};

App.openArchiveModal = function () {
  const activeCount = App.DAYS.filter(d => App.getDayCompletion(d).anySetDone).length;
  document.getElementById('archiveStatsSummary').textContent =
    `Active Days Completed: ${activeCount} / 7 • Current Streak: ${App.state.streak} Week(s)`;
  App.openModal('archiveModal');
};

App.confirmArchiveWeek = function () {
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
  document.getElementById('archiveSummaryNote').value = '';
  App.saveState();
  App.closeModal('archiveModal');
  App.renderAll();
  App.playChime();
};

App.openHistoryModal = function () {
  const esc = App.escapeHtml;
  document.getElementById('historyListContainer').innerHTML = App.state.history.length
    ? App.state.history.map((h, i) => `<div class="p-3 rounded-xl bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-xs">
        <div class="flex justify-between font-bold">
          <span>Week #${App.state.history.length - i} (${esc(h.date)})</span>
          <span class="text-sage-500">${esc(h.activeDays)}/7 Days • Lv.${esc(h.level)}</span>
        </div>
        ${h.preset ? `<div class="text-[11px] text-stone-500 mt-0.5">${esc(h.preset)}</div>` : ''}
        ${h.note ? `<div class="text-stone-400 mt-1">${esc(h.note)}</div>` : ''}
      </div>`).join('')
    : '<div class="text-xs text-stone-400 py-4 text-center">No archived weeks yet.</div>';
  App.openModal('historyModal');
};

App.renderAll = function () {
  App.renderPrivateHeaderControls();
  App.renderControls();
  App.renderReadiness();
  App.renderWeeklyBalance();
  App.renderDayTabs();
  App.renderExercises();
  App.renderNotes();
  App.updateSyncBadge();
};

// Keyboard Shortcuts (properly cleans up running modals/timers on Escape)
document.addEventListener('keydown', e => {
  if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;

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

  if (e.code === 'Escape') {
    App.closeGuidedWorkout();
    App.closeTapLabModal();
    App.closePerfLabModal();
    ['confirmModal', 'archiveModal', 'historyModal', 'prepModal', 'gearModal', 'syncModal', 'shortcutsModal']
      .forEach(App.closeModal);
  } else if (e.code === 'Space') {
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

// PWA Manifest, Icon & Offline Service Worker (registers cleanly on HTTPS / localhost, skips on file://)
App.initPWA = function () {
  try {
    const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="112" fill="#131514"/><path d="M276 88L128 288h116l-28 136 168-200H268z" fill="#6f8e76"/></svg>`;
    const iconUrl = 'data:image/svg+xml;base64,' + btoa(iconSvg);
    const appleIcon = document.getElementById('dynamicAppleIcon');
    if (appleIcon) appleIcon.href = iconUrl;
    const manifest = {
      name: 'Home Fitness & Stamina Tracker',
      short_name: 'Fitness',
      start_url: '.',
      display: 'standalone',
      background_color: '#131514',
      theme_color: '#131514',
      icons: [{ src: iconUrl, sizes: '512x512', type: 'image/svg+xml', purpose: 'any maskable' }]
    };
    const manifestLink = document.getElementById('dynamicManifestLink');
    if (manifestLink) manifestLink.href = 'data:application/manifest+json;charset=utf-8,' + encodeURIComponent(JSON.stringify(manifest));

    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  } catch (e) {}
};

// Bootstrap on DOM Ready
App.init = function () {
  App.initPWA();
  App.applyTheme();
  App.syncAudioControlsUI();
  App.updatePresetsForLevel();
  const initSec = [35, 45, 55][App.state.level - 1];
  App.setTimerPreset(initSec, `${initSec}s Strength Set`);
  App.renderAll();
  if (App.state.syncWorkerUrl && App.state.syncCode) App.pullCloudSyncNow();
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', App.init);
} else {
  App.init();
}
