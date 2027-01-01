// Main UI Controller: Slim Header/Menus, 1-Tap Focus Picker, Optional Bonus, Water, Notes, Undo Toast & PWA
window.App = window.App || {};

App.ALL_MODALS = [
  'clearHistoryModal', 'focusPickerModal', 'gearModal',
  'swapModal', 'quickScoreModal', 'quickBoostModal', 'passcodePromptModal',
  'historyDetailModal', 'addPastModal',
  'guidedModal', 'perfLabModal', 'syncModal'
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
    el.style.paddingBottom = '';
    if (el.firstElementChild) {
      el.firstElementChild.style.maxHeight = '';
      el.firstElementChild.style.overflowY = '';
    }
    App.syncBodyScrollLock();
  }
};

// Track where a press started so tapping/dragging an input or shifting a modal for the keyboard can never trigger backdrop-close
App._backdropPointerDownId = '';
App._lastInputFocusMs = 0;
document.addEventListener('pointerdown', e => {
  App._backdropPointerDownId = (e.target && e.target.id && App.ALL_MODALS.includes(e.target.id)) ? e.target.id : '';
}, true);

App.handleBackdropClose = function (e, id, customCloseFn = null) {
  if (!e || !e.target || e.target.id !== id) return;
  if (App._backdropPointerDownId !== id) return;
  if (Date.now() - (App._lastInputFocusMs || 0) < 450) return;
  App._backdropPointerDownId = '';
  if (typeof customCloseFn === 'function') customCloseFn();
  else App.closeModal(id);
};

// Dropdown Menu (Header '⋯')
App.closeAllDropdowns = function () {
  document.getElementById('headerMoreMenu')?.classList.add('hidden');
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
  const isDark = App.state.theme === 'dark';
  document.documentElement.classList.toggle('dark', isDark);
  const lbl = document.getElementById('themeLabel');
  if (lbl) lbl.textContent = isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode';
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', isDark ? '#131514' : '#f5f5f4');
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

App.openFocusPickerModal = function () {
  const day = App.state.activeDay;
  const cfg = App.getDayConfig(day);
  const iso = App.getIsoDateForDay(day);
  const curStatus = App.getDayStatusForDate ? App.getDayStatusForDate(iso) : '';
  const esc = App.escapeHtml;

  const titleEl = document.getElementById('focusPickerTitle');
  if (titleEl) titleEl.textContent = `${day} • Choose Focus`;

  const listEl = document.getElementById('focusPickerList');
  if (listEl) {
    const focusBtns = App.FOCUS_ORDER.map(id => {
      const f = App.FOCUSES[id];
      if (!f || f.privateModule) return '';
      const isSelected = id === cfg.focusId;
      const isSuggested = id === cfg.presetFocusId;
      return `<button onclick="App.overrideDayFocus('${id}')" class="w-full text-left px-3.5 py-2.5 rounded-xl border transition flex items-center justify-between gap-2 ${
        isSelected
          ? 'bg-sage-500/15 border-sage-500/50 text-stone-900 dark:text-stone-50 font-bold'
          : 'bg-stone-50 dark:bg-stone-900 hover:bg-stone-100 dark:hover:bg-stone-800 border-stone-200 dark:border-stone-800 text-stone-700 dark:text-stone-200 font-semibold'
      }">
        <span class="flex items-center gap-2 text-xs min-w-0">
          <span>${f.icon}</span>
          <span class="truncate">${esc(f.name)}</span>
        </span>
        <span class="flex items-center gap-1.5 shrink-0">
          ${isSuggested ? '<span class="px-1.5 py-0.5 rounded-md text-[10px] font-semibold bg-stone-200/80 dark:bg-stone-800 text-stone-500 dark:text-stone-400">Suggested</span>' : ''}
          ${isSelected ? '<span class="text-xs font-bold text-sage-600 dark:text-sage-400">✓</span>' : ''}
        </span>
      </button>`;
    }).join('');

    const statusBtns = `
      <div class="pt-2.5 mt-1 border-t border-stone-200 dark:border-stone-800 space-y-1.5">
        <div class="text-[10px] font-semibold uppercase tracking-wider text-stone-400 px-0.5">Taking the day off?</div>
        <div class="grid grid-cols-2 gap-1.5">
          <button onclick="App.setActiveDayStatus('sick')" class="px-3 py-2 rounded-xl border text-xs font-semibold transition flex items-center justify-center gap-1.5 ${
            curStatus === 'sick'
              ? 'bg-rose-500/15 border-rose-500/50 text-rose-700 dark:text-rose-300'
              : 'bg-stone-50 dark:bg-stone-900 hover:bg-rose-500/10 border-stone-200 dark:border-stone-800 text-stone-700 dark:text-stone-200'
          }"><span>🤒</span><span>Sick Day${curStatus === 'sick' ? ' ✓' : ''}</span></button>
          <button onclick="App.setActiveDayStatus('rest')" class="px-3 py-2 rounded-xl border text-xs font-semibold transition flex items-center justify-center gap-1.5 ${
            curStatus === 'rest'
              ? 'bg-amber-500/15 border-amber-500/50 text-amber-800 dark:text-amber-300'
              : 'bg-stone-50 dark:bg-stone-900 hover:bg-amber-500/10 border-stone-200 dark:border-stone-800 text-stone-700 dark:text-stone-200'
          }"><span>🛌</span><span>Rest Day${curStatus === 'rest' ? ' ✓' : ''}</span></button>
        </div>
      </div>`;

    listEl.innerHTML = focusBtns + statusBtns;
  }
  App.openModal('focusPickerModal');
};

App.setActiveDayStatus = function (status) {
  const day = App.state.activeDay;
  const iso = App.getIsoDateForDay(day);
  const cur = App.getDayStatusForDate ? App.getDayStatusForDate(iso) : '';
  const next = (status && status === cur) ? '' : (status === 'sick' || status === 'rest' ? status : '');
  if (!App.state.dayStatusByDate) App.state.dayStatusByDate = {};
  if (next) App.state.dayStatusByDate[iso] = next;
  else delete App.state.dayStatusByDate[iso];
  App.saveState();
  App.closeModal('focusPickerModal');
  if (App.syncNativeReminders) App.syncNativeReminders(false);
  if (App.hapticTap) App.hapticTap();
  App.renderAll();
  if (next === 'sick') App.showToast(`🤒 Marked ${day} as Sick Day — rest up!`);
  else if (next === 'rest') App.showToast(`🛌 Marked ${day} as Rest Day`);
  else App.showToast(`Cleared ${day} status ✓`);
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

App.overrideDayFocus = function (focusId) {
  const day = App.state.activeDay;
  if (!App.FOCUSES[focusId] || App.FOCUSES[focusId].privateModule) return;
  App.closeModal('focusPickerModal');
  const cfg = App.getDayConfig(day);
  if (focusId === cfg.presetFocusId) delete App.state.dayOverrides[day];
  else App.state.dayOverrides[day] = focusId;
  App.saveState();
  App.renderAll();
};

App.openBonusUnlockPrompt = function () {
  const inp = document.getElementById('quickAccessCodeInput');
  if (inp) inp.value = '';
  const err = document.getElementById('quickAccessCodeError');
  if (err) { err.textContent = ''; err.classList.add('hidden'); }
  App.openModal('passcodePromptModal');
  setTimeout(() => inp?.focus(), 60);
};

App.cycleBonusExercise = function () {
  const day = App.state.activeDay;
  if (!App.state.bonusSwaps) App.state.bonusSwaps = {};
  const len = (App.BONUS_EXERCISES && App.BONUS_EXERCISES.length) || 3;
  App.state.bonusSwaps[day] = ((App.state.bonusSwaps[day] || 0) + 1) % len;
  App.saveState();
  if (App.hapticTap) App.hapticTap();
  App.renderExercises();
};

App.cancelPasscodePrompt = function () {
  App.closeModal('passcodePromptModal');
  const cb = document.getElementById('enableOptionalBonusToggle');
  if (cb) cb.checked = !!App.state.enableOptionalBonus;
};

App.submitQuickAccessCode = function () {
  const inp = document.getElementById('quickAccessCodeInput');
  const err = document.getElementById('quickAccessCodeError');
  const val = inp ? inp.value : '';
  if (App.unlockPrivateModule(val)) {
    if (inp) inp.value = '';
    App.saveState();
    App.closeModal('passcodePromptModal');
    if (App.hapticTap) App.hapticTap();
    App.renderGearModalContents();
    App.renderAll();
    App.showToast('Optional Bonuses enabled ✓');
  } else if (err) {
    err.textContent = 'Incorrect access code.';
    err.classList.remove('hidden');
  }
};

// Simple 2-Button Swap Popup (Original: Another Move / In-Bed; Swapped: Another Move / Reset)
App._swapTargetExId = null;

App.getUnusedInBedSwapOptions = function (day, exId) {
  const dayExs = App.getDayExercises(day);
  const ex = dayExs.find(e => e.id === exId);
  if (!ex) return [];
  const curV = App.resolveVariant(ex, day);
  const curName = curV && curV.mode === 'bed' ? curV.name : '';
  const usedNames = new Set();
  dayExs.forEach(other => {
    if (other.id === exId) return;
    const ov = App.resolveVariant(other, day);
    if (ov && ov.mode === 'bed') usedNames.add(ov.name);
  });
  const opts = [];
  const seenNames = new Set();
  const ownBed = (ex.variants || []).find(v => v.mode === 'bed');
  if (ownBed) {
    const nm = App.formatCue(ownBed.name);
    if ((!usedNames.has(nm) || nm === curName) && !seenNames.has(nm)) {
      seenNames.add(nm);
      opts.push({ val: 'bed:self', name: nm });
    }
  }
  dayExs.forEach(other => {
    if (other.id === exId) return;
    const bedV = (other.variants || []).find(v => v.mode === 'bed');
    if (!bedV) return;
    const nm = App.formatCue(bedV.name);
    if ((!usedNames.has(nm) || nm === curName) && !seenNames.has(nm)) {
      seenNames.add(nm);
      opts.push({ val: `bed:${other.id}`, name: nm });
    }
  });
  return opts;
};

App.openSwapModal = function (exId) {
  const day = App.state.activeDay;
  const ex = App.getDayExercises(day).find(e => e.id === exId);
  if (!ex) return;
  const compat = App.getCompatibleVariants(ex);
  if (compat.length <= 1) return;

  App._swapTargetExId = exId;
  const curV = App.resolveVariant(ex, day);
  const isSwapped = !!curV.manualSwapped;
  const isInBed = curV.mode === 'bed';
  const fullIdxs = compat.map((v, i) => v.mode !== 'bed' ? i : -1).filter(i => i !== -1);
  const unusedBedOpts = App.getUnusedInBedSwapOptions(day, exId);

  const sub = document.getElementById('swapModalSubtitle');
  if (sub) sub.textContent = curV.name;

  const anotherBtn = document.getElementById('swapAnotherMoveBtn');
  if (anotherBtn) {
    let showAnother = false;
    if (isInBed) showAnother = unusedBedOpts.length > 1;
    else if (isSwapped) showAnother = fullIdxs.length > 2;
    else showAnother = fullIdxs.length > 1;
    anotherBtn.classList.toggle('hidden', !showAnother);
  }
  const bedBtn = document.getElementById('swapBedToggleBtn');
  if (bedBtn) {
    bedBtn.classList.toggle('hidden', isSwapped || isInBed || unusedBedOpts.length === 0);
    bedBtn.textContent = '🛏️ In-Bed Version';
  }
  const resetBtn = document.getElementById('swapResetDefaultBtn');
  if (resetBtn) {
    resetBtn.classList.toggle('hidden', !isSwapped && !isInBed);
  }

  App.openModal('swapModal');
};

App.applySwapVariantIdx = function (exId, nextVal) {
  const day = App.state.activeDay;
  const ex = App.getDayExercises(day).find(e => e.id === exId);
  if (!ex) return;
  const key = App.getSetKey(day, exId);
  const prev = (App.state.dayVariantSwaps && App.state.dayVariantSwaps[key] !== undefined) ? App.state.dayVariantSwaps[key] : 0;
  if (nextVal === 0 || nextVal == null) delete App.state.dayVariantSwaps[key];
  else App.state.dayVariantSwaps[key] = nextVal;
  App.saveState();
  App.closeModal('swapModal');
  App.renderAll();

  if (nextVal !== prev) {
    const newV = App.resolveVariant(ex, day);
    App.showToast(`Swapped to ${newV.name}`, () => {
      if (prev === 0 || prev == null) delete App.state.dayVariantSwaps[key];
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
  const key = App.getSetKey(day, exId);
  const rawSwap = App.state.dayVariantSwaps ? App.state.dayVariantSwaps[key] : 0;
  const curV = App.resolveVariant(ex, day);

  if (curV.mode === 'bed') {
    const opts = App.getUnusedInBedSwapOptions(day, exId);
    if (opts.length <= 1) return;
    let pos = opts.findIndex(o => o.val === rawSwap);
    if (pos === -1) pos = opts.findIndex(o => o.name === curV.name);
    const next = opts[(pos + 1) % opts.length];
    App.applySwapVariantIdx(exId, next.val);
    return;
  }

  const compat = App.getCompatibleVariants(ex);
  const fullIdxs = compat.map((v, i) => v.mode !== 'bed' ? i : -1).filter(i => i !== -1);
  if (fullIdxs.length <= 1) return;
  const curIdx = (Number.isInteger(rawSwap) ? rawSwap : 0) % compat.length;
  if (!curV.manualSwapped) {
    const firstAlt = fullIdxs.find(i => i !== 0);
    if (firstAlt !== undefined) App.applySwapVariantIdx(exId, firstAlt);
    return;
  }
  const altIdxs = fullIdxs.filter(i => i !== 0);
  if (altIdxs.length <= 1) return;
  const pos = altIdxs.indexOf(curIdx);
  const nextIdx = pos === -1 ? altIdxs[0] : altIdxs[(pos + 1) % altIdxs.length];
  App.applySwapVariantIdx(exId, nextIdx);
};

App.toggleSwapInBed = function () {
  const exId = App._swapTargetExId;
  const day = App.state.activeDay;
  const ex = App.getDayExercises(day).find(e => e.id === exId);
  if (!ex) return;
  const curV = App.resolveVariant(ex, day);
  if (curV.mode === 'bed') {
    App.applySwapVariantIdx(exId, 0);
  } else {
    const unused = App.getUnusedInBedSwapOptions(day, exId);
    if (unused.length) App.applySwapVariantIdx(exId, unused[0].val);
  }
};

App.resetSwapToDefault = function () {
  if (!App._swapTargetExId) return;
  App.applySwapVariantIdx(App._swapTargetExId, 0);
};

// Auto-Progression Nudge actions
App.acceptLevelUpNudge = function () {
  if (App.state.level < 3) {
    App.state.level++;
    App.state.dismissedLevelNudge = 0;
    App.saveState();
    App.renderAll();
    if (App.hapticTap) App.hapticTap(true);
    App.showToast(`Leveled up to Lv.${App.state.level}! 🎉`);
  }
};

App.dismissLevelUpNudge = function () {
  App.state.dismissedLevelNudge = App.state.level;
  App.saveState();
  App.renderBanners();
};

// Optional End-of-Day Feel Check-In (in Training Notes card) — uses active day's actual ISO date
App.logDayRpe = function (rpe) {
  const day = App.state.activeDay;
  const cfg = App.getDayConfig(day);
  const min = App.estimateDayMinutes(day);
  const iso = App.getIsoDateForDay(day);
  const [y, m, d] = iso.split('-').map(Number);
  const dateStr = new Date(y, (m || 1) - 1, d || 1).toLocaleDateString();
  const entry = {
    date: dateStr,
    isoDate: iso,
    time: iso === App.getIsoDate() ? App.getTimeHHMM() : '',
    day,
    focusId: cfg.focusId,
    focus: cfg.focus.short,
    level: App.state.level,
    rpe,
    min
  };
  const existingIdx = (App.state.sessionLogs || []).findIndex(s => s && (s.isoDate === iso || (s.date === dateStr && s.day === day)));
  if (existingIdx !== -1) {
    App.state.sessionLogs[existingIdx] = entry;
  } else {
    App.state.sessionLogs.unshift(entry);
    App.recordActivityForDate(iso, 2, false);
  }
  App.state.sessionLogs = App.state.sessionLogs.slice(0, 1000);
  App.saveState();
  if (App.hapticTap) App.hapticTap();
  const labels = { easy: '😌 Easy', right: '👍 Just Right', tough: '🔥 Tough' };
  App.renderNotesRpeState();
  App.renderBanners();
  App.showToast(`Logged feel (${day}): ${labels[rpe]}`);
};

// Detailed per-set analytics logging + exact undo on uncheck (always stamps the day tab's actual ISO date)
App.logCompletedSetEntry = function (day, ex, source = 'manual') {
  if (!ex) return;
  const cfg = App.getDayConfig(day);
  const v = App.resolveVariant(ex, day);
  const targetIso = App.getIsoDateForDay(day);
  const isPriv = !!(ex.isPrivate || ex.isBonus || App.isExercisePrivate(ex.id, day));
  const entry = {
    date: targetIso,
    day,
    time: targetIso === App.getIsoDate() ? App.getTimeHHMM() : '',
    focus: isPriv ? 'dexterity' : cfg.focusId,
    exId: ex.id,
    name: v.name,
    gear: v.gearTag || (v.mode === 'bed' ? 'In-Bed' : 'Bodyweight'),
    location: v.mode === 'bed' ? 'in_bed' : 'out_of_bed',
    energy: App.state.readiness === 'tired' ? 'low_energy' : 'fresh',
    level: App.state.level,
    sec: App.getTargetSec(ex, day),
    reps: App.getTargetReps(ex, day) || '',
    source,
    isPrivate: isPriv
  };
  if (!Array.isArray(App.state.setHistory)) App.state.setHistory = [];
  App.state.setHistory.unshift(entry);
  App.state.setHistory = App.state.setHistory.slice(0, 5000);
  if (!isPriv && App.snapshotDayTargetForDate) {
    App.snapshotDayTargetForDate(targetIso, App.getDayExercises(day).length);
  }
  App.recordActivityForDate(targetIso, 1, isPriv);
};

App.unlogCompletedSetEntry = function (day, exId) {
  let targetIso = App.getIsoDateForDay(day);
  let isPriv = App.isExercisePrivate(exId, day);
  if (Array.isArray(App.state.setHistory)) {
    const idx = App.state.setHistory.findIndex(s => s && s.exId === exId && s.date === targetIso);
    if (idx !== -1) {
      targetIso = App.state.setHistory[idx].date || targetIso;
      isPriv = !!App.state.setHistory[idx].isPrivate;
      App.state.setHistory.splice(idx, 1);
    }
  }
  App.recordActivityForDate(targetIso, -1, isPriv);
};

// Exercise Set Tracking (auto-logs detailed setHistory; unchecking cleanly reverses it; prompts Quick Score on final set of Boxing/Treadmill/Cycle)
App.toggleSet = function (exId, idx, totalSets) {
  const day = App.state.activeDay;
  const ex = App.findExerciseForDay(day, exId);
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
  const nowAllDone = arr.slice(0, totalSets).every(Boolean);
  if (wasAllDone !== nowAllDone && App._cardCollapseState) {
    const isBonus = !!(ex && (ex.isBonus || ex.isPrivate));
    delete App._cardCollapseState[isBonus ? `${day}:__bonus__` : `${day}:${exId}`];
  }
  App.saveState();
  App.renderAll();
  if (App.syncNativeReminders) App.syncNativeReminders(false);

  // If checking this set just completed a Boxing / Treadmill / Mini-Cycle exercise, prompt for optional score
  if (arr[idx] && !wasAllDone && nowAllDone && ex) {
    const v = App.resolveVariant(ex, day);
    if (v.tool === 'cardio' && ['boxing', 'treadmill', 'cycle-legs', 'cycle-arms'].includes(v.cardioType)) {
      App.openQuickScoreModal(ex.id, day);
    }
  }
};

App.markNextIncompleteSet = function (exId, targetDay = null, source = 'player') {
  const day = targetDay || App.state.activeDay;
  const ex = App.findExerciseForDay(day, exId);
  if (!ex) return false;
  const total = App.getTargetSets(ex, day);
  const key = App.getSetKey(day, exId);
  const existing = Array.isArray(App.state.completedSets[key]) ? App.state.completedSets[key] : [];
  const arr = App.getSetArray(day, exId, Math.max(existing.length, total));
  const nextIdx = arr.slice(0, total).findIndex(v => !v);
  if (nextIdx !== -1) {
    arr[nextIdx] = true;
    App.state.completedSets[key] = arr;
    App.logCompletedSetEntry(day, ex, source);
    if (arr.slice(0, total).every(Boolean) && App._cardCollapseState) {
      const isBonus = !!(ex.isBonus || ex.isPrivate);
      delete App._cardCollapseState[isBonus ? `${day}:__bonus__` : `${day}:${exId}`];
    }
    App.saveState();
    App.renderAll();
    if (App.syncNativeReminders) App.syncNativeReminders(false);
    return true;
  }
  return false;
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
  const targetIso = App.getIsoDateForDay(ctx.day || App.state.activeDay);
  const [y, m, d] = targetIso.split('-').map(Number);
  const dateStr = new Date(y, (m || 1) - 1, d || 1).toLocaleDateString();
  const entry = {
    date: dateStr,
    isoDate: targetIso,
    time: targetIso === App.getIsoDate() ? App.getTimeHHMM() : '',
    exId: ctx.exId || '',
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
    const rawInc = document.getElementById('qsTmInclineInput')?.value;
    entry.speed = document.getElementById('qsTmSpeedInput')?.value || App.state.treadmill.inclineWalkSpeed;
    entry.incline = (rawInc !== '' && rawInc != null) ? rawInc : App.state.treadmill.inclineLevel;
    summary = `Spd ${entry.speed} • Inc ${entry.incline}`;
  } else {
    entry.resistance = document.getElementById('qsCycleResInput')?.value || 'Moderate';
    summary = `${ctx.min}m (${entry.resistance})`;
  }
  App.state.cardioLogs.unshift(entry);
  App.state.cardioLogs = App.state.cardioLogs.slice(0, 1000);
  if (ctx.exId) App.recordLastPerformance(ctx.exId, summary);
  App.recordActivityForDate(targetIso, 1, false);
  App.saveState();
  App.closeModal('quickScoreModal');
  App.renderAll();
  if (App.hapticTap) App.hapticTap();
  App.showToast(`Saved: ${summary} ✓`);
};

// ---------------- WATER TRACKER & REMINDER SNOOZE ----------------
App.renderWaterCard = function () {
  const iso = App.getIsoDateForDay(App.state.activeDay);
  const dayMl = Number((App.state.waterLogs && App.state.waterLogs[iso])) || 0;
  const goalMl = App.getWaterGoalForDate ? App.getWaterGoalForDate(iso) : (App.state.waterGoalMl || 1000);
  const cupMl = App.state.waterCupMl || 200;
  const pct = Math.min(100, Math.round((dayMl / Math.max(1, goalMl)) * 100));

  const txt = document.getElementById('waterProgressText');
  if (txt) txt.textContent = `${dayMl} / ${goalMl} ml`;
  const bar = document.getElementById('waterProgressBar');
  if (bar) {
    bar.style.width = `${pct}%`;
    bar.className = `h-full transition-all duration-300 ${dayMl >= goalMl ? 'bg-sage-500' : 'bg-sky-500'}`;
  }
  const doneEl = document.getElementById('waterGoalDoneText');
  if (doneEl) doneEl.classList.toggle('hidden', dayMl < goalMl);
  const lastEl = document.getElementById('waterLastLogText');
  if (lastEl) {
    const times = (App.state.waterLogTimesByDate && Array.isArray(App.state.waterLogTimesByDate[iso])) ? App.state.waterLogTimesByDate[iso] : [];
    const lastTime = dayMl > 0 && times.length ? times[times.length - 1] : '';
    if (lastTime) {
      lastEl.textContent = dayMl >= goalMl ? `· Last: ${lastTime}` : `Last: ${lastTime}`;
      lastEl.classList.remove('hidden');
    } else {
      lastEl.textContent = '';
      lastEl.classList.add('hidden');
    }
  }
  const addBtn = document.getElementById('waterAddBtn');
  if (addBtn) addBtn.textContent = `💧 +${cupMl}ml`;
};

App.addWaterCup = function (fromNotification = false) {
  const iso = fromNotification ? App.getIsoDate() : App.getIsoDateForDay(App.state.activeDay);
  const cupMl = App.state.waterCupMl || 200;
  const goalMl = iso === App.getIsoDate()
    ? (App.state.waterGoalMl || 1000)
    : (App.getWaterGoalForDate ? App.getWaterGoalForDate(iso) : (App.state.waterGoalMl || 1000));
  const prev = Number((App.state.waterLogs && App.state.waterLogs[iso])) || 0;
  const next = Math.min(10000, prev + cupMl);
  if (!App.state.waterLogs) App.state.waterLogs = {};
  App.state.waterLogs[iso] = next;
  if (iso === App.getIsoDate()) {
    if (!App.state.waterLogTimesByDate) App.state.waterLogTimesByDate = {};
    if (!Array.isArray(App.state.waterLogTimesByDate[iso])) App.state.waterLogTimesByDate[iso] = [];
    App.state.waterLogTimesByDate[iso].push(App.getTimeHHMM());
    if (App.state.waterLogTimesByDate[iso].length > 50) {
      App.state.waterLogTimesByDate[iso] = App.state.waterLogTimesByDate[iso].slice(-50);
    }
  }
  if (App.snapshotWaterGoalForDate) App.snapshotWaterGoalForDate(iso, goalMl);
  App.saveState();
  App.renderWaterCard();
  if (prev < goalMl && next >= goalMl) {
    if (App.hapticTap) App.hapticTap(true);
    App.showToast(`Daily water goal hit! (${next} ml) 💧🎉`);
    clearTimeout(App._waterRemSyncTimer);
    if (App.syncNativeReminders) App.syncNativeReminders(false);
  } else {
    if (App.hapticTap) App.hapticTap();
    if (fromNotification) App.showToast(`Logged +${cupMl}ml (${next}/${goalMl} ml) 💧`);
    if (iso === App.getIsoDate() && App.syncNativeReminders) {
      clearTimeout(App._waterRemSyncTimer);
      App._waterRemSyncTimer = setTimeout(() => App.syncNativeReminders(false), 1200);
    }
  }
};

App.undoWaterCup = function () {
  const iso = App.getIsoDateForDay(App.state.activeDay);
  const cupMl = App.state.waterCupMl || 200;
  const prev = Number((App.state.waterLogs && App.state.waterLogs[iso])) || 0;
  if (prev <= 0) return;
  const next = Math.max(0, prev - cupMl);
  if (!App.state.waterLogs) App.state.waterLogs = {};
  if (App.state.waterLogTimesByDate && Array.isArray(App.state.waterLogTimesByDate[iso])) {
    App.state.waterLogTimesByDate[iso].pop();
    if (!App.state.waterLogTimesByDate[iso].length) delete App.state.waterLogTimesByDate[iso];
  }
  if (next > 0) {
    App.state.waterLogs[iso] = next;
  } else {
    delete App.state.waterLogs[iso];
    if (App.state.waterGoalsByDate) delete App.state.waterGoalsByDate[iso];
    if (App.state.waterLogTimesByDate) delete App.state.waterLogTimesByDate[iso];
  }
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

// ---------------- GEAR & SETTINGS MODAL ----------------
App.openGearModal = function () {
  App.renderGearModalContents();
  App.openModal('gearModal');
};

App.closeGearModal = function () {
  App.saveReminderSettings(false, true);
  App.saveTreadmillCalibration(true);
  App.closeModal('gearModal');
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
        <input id="remDayTime_${d}" type="time" value="${App.escapeHtml(timeVal)}" ${isOff ? 'disabled' : ''} onchange="App.saveReminderSettings(false)" class="flex-1 px-2 py-1 rounded-lg bg-white dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-[11px] disabled:opacity-40">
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
  setVal('waterGoalInput', App.state.waterGoalMl || 1000);
  setVal('remWaterIntervalSelect', String(rem.waterIntervalMin || 120));
  App.renderWaterSchedulePreview();
  const remFb = document.getElementById('remSaveFeedback');
  if (remFb) remFb.textContent = '';

  const bonusTog = document.getElementById('enableOptionalBonusToggle');
  if (bonusTog) bonusTog.checked = !!App.state.enableOptionalBonus;
  const priv = App.isPrivateVisible();
  document.getElementById('accessUnlockedView')?.classList.toggle('hidden', !priv);
  const fb = document.getElementById('accessCodeFeedback');
  if (fb) { fb.textContent = ''; fb.classList.add('hidden'); }
};

App.renderWaterSchedulePreview = function () {
  const el = document.getElementById('waterSchedulePreview');
  if (!el) return;
  const rem = App.state.reminders || App.DEFAULT_STATE.reminders;
  if (!rem.waterEnabled) {
    el.textContent = 'Water pings: Off';
    el.className = 'text-[10px] text-stone-400 font-medium pt-0.5';
    return;
  }
  const parseHHMM = s => {
    const m = typeof s === 'string' && s.match(/^([01]\d|2[0-3]):([0-5]\d)$/);
    return m ? parseInt(m[1], 10) * 60 + parseInt(m[2], 10) : null;
  };
  const todayName = App.getTodayDayName();
  const isWknd = todayName === 'Sat' || todayName === 'Sun';
  const useHol = rem.scheduleMode === 'holiday' || isWknd;
  const startStr = useHol ? (rem.holidayStartTime || '13:00') : (rem.workStartTime || '10:00');
  const endStr = rem.endTime || '21:00';
  const startM = parseHHMM(startStr) ?? (useHol ? 780 : 600);
  const endM = Math.max(startM, parseHHMM(endStr) ?? 1260);
  const step = Math.max(60, Number(rem.waterIntervalMin) || 120);
  const times = [];
  for (let m = startM; m <= endM && times.length < 16; m += step) {
    times.push(`${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`);
  }
  const goalMl = App.state.waterGoalMl || 1000;
  el.textContent = `Today: ${times.join(' · ')} (stops at ${goalMl} ml)`;
  el.className = 'text-[10px] text-sky-600 dark:text-sky-400 font-medium pt-0.5';
};

App.toggleRemDayOff = function (day, isOff) {
  const inp = document.getElementById(`remDayTime_${day}`);
  if (inp) {
    inp.disabled = !!isOff;
    if (isOff) inp.value = '';
  }
  App.saveReminderSettings(false);
};

App.renderReminderModeButtons = function () {
  const rem = App.state.reminders || App.DEFAULT_STATE.reminders;
  const mode = rem.scheduleMode || 'work';
  const act = 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-sm font-semibold';
  const inact = 'text-stone-500 dark:text-stone-400 font-medium';
  const wBtn = document.getElementById('remModeWorkBtn');
  const hBtn = document.getElementById('remModeHolidayBtn');
  if (wBtn) wBtn.className = `px-2 py-1 rounded-md text-[11px] transition ${mode === 'work' ? act : inact}`;
  if (hBtn) hBtn.className = `px-2 py-1 rounded-md text-[11px] transition ${mode === 'holiday' ? act : inact}`;
  const hint = document.getElementById('remHoursHint');
  if (hint) {
    const ws = rem.workStartTime || '10:00';
    const hs = rem.holidayStartTime || '13:00';
    hint.textContent = `Controls water ping hours & earliest workout nudge (${ws} Mon–Fri, ${hs} wknd/holiday).`;
  }
  App.renderWaterSchedulePreview();
};

App.setReminderScheduleMode = async function (mode) {
  if (!App.state.reminders) App.state.reminders = { ...App.DEFAULT_STATE.reminders, perDayTimes: {} };
  App.state.reminders.scheduleMode = mode === 'holiday' ? 'holiday' : 'work';
  App.saveState();
  App.renderReminderModeButtons();
  App.renderControls();
  if (App.syncNativeReminders) await App.syncNativeReminders(false);
  if (App.hapticTap) App.hapticTap();
  const ws = App.state.reminders.workStartTime || '10:00';
  const hs = App.state.reminders.holidayStartTime || '13:00';
  App.showToast(mode === 'holiday' ? `🌴 Holiday Mode: reminders start at ${hs}` : `💼 Work Mode: ${ws} Mon–Fri, ${hs} Sat–Sun`);
};

App.saveReminderSettings = async function (requestPerm = false, silent = false) {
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
  App.state.waterGoalMl = Number.isFinite(goalRaw) ? Math.max(400, Math.min(6000, Math.round(goalRaw))) : 1000;
  const todayIso = App.getIsoDate();
  if ((App.state.waterLogs && App.state.waterLogs[todayIso] > 0) || (App.state.waterGoalsByDate && App.state.waterGoalsByDate[todayIso])) {
    if (App.snapshotWaterGoalForDate) App.snapshotWaterGoalForDate(todayIso, App.state.waterGoalMl);
  }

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
    workoutSnoozedDate: (App.state.reminders && App.state.reminders.workoutSnoozedDate) || '',
    waterEnabled: !!document.getElementById('remWaterToggle')?.checked,
    waterIntervalMin: [60, 90, 120].includes(wInt) ? wInt : 120
  };

  App.saveState();
  App.renderWaterCard();
  App.renderReminderModeButtons();
  App.renderControls();
  if (App.syncNativeReminders) await App.syncNativeReminders(!!requestPerm);
  if (!silent) {
    if (App.hapticTap) App.hapticTap();
    const fb = document.getElementById('remSaveFeedback');
    if (fb) {
      fb.textContent = (App.isNativeAndroid && App.isNativeAndroid()) ? 'Saved ✓' : 'Saved ✓ (alerts run in Android app)';
      clearTimeout(App._remFbTimer);
      App._remFbTimer = setTimeout(() => { fb.textContent = ''; }, 2200);
    }
  }
};

App.toggleEquipment = function (eqId, enabled) {
  App.state.equipment[eqId] = !!enabled;
  App.saveState();
  App.renderGearModalContents();
  App.renderAll();
};

App.saveTreadmillCalibration = function (silent = false) {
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
  if (!silent) App.renderGearModalContents();
  App.renderAll();
  if (!silent) {
    if (App.hapticTap) App.hapticTap();
    const status = document.getElementById('tmSaveFeedback');
    if (status) {
      status.textContent = 'Saved ✓';
      clearTimeout(App._tmFbTimer);
      App._tmFbTimer = setTimeout(() => { status.textContent = ''; }, 1800);
    }
  }
};

App.handleOptionalBonusToggle = function (cb) {
  if (cb && cb.checked) {
    // Keep unchecked until the passcode is verified
    cb.checked = false;
    App.openBonusUnlockPrompt();
    return;
  }
  App.handleLockNow();
};

App.handleLockNow = function () {
  App.lockPrivateModule();
  App.saveState();
  App.closePerfLabModal();

  const guidedOpen = !document.getElementById('guidedModal')?.classList.contains('hidden');
  if (guidedOpen && App.guided.queue.some(s => s.isPrivate)) {
    App.closeGuidedWorkout();
  }

  if (App.hapticTap) App.hapticTap();
  App.renderGearModalContents();
  App.renderAll();
  App.showToast('Optional Bonuses hidden ✓');
};

App.submitNewPasscode = function () {
  const input = document.getElementById('newPasscodeInput');
  const fb = document.getElementById('accessCodeFeedback');
  const val = input ? input.value : '';
  if (App.updatePasscode(val)) {
    if (input) input.value = '';
    if (App.hapticTap) App.hapticTap();
    if (fb) {
      fb.textContent = 'Passcode updated ✓';
      fb.className = 'text-[11px] font-medium text-sage-500';
      fb.classList.remove('hidden');
    }
  } else {
    if (fb) {
      fb.textContent = 'Use at least 3 characters.';
      fb.className = 'text-[11px] font-medium text-rose-500';
      fb.classList.remove('hidden');
    }
  }
};

// ---------------- RENDERING ----------------
App.renderPrivateHeaderControls = function () {
  const priv = App.isPrivateVisible();
  document.getElementById('headerLockPrivateBtn')?.classList.toggle('hidden', !priv);
  document.getElementById('headerPrivateDivider')?.classList.toggle('hidden', !priv);
};

App.renderBanners = function () {
  // 1. Auto-Progression Level-Up Nudge Banner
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

  // 2. Weekly Backup Nudge (only if Gist auto-backup isn't connected)
  const bkEl = document.getElementById('backupReminderBanner');
  if (bkEl) {
    const now = Date.now();
    const sevenDaysMs = 7 * 86400000;
    const recentlyDismissed = App.state.backupReminderDismissedAt && (now - App.state.backupReminderDismissedAt) < sevenDaysMs;
    const recentlyBackedUp = App.state.lastBackupAt && (now - App.state.lastBackupAt) < sevenDaysMs;
    const hasMeaningfulProgress = Object.keys(App.state.activityDates || {}).length >= 5;
    const showBackupNudge = !App.hasCloudSync() && !recentlyDismissed && !recentlyBackedUp && hasMeaningfulProgress;
    bkEl.classList.toggle('hidden', !showBackupNudge);
  }
};

App.dismissBackupReminder = function () {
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
    const dayStatus = App.getDayStatusForDate ? App.getDayStatusForDate(App.getIsoDateForDay(day)) : '';
    const statusIcon = dayStatus === 'sick' ? '🤒' : dayStatus === 'rest' ? '🛌' : '';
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
        ${comp.allDone ? '<span class="hidden sm:inline text-[11px]">✓</span>' : comp.anySetDone ? `<span class="hidden sm:inline text-[9px] font-bold ${isSel ? 'text-white/90' : 'text-sage-500'}">${comp.completedSetsCount}/${comp.totalSetsCount}</span>` : (statusIcon ? `<span class="hidden sm:inline text-[11px]">${statusIcon}</span>` : '')}
      </span>
      <span class="sm:hidden text-[11px] leading-none mt-0.5">${comp.allDone ? '✓' : (!comp.anySetDone && statusIcon ? statusIcon : cfg.focus.icon)}</span>
      <span class="hidden sm:block text-[10px] truncate max-w-[74px] ${isSel ? 'text-white/85' : 'text-stone-400'}">${!comp.anySetDone && dayStatus ? (dayStatus === 'sick' ? 'Sick Day' : 'Rest Day') : `${cfg.focus.short}${cfg.isFocusOverridden ? '*' : ''}`}</span>
      ${comp.anySetDone && !comp.allDone
        ? `<span class="sm:hidden w-1.5 h-1.5 rounded-full ${isSel ? 'bg-white' : 'bg-emerald-500'} mt-0.5"></span>`
        : (isToday && !isSel ? '<span class="sm:hidden w-1 h-1 rounded-full bg-sage-500 mt-0.5"></span>' : '')}
    </button>`;
  }).join('');

  document.getElementById('activeDaysCount').textContent = `${activeDays}/7`;
  document.getElementById('weekStreakCount').textContent = `${App.getAutoWeeklyStreak()}w`;
};

App._cardCollapseState = {};

App.isExerciseCardCollapsed = function (day, cardId, isDone, isBonusCard = false) {
  const key = `${day}:${cardId}`;
  const override = App._cardCollapseState[key];
  if (override === 'expanded') return false;
  if (override === 'collapsed') return true;
  return isBonusCard ? true : !!isDone;
};

App.toggleCardCollapse = function (cardId, isDone = false, isBonusCard = false) {
  const day = App.state.activeDay;
  const key = `${day}:${cardId}`;
  const currentlyCollapsed = App.isExerciseCardCollapsed(day, cardId, isDone, isBonusCard);
  App._cardCollapseState[key] = currentlyCollapsed ? 'expanded' : 'collapsed';
  App.renderExercises();
};

App.renderExercises = function () {
  const day = App.state.activeDay;
  const cfg = App.getDayConfig(day);
  const exercises = App.getDayExercises(day);
  const estMin = App.estimateDayMinutes(day);
  const comp = App.getDayCompletion(day);

  document.getElementById('dayFocusTitle').textContent = `${day} • ${cfg.focus.name}`;
  document.getElementById('dayEstDurationBadge').textContent = `⏱️ ~${estMin} min`;

  // Sick / Rest Day Banner (when user marked this day off)
  const statusBanner = document.getElementById('dayStatusBanner');
  if (statusBanner) {
    const activeIso = App.getIsoDateForDay(day);
    const st = App.getDayStatusForDate ? App.getDayStatusForDate(activeIso) : '';
    if (st) {
      const txtEl = document.getElementById('dayStatusBannerText');
      if (st === 'sick') {
        statusBanner.className = 'px-3 py-2 rounded-xl border text-xs flex items-center justify-between gap-2 bg-rose-500/15 border-rose-500/35 text-rose-800 dark:text-rose-200';
        if (txtEl) txtEl.textContent = '🤒 Marked as Sick Day — rest up!';
      } else {
        statusBanner.className = 'px-3 py-2 rounded-xl border text-xs flex items-center justify-between gap-2 bg-amber-500/15 border-amber-500/35 text-amber-900 dark:text-amber-200';
        if (txtEl) txtEl.textContent = '🛌 Marked as Rest Day — recharge!';
      }
    } else {
      statusBanner.classList.add('hidden');
    }
  }

  // Day Completion Banner + Tomorrow Preview + 1-Tap RPE Checkout
  const doneBanner = document.getElementById('dayCompleteBanner');
  if (doneBanner) {
    if (comp.allDone) {
      const nextDay = App.DAYS[(App.DAYS.indexOf(day) + 1) % 7];
      const nextCfg = App.getDayConfig(nextDay);
      const nextMin = App.estimateDayMinutes(nextDay);
      const nextPrefix = day === App.getTodayDayName() ? 'Tomorrow' : 'Next';
      document.getElementById('dayCompleteNextText').textContent =
        `${day} Complete! ${nextPrefix} (${nextDay}): ${nextCfg.focus.icon} ${nextCfg.focus.name} (~${nextMin} min)`;
      doneBanner.classList.remove('hidden');
    } else {
      doneBanner.classList.add('hidden');
    }
  }

  const renderCard = (ex, isBonusCard = false) => {
    const v = App.resolveVariant(ex, day);
    const totalSets = App.getTargetSets(ex, day);
    const targetSec = App.getTargetSec(ex, day);
    const targetReps = App.getTargetReps(ex, day);
    const setsArr = App.getSetArray(day, ex.id, totalSets);
    const doneCount = setsArr.filter(Boolean).length;
    const isDone = setsArr.length > 0 && doneCount === setsArr.length;
    const cardId = isBonusCard ? '__bonus__' : ex.id;
    const isCollapsed = App.isExerciseCardCollapsed(day, cardId, isDone, isBonusCard);
    const isUni = App.isVariantUnilateral(ex, day);
    const lastPerf = (App.state.lastPerformance && App.state.lastPerformance[ex.id]) || '';

    const durLabel = App.formatShortDur(targetSec);
    const volLabel = targetReps ? `${totalSets} × ${durLabel} · ~${targetReps}` : `${totalSets} × ${durLabel}`;
    const bonusPill = isBonusCard
      ? `<span class="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 shrink-0">✨ Bonus</span>`
      : '';

    if (isCollapsed) {
      if (isBonusCard) {
        return `<button type="button" onclick="App.toggleCardCollapse('__bonus__', ${isDone}, true)" class="w-full text-left px-3.5 py-2.5 rounded-xl border transition flex items-center justify-between gap-2.5 ${
          isDone
            ? 'border-sage-500/35 bg-sage-500/10 hover:bg-sage-500/15'
            : 'border-dashed border-stone-300 dark:border-stone-700/80 bg-stone-50/50 dark:bg-stone-950/40 hover:border-amber-500/50 hover:bg-amber-500/[0.06]'
        }">
          <span class="flex items-center gap-2 min-w-0">
            ${isDone ? '<span class="w-5 h-5 rounded-full bg-sage-600 text-white text-[11px] font-bold flex items-center justify-center shrink-0">✓</span>' : '<span class="text-xs">✨</span>'}
            <span class="text-xs font-semibold ${isDone ? 'text-stone-700 dark:text-stone-200 line-through decoration-sage-500/60' : 'text-stone-600 dark:text-stone-300'}">Optional Bonus</span>
          </span>
          <span class="text-xs text-stone-400 shrink-0">▾</span>
        </button>`;
      }
      const rightSummary = !isDone && doneCount > 0 ? `${doneCount}/${totalSets} sets` : `${totalSets} × ${durLabel}`;
      return `<button type="button" onclick="App.toggleCardCollapse('${ex.id}', ${isDone}, false)" class="w-full text-left px-3.5 py-2.5 rounded-xl border transition flex items-center justify-between gap-2.5 ${
        isDone
          ? 'border-sage-500/35 bg-sage-500/10 hover:bg-sage-500/15'
          : 'border-stone-200 dark:border-stone-800 bg-stone-50/80 dark:bg-stone-950/70 hover:border-sage-500/40'
      }">
        <span class="flex items-center gap-2 min-w-0">
          ${isDone ? '<span class="w-5 h-5 rounded-full bg-sage-600 text-white text-[11px] font-bold flex items-center justify-center shrink-0">✓</span>' : ''}
          <span class="text-xs font-bold truncate ${isDone ? 'text-stone-700 dark:text-stone-200 line-through decoration-sage-500/60' : 'text-stone-900 dark:text-stone-100'}">${App.escapeHtml(v.name)}</span>
        </span>
        <span class="flex items-center gap-2 shrink-0 text-[11px] text-stone-500 dark:text-stone-400">
          <span class="font-medium">${App.escapeHtml(rightSummary)}</span>
          <span class="text-stone-400">▾</span>
        </span>
      </button>`;
    }

    const cadenceTag = !targetReps
      ? (v.breathCue ? ' • 4–6 breath' : v.subPhases ? ' • live intervals' : v.pacerBpm ? ` • ${v.pacerBpm} BPM` : '')
      : '';

    const gearPill = v.gearTag
      ? `<span class="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-stone-200/80 dark:bg-stone-800 text-stone-700 dark:text-stone-300">${App.escapeHtml(v.gearTag)}</span>`
      : '';
    const swapPill = isBonusCard
      ? ''
      : v.mode === 'bed'
        ? `<span class="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-sky-500/15 text-sky-700 dark:text-sky-300 border border-sky-500/30">🛏️ In Bed</span>`
        : v.manualSwapped
          ? `<span class="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-violet-500/15 text-violet-700 dark:text-violet-300 border border-violet-500/30">Alt Move</span>`
          : v.swappedForGear
            ? `<span class="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">Gear Swap</span>`
            : '';

    const playLabel = v.breathCue ? `▶ 🌬️ ${durLabel}` : v.tool === 'tapLab' ? `▶ ⚡ ${durLabel}` : v.tool === 'pacer' ? `▶ 🎵 ${durLabel}` : `▶ Play · ${durLabel}`;
    const primaryBtn = `<button onclick="App.openGuidedWorkout('${ex.id}')" class="px-3 py-1.5 rounded-lg text-[11px] font-bold ${
      v.tool === 'tapLab'
        ? 'bg-amber-600 hover:bg-amber-500'
        : v.tool === 'pacer'
          ? 'bg-sky-600 hover:bg-sky-500'
          : 'bg-sage-600 hover:bg-sage-500'
    } text-white transition shadow-sm" title="Start this exercise in full-screen player">${playLabel}</button>`;

    const swapBtn = isBonusCard
      ? `<button onclick="App.cycleBonusExercise()" class="px-2 py-1 rounded-lg text-[11px] text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-200/60 dark:hover:bg-stone-800 transition" title="Switch to another bonus move">↻ Swap</button>`
      : (v.canSwap
        ? `<button onclick="App.openSwapModal('${ex.id}')" class="px-2 py-1 rounded-lg text-[11px] text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-200/60 dark:hover:bg-stone-800 transition" title="Swap to another out-of-bed or in-bed move">↻ Swap</button>`
        : '');

    const setPills = setsArr.map((checked, idx) => {
      const sideTag = isUni ? ` (${idx % 2 === 0 ? 'L' : 'R'})` : '';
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
    const formattedSteps = (v.steps || []).map(s => {
      const clean = App.escapeHtml(App.formatCue(s));
      const labeled = clean.replace(/^(Start|Move|Tip|Setup):/, '<strong class="text-stone-800 dark:text-stone-100">$1:</strong>');
      return `<li>${labeled}</li>`;
    }).join('');

    return `<div class="p-3.5 sm:p-4 rounded-xl border transition space-y-2 ${
      isDone
        ? 'bg-sage-500/10 border-sage-500/40'
        : isBonusCard
          ? 'bg-amber-500/[0.04] dark:bg-amber-950/15 border-amber-500/30'
          : 'bg-stone-50/80 dark:bg-stone-950/70 border-stone-200 dark:border-stone-800'
    }">
      <div class="flex items-start justify-between gap-2.5">
        <div class="min-w-0 space-y-1">
          <div class="flex flex-wrap items-center gap-1.5">
            ${bonusPill}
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
        <div class="flex items-center gap-1">${swapBtn}<button type="button" onclick="App.toggleCardCollapse('${cardId}', ${isDone}, ${isBonusCard})" class="px-2 py-1 rounded-lg text-[11px] text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-200/60 dark:hover:bg-stone-800 transition" title="Collapse exercise">▴ Collapse</button></div>
      </div>

      <details class="guide-details text-[11px] text-stone-500 dark:text-stone-400">
        <summary class="cursor-pointer hover:text-sage-500 select-none font-medium inline-flex items-center gap-1">
          <span class="guide-chevron inline-block transition-transform duration-150">▸</span>
          <span>Form guide &amp; tips</span>
        </summary>
        <div class="mt-2 p-2.5 rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-1.5">
          ${App.DIAGRAMS[v.diagram] || ''}
          <ul class="list-disc pl-4 space-y-1 text-stone-600 dark:text-stone-300">${formattedSteps}</ul>
        </div>
      </details>
    </div>`;
  };

  let html = exercises.map(ex => renderCard(ex, false)).join('');

  // Discreet Optional Bonus at the bottom of every day (only rendered when enabled in Settings; starts collapsed by default)
  if (App.isPrivateVisible() && App.getBonusExerciseForDay) {
    const bonusEx = App.getBonusExerciseForDay(day);
    if (bonusEx) html += renderCard(bonusEx, true);
  }

  document.getElementById('exerciseListContainer').innerHTML = html;

  const pct = comp.totalSetsCount ? Math.round((comp.completedSetsCount / comp.totalSetsCount) * 100) : 0;
  document.getElementById('dayProgressText').textContent = `${comp.completedSetsCount}/${comp.totalSetsCount} sets (${comp.completedEx}/${comp.totalEx} moves)`;
  document.getElementById('dayProgressBar').style.width = `${pct}%`;
};

// Notes & Optional Feel Check-In
App.setNoteScope = function (scope) { App.state.noteScope = scope; App.saveState(); App.renderNotes(); };

App.renderNotesRpeState = function () {
  const day = App.state.activeDay;
  const iso = App.getIsoDateForDay(day);
  const [y, m, d] = iso.split('-').map(Number);
  const dateStr = new Date(y, (m || 1) - 1, d || 1).toLocaleDateString();
  const saved = (App.state.sessionLogs || []).find(s => s && (s.isoDate === iso || (s.date === dateStr && s.day === day)));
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
    if (App.state.privateActivityDates) delete App.state.privateActivityDates[todayIso];
    if (App.state.waterLogs) delete App.state.waterLogs[todayIso];
    if (App.state.waterGoalsByDate) delete App.state.waterGoalsByDate[todayIso];
    if (App.state.waterLogTimesByDate) delete App.state.waterLogTimesByDate[todayIso];
    if (App.state.dayStatusByDate) delete App.state.dayStatusByDate[todayIso];
    if (App.state.dayTargetsByDate) delete App.state.dayTargetsByDate[todayIso];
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
    App.state.bonusSwaps = {};
    Object.keys(App.state.activityDates || {}).forEach(iso => { if (iso >= weekStartIso) delete App.state.activityDates[iso]; });
    Object.keys(App.state.privateActivityDates || {}).forEach(iso => { if (iso >= weekStartIso) delete App.state.privateActivityDates[iso]; });
    Object.keys(App.state.waterLogs || {}).forEach(iso => { if (iso >= weekStartIso) delete App.state.waterLogs[iso]; });
    Object.keys(App.state.waterGoalsByDate || {}).forEach(iso => { if (iso >= weekStartIso) delete App.state.waterGoalsByDate[iso]; });
    Object.keys(App.state.waterLogTimesByDate || {}).forEach(iso => { if (iso >= weekStartIso) delete App.state.waterLogTimesByDate[iso]; });
    Object.keys(App.state.dayStatusByDate || {}).forEach(iso => { if (iso >= weekStartIso) delete App.state.dayStatusByDate[iso]; });
    Object.keys(App.state.dayTargetsByDate || {}).forEach(iso => { if (iso >= weekStartIso) delete App.state.dayTargetsByDate[iso]; });
    App.state.setHistory = (App.state.setHistory || []).filter(s => s && s.date < weekStartIso);
    App.state.sessionLogs = (App.state.sessionLogs || []).filter(s => !isFromThisWeek(s));
    App.state.cardioLogs = (App.state.cardioLogs || []).filter(c => !isFromThisWeek(c));
    App.state.holdPrs = (App.state.holdPrs || []).filter(h => !isFromThisWeek(h));
    App.state.tapHistory = (App.state.tapHistory || []).filter(t => !isFromThisWeek(t));
  } else if (scope === 'all') {
    toastMsg = 'All workout history cleared';
    App.state.completedSets = {};
    App.state.dayVariantSwaps = {};
    App.state.bonusSwaps = {};
    App.state.activityDates = {};
    App.state.privateActivityDates = {};
    App.state.waterLogs = {};
    App.state.waterGoalsByDate = {};
    App.state.waterLogTimesByDate = {};
    App.state.dayStatusByDate = {};
    App.state.dayTargetsByDate = {};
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
  if (App.pushGistSyncNow && App.hasCloudSync()) App.pushGistSyncNow(false);
  if (App.syncNativeReminders) App.syncNativeReminders(false);
  App.closeModal('clearHistoryModal');
  App.renderAll();
  App.showToast(toastMsg, () => {
    try {
      App.state = App.sanitizeImportedState(JSON.parse(prevStateJson));
      App.saveState();
      if (App.pushGistSyncNow && App.hasCloudSync()) App.pushGistSyncNow(false);
      if (App.syncNativeReminders) App.syncNativeReminders(false);
      App.renderAll();
    } catch (e) {}
  });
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
  if (!document.getElementById('headerMoreMenu')?.classList.contains('hidden')) {
    App.closeAllDropdowns();
    return true;
  }
  if (!document.getElementById('guidedModal')?.classList.contains('hidden')) {
    App.closeGuidedWorkout();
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
  if (!document.getElementById('gearModal')?.classList.contains('hidden')) {
    App.closeGearModal();
    return true;
  }
  const simpleModals = ['clearHistoryModal', 'focusPickerModal', 'swapModal', 'quickScoreModal', 'quickBoostModal', 'syncModal'];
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

// PWA Offline Service Worker (manifest.json + PNG icons are linked statically in index.html for crisp taskbar/home icons)
App.initPWA = function () {
  try {
    const isRemoteOrWeb = !App.isNativeAndroid || !App.isNativeAndroid() || location.hostname !== 'localhost';
    if (isRemoteOrWeb && 'serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  } catch (e) {}
};

App.renderVersionBadge = function () {
  const mode = (App.isNativeAndroid && App.isNativeAndroid()) ? 'Android Live' : 'Web';
  const label = `${App.APP_VERSION || 'v4.27'} · ${mode}`;
  const m = document.getElementById('menuVersionLabel');
  if (m) m.textContent = label;
  const f = document.getElementById('footerVersionLabel');
  if (f) f.textContent = label;
};

App.forceAppRefresh = async function () {
  App.closeAllDropdowns();
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    if (App.showToast) App.showToast('You are offline — keeping cached app safe.');
    return;
  }
  if (App.showToast) App.showToast('Checking for latest version...');
  try {
    if ((App._syncDirty || (App.hasUnsyncedLocalChanges && App.hasUnsyncedLocalChanges())) && App.hasCloudSync && App.hasCloudSync() && App.pushGistSyncNow) {
      await App.pushGistSyncNow(false);
    }
    const res = await fetch('./index.html', { cache: 'reload' });
    if (!res || !res.ok) throw new Error('offline');
    if ('caches' in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map(k => caches.delete(k)));
    }
    // Overwrite Android WebView's 10-minute HTTP disk cache for every local app asset before reloading
    const appAssets = [
      './css/styles.css', './js/config.js', './js/exercises.js', './js/state.js',
      './js/native-android.js', './js/audio.js', './js/labs.js', './js/guided.js',
      './js/sync.js', './js/app.js'
    ];
    await Promise.all(appAssets.map(u => fetch(u, { cache: 'reload' }).catch(() => {})));
    if ('serviceWorker' in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map(r => r.update()));
    }
    location.reload();
  } catch (e) {
    if (App.showToast) App.showToast('No connection — staying on offline version.');
  }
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
      Object.entries({ ...App.state.dayVariantSwaps }).forEach(([key, swapVal]) => {
        if (typeof swapVal === 'string' && swapVal.startsWith('bed:')) {
          delete App.state.dayVariantSwaps[key];
          return;
        }
        const [d, exId] = key.split(':');
        const ex = d && exId ? App.findExerciseForDay(d, exId) : null;
        if (ex) {
          const compat = App.getCompatibleVariants(ex);
          const v = compat[swapVal % compat.length];
          if (v && v.mode === 'bed') delete App.state.dayVariantSwaps[key];
        } else {
          delete App.state.dayVariantSwaps[key];
        }
      });
    }
    try { localStorage.setItem(App.STORAGE_KEY, JSON.stringify(App.state)); } catch (e) {}
  }
  App._lastActiveIsoDate = todayIso;
  App.state.activeDay = App.getTodayDayName();
  if (App.state.readiness === 'tight') App.state.readiness = 'fresh';
};

// Auto-switch to Today, flush pending Gist sync on background, and auto-pull latest changes on focus
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') {
    if (App.flushCloudSyncIfDirty) App.flushCloudSyncIfDirty();
    return;
  }
  if (document.visibilityState === 'visible') {
    const todayIso = App.getIsoDate();
    if (App._lastActiveIsoDate && todayIso !== App._lastActiveIsoDate) {
      App.performNewDayRolloverIfNeeded();
      App.syncWeekStartIfClean();
      App.renderAll();
      if (App.syncNativeReminders) App.syncNativeReminders(false);
    }
    if (App.autoPullGistOnFocus) App.autoPullGistOnFocus();
  }
});

// Mobile keyboard visibility helper: keeps Training Notes AND popup modal inputs visible above Android keyboard without double-padding when resizes-content already shrank the viewport
App.initKeyboardScrollHelper = function () {
  if (App._kbHelperBound) return;
  App._kbHelperBound = true;
  let clearSpacerTimer = null;
  let liftTimer = null;
  let activeModalBackdrop = null;
  let activeModalCard = null;
  let baselineHeight = window.innerHeight || 0;

  const isTextField = el => {
    if (!el) return false;
    const tag = (el.tagName || '').toUpperCase();
    if (tag === 'TEXTAREA') return true;
    if (tag === 'INPUT') {
      const t = (el.type || 'text').toLowerCase();
      return !['checkbox', 'radio', 'range', 'button', 'submit', 'file', 'color'].includes(t);
    }
    return false;
  };

  const clearLift = () => {
    clearTimeout(liftTimer);
    document.body.style.paddingBottom = '';
    if (activeModalBackdrop) {
      activeModalBackdrop.style.paddingBottom = '';
      activeModalBackdrop = null;
    }
    if (activeModalCard) {
      activeModalCard.style.maxHeight = '';
      activeModalCard.style.overflowY = '';
      activeModalCard = null;
    }
  };

  const getKeyboardMetrics = () => {
    const vv = window.visualViewport;
    const vvShrink = vv ? Math.max(0, window.innerHeight - vv.height) : 0;
    const layoutShrink = Math.max(0, baselineHeight - window.innerHeight);
    return { vvShrink, layoutShrink };
  };

  const applySpacerAndScroll = (el, immediate = false) => {
    if (!isTextField(el)) return;
    clearTimeout(clearSpacerTimer);
    clearTimeout(liftTimer);
    const isMobile = (App.isNativeAndroid && App.isNativeAndroid()) || window.innerWidth <= 768 || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
    const modalBackdrop = el.closest('.fixed');

    const doLift = () => {
      if (document.activeElement !== el) return;
      const { vvShrink, layoutShrink } = getKeyboardMetrics();
      if (modalBackdrop) {
        if (activeModalBackdrop && activeModalBackdrop !== modalBackdrop) clearLift();
        activeModalBackdrop = modalBackdrop;
        activeModalCard = modalBackdrop.firstElementChild || null;
        // If resizes-content already shrank window.innerHeight, do NOT add double paddingBottom!
        if (layoutShrink > 100) {
          modalBackdrop.style.paddingBottom = '';
        } else if (vvShrink > 80) {
          modalBackdrop.style.paddingBottom = `${Math.round(vvShrink + 20)}px`;
        } else {
          modalBackdrop.style.paddingBottom = '';
        }
        if (activeModalCard) {
          activeModalCard.style.maxHeight = '100%';
          activeModalCard.style.overflowY = 'auto';
        }
      } else if (isMobile || vvShrink > 80) {
        if (activeModalBackdrop) clearLift();
        const padPx = vvShrink > 80 ? Math.round(vvShrink + 24) : (layoutShrink > 100 ? 48 : 300);
        document.body.style.paddingBottom = `${padPx}px`;
      }
      try { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) {}
    };

    if (modalBackdrop && !immediate) {
      liftTimer = setTimeout(doLift, 60);
    } else {
      doLift();
    }

    const scrollIt = () => {
      if (document.activeElement !== el) return;
      try { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) {}
    };
    setTimeout(scrollIt, 200);
    setTimeout(scrollIt, 400);
  };

  const handleViewportChange = () => {
    const { vvShrink, layoutShrink } = getKeyboardMetrics();
    if (!isTextField(document.activeElement)) {
      if (window.innerHeight > baselineHeight) baselineHeight = window.innerHeight;
      if (vvShrink < 80 && layoutShrink < 80) clearLift();
      return;
    }
    // Keyboard was dismissed (e.g. Pixel back gesture) even though input still has focus
    if (vvShrink < 80 && layoutShrink < 80 && (activeModalBackdrop || document.body.style.paddingBottom)) {
      clearLift();
      return;
    }
    applySpacerAndScroll(document.activeElement, true);
  };

  document.addEventListener('focusin', e => {
    if (isTextField(e.target)) {
      if (!activeModalBackdrop && !document.body.style.paddingBottom) {
        baselineHeight = Math.max(baselineHeight, window.innerHeight || 0);
      }
      App._lastInputFocusMs = Date.now();
      applySpacerAndScroll(e.target, false);
    }
  });
  document.addEventListener('focusout', () => {
    clearTimeout(clearSpacerTimer);
    clearSpacerTimer = setTimeout(() => {
      if (!isTextField(document.activeElement)) clearLift();
    }, 180);
  });
  window.addEventListener('resize', handleViewportChange);
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', handleViewportChange);
  }
};

// Bootstrap on DOM Ready
App.init = function () {
  App.initPWA();
  App.initKeyboardScrollHelper();
  App.renderVersionBadge();
  App.syncWeekStartIfClean();
  App.performNewDayRolloverIfNeeded();
  App.applyTheme();
  App.syncAudioControlsUI();
  App.renderAll();
  if (App.initNativeAndroid) App.initNativeAndroid();
  if (App.state.gistToken && App.state.gistId) App.pullGistSyncNow(true);
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', App.init);
} else {
  App.init();
}
