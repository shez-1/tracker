// Performance Labs: Reflex Tap Lab (Bonus), Rhythm Pacer, Progress Overview & Editable All Activity History
window.App = window.App || {};

App._lastBurstTapBySide = { left: 0, right: 0 };
App.BURST_SLAM_GUARD_MS = 40;

App.isBurstSlam = function (side = 'left') {
  const key = side === 'right' ? 'right' : 'left';
  const now = performance.now();
  if (now - (App._lastBurstTapBySide[key] || 0) < App.BURST_SLAM_GUARD_MS) return true;
  App._lastBurstTapBySide[key] = now;
  return false;
};

App.recordTapBenchmark = function (modeLabel, durSec, count, splits) {
  const tps = +(count / Math.max(1, durSec)).toFixed(1);
  const firstSplit = (splits && splits[0]) || 1;
  const lastSplit = (splits && splits[splits.length - 1]) || 0;
  const consistency = Math.max(0, Math.min(100, Math.round((lastSplit / firstSplit) * 100)));
  App.state.tapHistory.unshift({
    date: new Date().toLocaleDateString(),
    isoDate: App.getIsoDate(),
    time: App.getTimeHHMM(),
    mode: modeLabel,
    dur: durSec,
    count,
    tps,
    consistency
  });
  App.state.tapHistory = App.state.tapHistory.slice(0, 500);
  return { tps, firstSplit, lastSplit, consistency };
};

// ---------------- REFLEX TAP LAB (2 Big Hand Pads — Private module only) ----------------
App.tapLab = {
  dur: 20, rem: 20, running: false, paused: false,
  count: 0, left: 0, right: 0, splits: [], linkedExId: null, linkedDay: null,
  iv: null, restIv: null, restRem: 0, restPaused: false
};
App._tapLabLastTickMs = 0;
App._tapRestLastTickMs = 0;
App._tapRestAccSec = 0;

App.openTapLabModal = function (exId = null, dur = null, day = null) {
  if (!App.isPrivateVisible()) return;
  App.tapLab.linkedExId = exId;
  App.tapLab.linkedDay = exId ? (day || App.state.activeDay) : null;
  if (dur) {
    App.tapLab.dur = [20, 30, 40].includes(dur) ? dur : (dur > 35 ? 40 : dur > 25 ? 30 : 20);
  }
  const badge = document.getElementById('tapLabLinkedBadge');
  if (badge) badge.textContent = exId ? 'Linked: Auto-logs set & starts rest on completion' : '';
  App.resetTapLab();
  App.renderTapHistory();
  App.openModal('tapLabModal');
};

App.closeTapLabModal = function () {
  clearInterval(App.tapLab.iv);
  clearInterval(App.tapLab.restIv);
  App.tapLab.running = false;
  App.closeModal('tapLabModal');
};

App.setTapLabDuration = function (d) {
  App.tapLab.dur = d;
  App.resetTapLab();
};

App.resetTapLab = function () {
  clearInterval(App.tapLab.iv);
  clearInterval(App.tapLab.restIv);
  App.tapLab = {
    ...App.tapLab, rem: App.tapLab.dur, running: false, paused: false,
    count: 0, left: 0, right: 0, splits: Array(Math.ceil(App.tapLab.dur / 4)).fill(0),
    restRem: 0, restPaused: false
  };
  [20, 30, 40].forEach(d => {
    const b = document.getElementById(`tapDurBtn${d}`);
    if (b) {
      b.className = `px-3 py-1 rounded-lg text-[11px] font-semibold border transition ${
        App.tapLab.dur === d
          ? 'bg-sage-600 text-white border-sage-600'
          : 'bg-white dark:bg-stone-950 text-stone-600 dark:text-stone-300 border-stone-200 dark:border-stone-800'
      }`;
    }
  });
  document.getElementById('tapLabAutoRestBanner')?.classList.add('hidden');
  document.getElementById('tapLabActiveControls')?.classList.add('hidden');
  const tapPBtn = document.getElementById('tapActivePauseBtn');
  if (tapPBtn) tapPBtn.textContent = 'Pause Set ⏸';
  const tapRBtn = document.getElementById('tapRestPauseBtn');
  if (tapRBtn) tapRBtn.textContent = 'Pause Rest ⏸';
  App._tapElapsedMs = 0;
  App.updateTapLabUI();
};

App.handleTapPadTouch = function (e, side) {
  if (e) e.preventDefault();
  const touches = (e && e.changedTouches && e.changedTouches.length) ? Math.min(2, e.changedTouches.length) : 1;
  for (let i = 0; i < touches; i++) App.registerTapSide(side, i > 0);
};

App.registerTapSide = function (side, skipGuard = false) {
  if (App.tapLab.restRem > 0 || App.tapLab.paused) return;
  if (!skipGuard && App.isBurstSlam(side)) return;

  if (!App.tapLab.running) {
    if (App.tapLab.rem <= 0) App.resetTapLab();
    App.tapLab.running = true;
    App._tapLabLastTickMs = performance.now();
    App._tapElapsedMs = (App.tapLab.dur - App.tapLab.rem) * 1000;
    document.getElementById('tapLabActiveControls')?.classList.remove('hidden');
    App.tapLab.iv = setInterval(() => {
      const now = performance.now();
      if (App.tapLab.paused) { App._tapLabLastTickMs = now; return; }
      App._tapElapsedMs += (now - App._tapLabLastTickMs);
      App._tapLabLastTickMs = now;
      App.tapLab.rem = Math.max(0, App.tapLab.dur - App._tapElapsedMs / 1000);
      if (App.tapLab.rem <= 0) App.finishTapRun();
      App.updateTapLabUI();
    }, 100);
  }

  App.tapLab.count++;
  if (side === 'right') App.tapLab.right++;
  else App.tapLab.left++;
  const padEl = document.getElementById(side === 'right' ? 'padRight' : 'padLeft');
  if (padEl) {
    padEl.classList.add('scale-95', 'border-sage-500', 'bg-sage-500/20');
    setTimeout(() => padEl.classList.remove('scale-95', 'border-sage-500', 'bg-sage-500/20'), 90);
  }
  const splitIdx = Math.min(App.tapLab.splits.length - 1, Math.floor((App.tapLab.dur - App.tapLab.rem) / 4));
  if (App.tapLab.splits[splitIdx] !== undefined) App.tapLab.splits[splitIdx]++;
  App.updateTapLabUI();
};

App.toggleTapActivePause = function () {
  App.tapLab.paused = !App.tapLab.paused;
  App._tapLabLastTickMs = performance.now();
  document.getElementById('tapActivePauseBtn').textContent = App.tapLab.paused ? 'Resume Set ▶' : 'Pause Set ⏸';
};

App.finishTapRun = function () {
  clearInterval(App.tapLab.iv);
  App.tapLab.running = false;
  document.getElementById('tapLabActiveControls')?.classList.add('hidden');
  App.playChime();
  const modeLabel = (App.tapLab.left > 0 && App.tapLab.right > 0) ? 'Both Hands' : (App.tapLab.right > 0 ? 'Right Hand' : 'Left Hand');
  const stats = App.recordTapBenchmark(modeLabel, App.tapLab.dur, App.tapLab.count, App.tapLab.splits);
  let loggedViaSet = false;
  if (App.tapLab.linkedExId) {
    App.recordLastPerformance(App.tapLab.linkedExId, `${App.tapLab.count} taps (${stats.tps}/s)`);
    if (App.markNextIncompleteSet) loggedViaSet = !!App.markNextIncompleteSet(App.tapLab.linkedExId, App.tapLab.linkedDay, 'tap_lab');
  }
  if (!loggedViaSet) {
    App.recordActivityToday(1, true);
    App.saveState();
  }
  App.renderTapHistory();

  const totalRest = App.getRestDuration();
  App.tapLab.restRem = totalRest;
  App.tapLab.restPaused = false;
  App._tapRestLastTickMs = performance.now();
  App._tapRestAccSec = 0;
  document.getElementById('tapLabAutoRestBanner')?.classList.remove('hidden');
  const tapRBtn = document.getElementById('tapRestPauseBtn');
  if (tapRBtn) tapRBtn.textContent = 'Pause Rest ⏸';
  document.getElementById('tapRestCountdown').textContent = `${App.tapLab.restRem}s`;

  App.tapLab.restIv = setInterval(() => {
    const now = performance.now();
    if (App.tapLab.restPaused) { App._tapRestLastTickMs = now; return; }
    App._tapRestAccSec += (now - App._tapRestLastTickMs) / 1000;
    App._tapRestLastTickMs = now;
    const wholeSec = Math.floor(App._tapRestAccSec);
    if (wholeSec < 1) return;
    App._tapRestAccSec -= wholeSec;
    App.tapLab.restRem = Math.max(0, App.tapLab.restRem - wholeSec);
    document.getElementById('tapRestCountdown').textContent = `${App.tapLab.restRem}s`;
    if (App.tapLab.restRem <= 0) App.skipTapRest();
  }, 250);
};

App.toggleTapRestPause = function () {
  App.tapLab.restPaused = !App.tapLab.restPaused;
  App._tapRestLastTickMs = performance.now();
  document.getElementById('tapRestPauseBtn').textContent = App.tapLab.restPaused ? 'Resume Rest ▶' : 'Pause Rest ⏸';
};

App.skipTapRest = function () {
  clearInterval(App.tapLab.restIv);
  App.playPing();
  App.resetTapLab();
};

App.updateTapLabUI = function () {
  document.getElementById('tapLabTimeDisplay').textContent = `${App.tapLab.rem.toFixed(1)}s`;
  document.getElementById('tapLabCountDisplay').textContent = App.tapLab.count;
  const elapsed = Math.max(0.5, App.tapLab.dur - App.tapLab.rem);
  document.getElementById('tapLabCurrentTps').textContent = `${App.tapLab.count ? (App.tapLab.count / elapsed).toFixed(1) : '0.0'}/s`;
  document.getElementById('tapLeftCount').textContent = `${App.tapLab.left} taps`;
  document.getElementById('tapRightCount').textContent = `${App.tapLab.right} taps`;
};

App.renderTapHistory = function () {
  const esc = App.escapeHtml;
  document.getElementById('tapLabHistoryList').innerHTML = App.state.tapHistory.length
    ? App.state.tapHistory.map(h => `<div class="p-2 rounded-lg bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 flex justify-between text-[11px]"><span>${esc(h.date)} • ${esc(h.mode)} (${esc(h.dur)}s)</span><span class="font-bold text-amber-500">${esc(h.count)} taps (${esc(h.tps)}/s)</span></div>`).join('')
    : '<div class="text-[11px] text-stone-400">No saved runs yet.</div>';
};

App.clearTapHistory = function () {
  App.state.tapHistory = [];
  App.saveState();
  App.renderTapHistory();
};

// ---------------- RHYTHM PACER, MAX HOLD PR, CARDIO LOGGER & VISUAL PROGRESS ----------------
App.pacer = {
  bpm: 120, baseBpm: 120, dur: 30, rem: 30, elapsed: 0,
  running: false, left: true, linkedExId: null, linkedDay: null,
  iv: null, secIv: null, restIv: null, restRem: 0, restPaused: false
};
App._pacerLastTickMs = 0;
App._pacerAccSec = 0;
App._pacerRestLastTickMs = 0;
App._pacerRestAccSec = 0;
App.glideState = { activePointerId: null, lastX: null, dir: 0, peakX: null, reversals: [], count: 0, lastSpanPx: 0 };

App.renderPersonalBestsStrip = function () {
  const el = document.getElementById('perfPersonalBestsStrip');
  if (!el) return;
  const priv = App.isPrivateVisible();
  const totalSets = (App.state.setHistory || []).filter(s => s && (priv || !s.isPrivate)).length;
  const effDates = App.getEffectiveActivityDates ? App.getEffectiveActivityDates() : (App.state.activityDates || {});
  const activeDaysTotal = Object.values(effDates).filter(v => Number(v) > 0).length;
  const streakWeeks = App.getAutoWeeklyStreak ? App.getAutoWeeklyStreak() : 0;
  const waterVals = Object.values(App.state.waterLogs || {}).map(Number).filter(v => Number.isFinite(v) && v > 0);
  const avgWater = waterVals.length ? Math.round(waterVals.reduce((a, b) => a + b, 0) / waterVals.length) : 0;
  el.innerHTML = `
    <div class="p-2 rounded-xl bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-center">
      <div class="text-[10px] uppercase text-stone-400">Sets Logged</div>
      <div class="text-xs sm:text-sm font-bold text-sage-500 tabular-nums mt-0.5">${totalSets}</div>
    </div>
    <div class="p-2 rounded-xl bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-center">
      <div class="text-[10px] uppercase text-stone-400">Active Days</div>
      <div class="text-xs sm:text-sm font-bold text-teal-500 tabular-nums mt-0.5">${activeDaysTotal}</div>
    </div>
    <div class="p-2 rounded-xl bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-center">
      <div class="text-[10px] uppercase text-stone-400">Week Streak</div>
      <div class="text-xs sm:text-sm font-bold text-amber-500 tabular-nums mt-0.5">🔥 ${streakWeeks}w</div>
    </div>
    <div class="p-2 rounded-xl bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-center">
      <div class="text-[10px] uppercase text-stone-400">Avg Water</div>
      <div class="text-xs sm:text-sm font-bold text-sky-500 tabular-nums mt-0.5">${avgWater ? `${avgWater} ml` : '—'}</div>
    </div>`;
};

App._selectedActivityHeatmapIso = '';
App._selectedWaterHeatmapIso = '';

App.selectHeatmapDay = function (kind, iso) {
  if (kind === 'water') {
    App._selectedWaterHeatmapIso = App._selectedWaterHeatmapIso === iso ? '' : iso;
  } else {
    App._selectedActivityHeatmapIso = App._selectedActivityHeatmapIso === iso ? '' : iso;
  }
  App.renderProgressCharts();
};

// Render 28-Day Activity Grid (by exercises done), 28-Day Water Grid (by daily target %), Focus Mix & Most-Done
App.renderProgressCharts = function () {
  const priv = App.isPrivateVisible();
  const visibleSets = (App.state.setHistory || []).filter(s => s && (priv || !s.isPrivate));
  const effDates = App.getEffectiveActivityDates ? App.getEffectiveActivityDates() : (App.state.activityDates || {});
  const today = new Date();

  // Group sets by ISO date so each day's square reflects exercises done vs that day's target
  const setsByDate = {};
  visibleSets.forEach(s => {
    if (!s || !s.date) return;
    if (!setsByDate[s.date]) setsByDate[s.date] = [];
    setsByDate[s.date].push(s);
  });

  // 1. Last 28 Days Activity Grid (green gradient by exercises completed)
  const hmEl = document.getElementById('progressHeatmapGrid');
  if (hmEl) {
    const cells = [];
    let activeLast28 = 0;
    let selectedSummary = '';
    for (let i = 27; i >= 0; i--) {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
      const iso = App.getIsoDate(d);
      const daySets = setsByDate[iso] || [];
      const uniqueEx = new Set(daySets.map(s => s.exId || s.name || 'move'));
      const doneEx = uniqueEx.size;
      const targetEx = App.getExerciseTargetForDate ? App.getExerciseTargetForDate(iso, daySets) : 3;
      const pts = effDates[iso] || 0;
      const hasAny = doneEx > 0 || pts > 0;
      if (hasAny) activeLast28++;

      const ratio = targetEx > 0 ? doneEx / targetEx : 0;
      let cls = 'bg-stone-200/70 dark:bg-stone-800/80';
      if (hasAny) {
        if (ratio >= 1) cls = 'bg-emerald-600 dark:bg-emerald-400';
        else if (ratio >= 0.75) cls = 'bg-emerald-500/85 dark:bg-emerald-500/80';
        else if (ratio >= 0.5) cls = 'bg-emerald-400/75 dark:bg-emerald-600/70';
        else cls = 'bg-emerald-300/75 dark:bg-emerald-800/85';
      }

      const isSel = App._selectedActivityHeatmapIso === iso;
      const ringCls = isSel
        ? 'ring-2 ring-stone-900 dark:ring-white ring-offset-1 dark:ring-offset-stone-900'
        : (i === 0 ? 'ring-2 ring-sage-500 ring-offset-1 dark:ring-offset-stone-900' : '');
      const statusTxt = doneEx > 0
        ? `${doneEx}/${targetEx} exercises`
        : (pts > 0 ? 'Active' : 'Rest');
      const shortDate = App.formatShortIsoDate(iso);
      const label = `${shortDate}${i === 0 ? ' (Today)' : ''} · ${statusTxt}`;
      if (isSel) selectedSummary = label;
      cells.push(`<button type="button" onclick="App.selectHeatmapDay('activity', '${iso}')" class="aspect-square rounded-md ${cls} ${ringCls} border border-black/5 dark:border-white/5 transition" title="${App.escapeHtml(label)}" aria-label="${App.escapeHtml(label)}"></button>`);
    }
    hmEl.innerHTML = cells.join('');
    const sumEl = document.getElementById('progressHeatmapSummary');
    if (sumEl) {
      sumEl.textContent = selectedSummary || `${activeLast28} active day${activeLast28 === 1 ? '' : 's'} in last 28 days`;
    }
  }

  // 2. Last 28 Days Water Grid (sky-blue gradient by % of that day's water goal)
  const wGridEl = document.getElementById('waterHeatmapGrid');
  if (wGridEl) {
    const wCells = [];
    let goalDays28 = 0;
    let selectedWaterSummary = '';
    for (let i = 27; i >= 0; i--) {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
      const iso = App.getIsoDate(d);
      const ml = Number((App.state.waterLogs || {})[iso]) || 0;
      const goal = App.getWaterGoalForDate ? App.getWaterGoalForDate(iso) : (App.state.waterGoalMl || 1000);
      const ratio = goal > 0 ? ml / goal : 0;
      const pct = Math.min(999, Math.round(ratio * 100));
      if (ratio >= 1) goalDays28++;

      let cls = 'bg-stone-200/70 dark:bg-stone-800/80';
      if (ml > 0) {
        if (ratio >= 1) cls = 'bg-sky-500 dark:bg-sky-400';
        else if (ratio >= 0.75) cls = 'bg-sky-400/85 dark:bg-sky-500/80';
        else if (ratio >= 0.5) cls = 'bg-sky-300/80 dark:bg-sky-600/70';
        else cls = 'bg-sky-200/85 dark:bg-sky-800/85';
      }

      const isSel = App._selectedWaterHeatmapIso === iso;
      const ringCls = isSel
        ? 'ring-2 ring-stone-900 dark:ring-white ring-offset-1 dark:ring-offset-stone-900'
        : (i === 0 ? 'ring-2 ring-sky-500 ring-offset-1 dark:ring-offset-stone-900' : '');
      const shortDate = App.formatShortIsoDate(iso);
      const statusTxt = ml > 0 ? `${ml} / ${goal} ml (${pct}%)` : `0 / ${goal} ml`;
      const label = `${shortDate}${i === 0 ? ' (Today)' : ''} · ${statusTxt}`;
      if (isSel) selectedWaterSummary = label;
      wCells.push(`<button type="button" onclick="App.selectHeatmapDay('water', '${iso}')" class="aspect-square rounded-md ${cls} ${ringCls} border border-black/5 dark:border-white/5 transition" title="${App.escapeHtml(label)}" aria-label="${App.escapeHtml(label)}"></button>`);
    }
    wGridEl.innerHTML = wCells.join('');
    const wSumEl = document.getElementById('waterHeatmapSummary');
    if (wSumEl) {
      wSumEl.textContent = selectedWaterSummary || `${goalDays28} goal day${goalDays28 === 1 ? '' : 's'} in last 28 days`;
    }
  }

  const focusMixEl = document.getElementById('progressFocusMix');
  if (focusMixEl) {
    const focusDays = {};
    const focusSets = {};
    visibleSets.forEach(s => {
      const f = s.focus || 'other';
      const d = s.date || s.day || 'unknown';
      if (!focusDays[f]) focusDays[f] = new Set();
      focusDays[f].add(d);
      focusSets[f] = (focusSets[f] || 0) + 1;
    });
    const ordered = Object.entries(focusDays)
      .map(([fid, dSet]) => ({ fid, days: dSet.size, sets: focusSets[fid] || 0 }))
      .sort((a, b) => (b.days - a.days) || (b.sets - a.sets));
    const totalF = ordered.reduce((sum, x) => sum + x.days, 0);
    focusMixEl.innerHTML = totalF
      ? ordered.map(({ fid, days }) => {
          const fc = App.FOCUSES[fid] || { icon: '⚡', short: fid };
          const pct = Math.round((days / totalF) * 100);
          return `<div class="space-y-0.5 text-[11px]">
            <div class="flex justify-between">
              <span class="font-medium text-stone-700 dark:text-stone-200">${fc.icon} ${App.escapeHtml(fc.short)}</span>
              <span class="text-stone-500 dark:text-stone-400 tabular-nums">${pct}% (${days} ${days === 1 ? 'day' : 'days'})</span>
            </div>
            <div class="w-full h-1.5 bg-stone-200 dark:bg-stone-800 rounded-full overflow-hidden">
              <div class="h-full bg-sage-500 rounded-full" style="width:${pct}%"></div>
            </div>
          </div>`;
        }).join('')
      : '<div class="text-[11px] text-stone-400">Complete sets to see your focus breakdown.</div>';
  }

  const topActEl = document.getElementById('progressTopActivities');
  if (topActEl) {
    const byName = {};
    visibleSets.forEach(s => {
      const key = s.name || s.exId || 'Move';
      const d = s.date || s.day || 'unknown';
      if (!byName[key]) byName[key] = { name: key, gear: s.gear || '', days: new Set(), sets: 0 };
      byName[key].days.add(d);
      byName[key].sets++;
    });
    const top5 = Object.values(byName)
      .sort((a, b) => (b.days.size - a.days.size) || (b.sets - a.sets))
      .slice(0, 5);
    topActEl.innerHTML = top5.length
      ? top5.map((item, idx) => {
          const dCnt = item.days.size;
          return `<div class="flex items-center justify-between gap-2 text-[11px] py-1 border-b last:border-b-0 border-stone-200/60 dark:border-stone-800/60">
            <span class="truncate font-medium text-stone-800 dark:text-stone-200"><span class="text-stone-400 mr-1">${idx + 1}.</span>${App.escapeHtml(item.name)}${item.gear ? ` <span class="text-[10px] text-stone-400">(${App.escapeHtml(item.gear)})</span>` : ''}</span>
            <span class="font-bold text-sage-500 tabular-nums shrink-0">${dCnt} ${dCnt === 1 ? 'day' : 'days'}</span>
          </div>`;
        }).join('')
      : '<div class="text-[11px] text-stone-400">Your most-done moves will appear here as you log sets.</div>';
  }
};

App._progressSubTab = 'overview';

App.switchProgressSubTab = function (sub) {
  App._progressSubTab = sub === 'history' ? 'history' : 'overview';
  const act = 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-sm font-semibold';
  const inact = 'text-stone-500 dark:text-stone-400 font-medium';
  const oBtn = document.getElementById('perfTabOverviewBtn');
  const hBtn = document.getElementById('perfTabHistoryBtn');
  if (oBtn) oBtn.className = `py-1.5 rounded-lg text-xs transition ${App._progressSubTab === 'overview' ? act : inact}`;
  if (hBtn) hBtn.className = `py-1.5 rounded-lg text-xs transition ${App._progressSubTab === 'history' ? act : inact}`;
  document.getElementById('perfViewProgress')?.classList.toggle('hidden', App._progressSubTab !== 'overview');
  document.getElementById('perfViewHistory')?.classList.toggle('hidden', App._progressSubTab !== 'history');
  if (App._progressSubTab === 'overview') {
    App.renderPersonalBestsStrip();
    App.renderProgressCharts();
  } else {
    App.renderAllHistoryList();
  }
};

App.openPerfLabModal = function (tab = 'progress', exId = null, dur = 30, bpm = null, ramp = false, cardioType = null, day = null) {
  App._selectedActivityHeatmapIso = '';
  App._selectedWaterHeatmapIso = '';
  const mode = tab === 'rhythm' ? 'rhythm' : 'progress';
  App.pacer.linkedExId = exId;
  App.pacer.linkedDay = exId ? (day || App.state.activeDay) : null;
  App.pacer.linkedTab = exId ? mode : null;
  const badge = document.getElementById('perfLabLinkedBadge');
  if (badge) badge.textContent = exId ? 'Linked: Logs set & starts auto-rest when complete' : '';

  const priv = App.isPrivateVisible();
  const glideSec = document.getElementById('perfGlideSensorSection');
  if (glideSec) glideSec.classList.toggle('hidden', !priv);
  const privPresets = document.getElementById('pacerPrivatePresets');
  if (privPresets) {
    privPresets.classList.toggle('hidden', !priv);
    privPresets.classList.toggle('inline-flex', priv);
  }

  if (mode === 'rhythm') {
    const startBpm = bpm || (priv ? 220 : 120);
    document.getElementById('rhythmDurationSelect').value = String([20, 30, 40, 45, 60].includes(dur) ? dur : 30);
    document.getElementById('rhythmRampToggle').checked = !!ramp;
    App.setRhythmBpm(startBpm);
    App.resetRhythmPacer();
  }

  const titleEl = document.getElementById('perfModalTitle');
  if (titleEl) titleEl.textContent = mode === 'rhythm' ? '🎵 Rhythm Pacer' : '📊 Progress';
  document.getElementById('perfTabBar')?.classList.toggle('hidden', mode === 'rhythm');
  document.getElementById('perfViewRhythm')?.classList.toggle('hidden', mode !== 'rhythm');

  if (mode === 'rhythm') {
    document.getElementById('perfViewProgress')?.classList.add('hidden');
    document.getElementById('perfViewHistory')?.classList.add('hidden');
  } else {
    App.switchProgressSubTab(tab === 'history' ? 'history' : 'overview');
  }
  App.openModal('perfLabModal');
};

App.closePerfLabModal = function () {
  clearInterval(App.pacer.iv);
  clearInterval(App.pacer.secIv);
  clearInterval(App.pacer.restIv);
  App.pacer.running = false;
  App.pacer.linkedExId = null;
  App.pacer.linkedDay = null;
  App.pacer.linkedTab = null;
  const rBtn = document.getElementById('rhythmToggleBtn');
  if (rBtn) rBtn.textContent = 'Start Pacer';
  App.closeModal('perfLabModal');
};

App.setRhythmBpm = function (v) {
  App.pacer.bpm = Number(v);
  if (!App.pacer.running) App.pacer.baseBpm = App.pacer.bpm;
  document.getElementById('rhythmBpmSlider').value = App.pacer.bpm;
  document.getElementById('rhythmBpmDisplay').textContent = `${App.pacer.bpm} BPM`;
  if (App.pacer.running) App.restartPacerBeat();
};

App.restartPacerBeat = function () {
  clearInterval(App.pacer.iv);
  App.pacer.iv = setInterval(() => {
    App.pacer.left = !App.pacer.left;
    App.playTone(App.pacer.left ? 640 : 490, 0.04, 'triangle', 0.65);
    const ind = document.getElementById('rhythmBeatIndicator');
    if (ind) {
      ind.textContent = App.pacer.left ? 'LEFT' : 'RIGHT';
      ind.style.transform = App.pacer.left ? 'translateX(-10px) scale(1.08)' : 'translateX(10px) scale(1.08)';
    }
  }, Math.round(60000 / App.pacer.bpm));
};

App.toggleRhythmPacer = function () {
  if (App.pacer.running) {
    clearInterval(App.pacer.iv);
    clearInterval(App.pacer.secIv);
    App.pacer.running = false;
    document.getElementById('rhythmToggleBtn').textContent = 'Start Pacer';
    return;
  }
  // If restarting during Auto-Rest or after a completed set, clear rest timer & reset countdown cleanly
  if (App.pacer.restIv || App.pacer.rem <= 0) {
    clearInterval(App.pacer.restIv);
    App.pacer.restIv = null;
    App.pacer.restRem = 0;
    document.getElementById('rhythmAutoRestBanner')?.classList.add('hidden');
    App.pacer.dur = Number(document.getElementById('rhythmDurationSelect')?.value) || App.pacer.dur || 30;
    App.pacer.rem = App.pacer.dur;
    App.pacer.elapsed = 0;
    document.getElementById('rhythmTimerDisplay').textContent = `Remaining: ${App.pacer.rem}s`;
  }
  App.getAudioCtx();
  App.pacer.running = true;
  if (App.pacer.elapsed === 0) App.pacer.baseBpm = App.pacer.bpm;
  document.getElementById('rhythmToggleBtn').textContent = 'Pause Pacer';
  App.restartPacerBeat();
  App._pacerLastTickMs = performance.now();
  App._pacerAccSec = 0;

  App.pacer.secIv = setInterval(() => {
    const now = performance.now();
    App._pacerAccSec += (now - App._pacerLastTickMs) / 1000;
    App._pacerLastTickMs = now;
    const wholeSec = Math.floor(App._pacerAccSec);
    if (wholeSec < 1) return;
    App._pacerAccSec -= wholeSec;

    const prevBucket = Math.floor(App.pacer.elapsed / 10);
    App.pacer.rem = Math.max(0, App.pacer.rem - wholeSec);
    App.pacer.elapsed += wholeSec;
    document.getElementById('rhythmTimerDisplay').textContent = `Remaining: ${App.pacer.rem}s`;
    if (document.getElementById('rhythmRampToggle').checked && Math.floor(App.pacer.elapsed / 10) > prevBucket && App.pacer.rem > 0 && App.pacer.bpm < 320) {
      App.setRhythmBpm(Math.min(320, App.pacer.bpm + 10));
    }
    if (App.pacer.rem <= 0) App.finishRhythmSet();
  }, 250);
};

App.finishRhythmSet = function () {
  clearInterval(App.pacer.iv);
  clearInterval(App.pacer.secIv);
  clearInterval(App.pacer.restIv);
  App.pacer.running = false;
  document.getElementById('rhythmToggleBtn').textContent = 'Start Pacer';
  App.playChime();
  const isPriv = !!(App.pacer.linkedExId && App.isExercisePrivate(App.pacer.linkedExId, App.pacer.linkedDay));
  let loggedViaSet = false;
  if (App.pacer.linkedExId && App.pacer.linkedTab === 'rhythm') {
    App.recordLastPerformance(App.pacer.linkedExId, `${App.pacer.bpm} BPM (${App.pacer.dur}s)`);
    if (App.markNextIncompleteSet) loggedViaSet = !!App.markNextIncompleteSet(App.pacer.linkedExId, App.pacer.linkedDay, 'pacer');
  }
  if (!loggedViaSet) {
    App.recordActivityToday(1, isPriv);
    App.saveState();
  }

  const totalRest = App.getRestDuration();
  App.pacer.restRem = totalRest;
  App.pacer.restPaused = false;
  App._pacerRestLastTickMs = performance.now();
  App._pacerRestAccSec = 0;
  document.getElementById('rhythmAutoRestBanner')?.classList.remove('hidden');
  const rRestBtn = document.getElementById('rhythmRestPauseBtn');
  if (rRestBtn) rRestBtn.textContent = 'Pause Rest ⏸';
  document.getElementById('rhythmRestCountdown').textContent = `${App.pacer.restRem}s`;

  App.pacer.restIv = setInterval(() => {
    const now = performance.now();
    if (App.pacer.restPaused) { App._pacerRestLastTickMs = now; return; }
    App._pacerRestAccSec += (now - App._pacerRestLastTickMs) / 1000;
    App._pacerRestLastTickMs = now;
    const wholeSec = Math.floor(App._pacerRestAccSec);
    if (wholeSec < 1) return;
    App._pacerRestAccSec -= wholeSec;
    App.pacer.restRem = Math.max(0, App.pacer.restRem - wholeSec);
    document.getElementById('rhythmRestCountdown').textContent = `${App.pacer.restRem}s`;
    if (App.pacer.restRem <= 0) App.skipRhythmRest();
  }, 250);
};

App.toggleRhythmRestPause = function () {
  App.pacer.restPaused = !App.pacer.restPaused;
  App._pacerRestLastTickMs = performance.now();
  document.getElementById('rhythmRestPauseBtn').textContent = App.pacer.restPaused ? 'Resume Rest ▶' : 'Pause Rest ⏸';
};

App.skipRhythmRest = function () {
  clearInterval(App.pacer.restIv);
  document.getElementById('rhythmAutoRestBanner').classList.add('hidden');
  App.setRhythmBpm(App.pacer.baseBpm);
  App.resetRhythmPacer();
  App.toggleRhythmPacer();
};

App.resetRhythmPacer = function () {
  clearInterval(App.pacer.iv);
  clearInterval(App.pacer.secIv);
  clearInterval(App.pacer.restIv);
  App.pacer.running = false;
  App.pacer.elapsed = 0;
  App._pacerAccSec = 0;
  App.pacer.dur = Number(document.getElementById('rhythmDurationSelect').value) || 30;
  App.pacer.rem = App.pacer.dur;
  document.getElementById('rhythmTimerDisplay').textContent = `Remaining: ${App.pacer.rem}s`;
  document.getElementById('rhythmToggleBtn').textContent = 'Start Pacer';
  const rRestBtn = document.getElementById('rhythmRestPauseBtn');
  if (rRestBtn) rRestBtn.textContent = 'Pause Rest ⏸';
  document.getElementById('rhythmAutoRestBanner').classList.add('hidden');
  App.resetGlideSensor();
};

App.resetGlideSensor = function () {
  App.glideState = { activePointerId: null, lastX: null, dir: 0, peakX: null, reversals: [], count: 0, lastSpanPx: 0 };
  const bpmEl = document.getElementById('glideLiveBpm');
  if (bpmEl) {
    bpmEl.textContent = '0 BPM';
    document.getElementById('glideStrokeWidth').textContent = '—';
    document.getElementById('glideTotalCount').textContent = '0';
    document.getElementById('glideSensorStatus').textContent = 'Hold & glide left ↔ right inside pad';
  }
};

App.handleGlidePointer = function (e) {
  if (App.glideState.activePointerId !== e.pointerId) return;
  const pad = document.getElementById('glideSensorPad');
  if (!pad) return;
  e.preventDefault();
  const rect = pad.getBoundingClientRect();
  const x = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
  document.getElementById('glideCursorLine').style.left = `${(x / rect.width) * 100}%`;
  if (App.glideState.lastX === null) { App.glideState.lastX = x; App.glideState.peakX = x; return; }
  const dx = x - App.glideState.lastX;
  if (Math.abs(dx) < 4) return;
  const newDir = dx > 0 ? 1 : -1;
  if (App.glideState.dir !== 0 && newDir !== App.glideState.dir) {
    const spanPx = Math.abs(App.glideState.lastX - App.glideState.peakX);
    App.glideState.peakX = App.glideState.lastX;
    App.glideState.lastSpanPx = spanPx;
    App.glideState.count++;
    const now = performance.now();
    App.glideState.reversals.push(now);
    App.glideState.reversals = App.glideState.reversals.filter(t => now - t <= 3000);
    let liveBpm = 0;
    if (App.glideState.reversals.length >= 2) {
      const spanSec = (now - App.glideState.reversals[0]) / 1000;
      if (spanSec > 0.15) liveBpm = Math.round(((App.glideState.reversals.length - 1) / spanSec) * 60);
    }
    const approxInches = (spanPx / 96).toFixed(1);
    const formNote = spanPx < 35 ? 'Too tiny' : spanPx <= 210 ? 'Ideal (1–2 in) ✓' : 'Too wide';
    document.getElementById('glideLiveBpm').textContent = `${liveBpm} BPM`;
    document.getElementById('glideStrokeWidth').textContent = `~${approxInches}" (${formNote})`;
    document.getElementById('glideTotalCount').textContent = App.glideState.count;
    document.getElementById('glideSensorStatus').textContent = `${liveBpm >= App.pacer.bpm - 15 ? '🔥 On Target Pace!' : '⚡ Keep Smooth Tempo'} • ${liveBpm} BPM`;
  }
  App.glideState.dir = newDir;
  App.glideState.lastX = x;
};

// ---------------- ALL ACTIVITY HISTORY (Grouped Rows, Date/Type Filter, Details Edit/Delete, Add Past) ----------------
App._histTypeFilter = 'all';
App._histDateFilter = '';
App._histCachedItems = [];
App._activeHistItem = null;
App._addPastType = 'workout';

App.formatShortIsoDate = function (iso) {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso || '—';
  const [y, m, d] = iso.split('-').map(Number);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${d} ${months[(m || 1) - 1] || ''}`;
};

App.getDayNameFromIso = function (iso) {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return App.getTodayDayName();
  const [y, m, d] = iso.split('-').map(Number);
  const map = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return map[new Date(y, (m || 1) - 1, d || 1).getDay()] || 'Mon';
};

App.resolveEntryIso = function (entry) {
  if (entry && typeof entry.isoDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(entry.isoDate)) return entry.isoDate;
  if (entry && typeof entry.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(entry.date)) return entry.date;
  if (entry && typeof entry.date === 'string') {
    const parsed = new Date(entry.date);
    if (!Number.isNaN(parsed.getTime())) return App.getIsoDate(parsed);
  }
  return '';
};

App.inferCardioTypeForWorkout = function (s) {
  const txt = `${(s && s.name) || ''} ${(s && s.gear) || ''}`.toLowerCase();
  if (/boxing/.test(txt)) return 'boxing';
  if (/treadmill/.test(txt)) return 'treadmill';
  if (/arm crank|mini-?cycle.*arm/.test(txt)) return 'cycle-arms';
  if (/mini-?cycle/.test(txt)) return 'cycle-legs';
  return '';
};

App.formatAttachedScoreSnippet = function (c) {
  if (!c) return '';
  if (c.type === 'boxing') {
    if (c.hits && c.hits !== '—') return ` · ${c.hits} hits`;
    if (c.level && c.level !== '—') return ` · ${c.level}`;
    return '';
  }
  if (c.type === 'treadmill') {
    const parts = [];
    const unit = (App.state.treadmill && App.state.treadmill.unit) || 'km/h';
    if (c.speed !== '' && c.speed != null) parts.push(`${c.speed} ${unit}`);
    if (c.incline !== '' && c.incline != null) parts.push(`Inc ${c.incline}`);
    return parts.length ? ` · ${parts.join(' · ')}` : '';
  }
  if (c.resistance) return ` · ${c.resistance}`;
  return '';
};

App.buildAllHistoryItems = function () {
  const priv = App.isPrivateVisible();
  const items = [];
  const cardioLogs = App.state.cardioLogs || [];
  const matchedScoreIdxs = new Set();

  // 1. Grouped Workouts from setHistory (same date + exercise + location -> 1 clean row, with matching same-day Score attached)
  const wGroups = new Map();
  (App.state.setHistory || []).forEach((s, idx) => {
    if (!s || (!priv && s.isPrivate)) return;
    const iso = s.date || '';
    const loc = s.location || 'out_of_bed';
    const key = `${iso}|${s.exId || s.name}|${s.name || ''}|${loc}`;
    if (!wGroups.has(key)) {
      const fc = App.FOCUSES[s.focus];
      const icon = loc === 'in_bed' ? '🛏️' : (fc ? fc.icon : '💪');
      wGroups.set(key, {
        kind: 'workout',
        isoDate: iso,
        time: s.time || '',
        icon,
        title: s.name || s.exId || 'Workout',
        sets: 0,
        indices: [],
        sample: s
      });
    }
    const g = wGroups.get(key);
    g.sets++;
    g.indices.push(idx);
    if (s.time && (!g.time || s.time > g.time)) g.time = s.time;
  });

  const workoutNameKeys = new Set();
  const scoreIcons = { boxing: '🥊', treadmill: '🏃', 'cycle-legs': '🚴', 'cycle-arms': '🚴' };
  wGroups.forEach(g => {
    workoutNameKeys.add(`${g.isoDate}|${String(g.title || '').toLowerCase()}`);
    const cType = App.inferCardioTypeForWorkout(g.sample);
    if (cType && g.isoDate) {
      let matchIdx = -1;
      for (let i = 0; i < cardioLogs.length; i++) {
        if (matchedScoreIdxs.has(i) || !cardioLogs[i]) continue;
        if (App.resolveEntryIso(cardioLogs[i]) !== g.isoDate) continue;
        const ct = cardioLogs[i].type;
        const isCyclePair = (cType === 'cycle-legs' || cType === 'cycle-arms') && (ct === 'cycle-legs' || ct === 'cycle-arms');
        if (ct === cType || isCyclePair) { matchIdx = i; break; }
      }
      if (matchIdx !== -1) {
        matchedScoreIdxs.add(matchIdx);
        g.attachedScore = cardioLogs[matchIdx];
        g.attachedScoreIdx = matchIdx;
        if (scoreIcons[cType]) g.icon = scoreIcons[cType];
      }
    }
    const scoreSnippet = App.formatAttachedScoreSnippet(g.attachedScore);
    g.rowTitle = `${g.title} (${g.sets} ${g.sets === 1 ? 'set' : 'sets'}${scoreSnippet})`;
    items.push(g);
  });

  // 2. Standalone Scored Sessions (only shown if no matching same-day workout row existed)
  const scoreMeta = {
    boxing: { icon: '🥊', label: 'Music Boxing Score' },
    treadmill: { icon: '🏃', label: 'Treadmill Score' },
    'cycle-legs': { icon: '🚴', label: 'Mini Cycle (Legs)' },
    'cycle-arms': { icon: '💪', label: 'Mini Cycle (Arms)' },
    step: { icon: '🪜', label: 'Step Cardio' }
  };
  cardioLogs.forEach((c, idx) => {
    if (!c || matchedScoreIdxs.has(idx)) return;
    const meta = scoreMeta[c.type] || { icon: '❤️', label: 'Cardio Score' };
    const snippet = App.formatAttachedScoreSnippet(c);
    items.push({
      kind: 'score',
      isoDate: App.resolveEntryIso(c),
      time: c.time || '',
      icon: meta.icon,
      title: meta.label,
      rowTitle: snippet ? `${meta.label} (${snippet.replace(/^ · /, '')})` : meta.label,
      index: idx,
      raw: c
    });
  });

  // 3. Legacy Standalone Holds (skip if a matching same-day workout row already exists)
  (App.state.holdPrs || []).forEach((h, idx) => {
    if (!h) return;
    const isPrivHold = !!(h.isPrivate || /grip|tap|glide/i.test(String(h.name || '')));
    if (!priv && isPrivHold) return;
    const hIso = App.resolveEntryIso(h);
    if (workoutNameKeys.has(`${hIso}|${String(h.name || '').toLowerCase()}`)) return;
    items.push({
      kind: 'hold',
      isoDate: hIso,
      time: h.time || '',
      icon: '⏱️',
      title: h.name || 'Hold',
      rowTitle: `${h.name || 'Hold'} (${Number(h.sec).toFixed(0)}s)`,
      index: idx,
      raw: h
    });
  });

  // 4. Daily Water
  Object.entries(App.state.waterLogs || {}).forEach(([iso, ml]) => {
    const val = Number(ml) || 0;
    if (val <= 0) return;
    items.push({
      kind: 'water',
      isoDate: iso,
      time: '23:59',
      icon: '💧',
      title: 'Water',
      rowTitle: `Water (${val} ml)`,
      isoKey: iso,
      ml: val
    });
  });

  // 5. Effort Check-Ins
  const rpeMap = { easy: '😌 Easy', right: '👍 Just Right', tough: '🔥 Tough' };
  (App.state.sessionLogs || []).forEach((s, idx) => {
    if (!s) return;
    const isPrivFocus = s.focusId === 'dexterity' || /grip|dexterity/i.test(String(s.focus || ''));
    if (!priv && isPrivFocus) return;
    const lbl = rpeMap[s.rpe] || s.rpe || 'Rated';
    items.push({
      kind: 'effort',
      isoDate: App.resolveEntryIso(s),
      time: s.time || '',
      icon: '⭐',
      title: 'Effort Check-In',
      rowTitle: `Effort · ${lbl}`,
      index: idx,
      raw: s
    });
  });

  // 6. Dated Training Notes
  Object.entries(App.state.noteHistory || {}).forEach(([iso, text]) => {
    if (!text || !String(text).trim()) return;
    items.push({
      kind: 'note',
      isoDate: iso,
      time: '23:58',
      icon: '📝',
      title: 'Training Note',
      rowTitle: 'Training Note',
      isoKey: iso,
      text: String(text)
    });
  });

  items.sort((a, b) => {
    const dCmp = (b.isoDate || '').localeCompare(a.isoDate || '');
    if (dCmp !== 0) return dCmp;
    return (b.time || '').localeCompare(a.time || '');
  });
  return items;
};

App.setHistoryTypeFilter = function (t) {
  App._histTypeFilter = t || 'all';
  App.renderAllHistoryList();
};

App.setHistoryDateFilter = function (iso) {
  App._histDateFilter = iso || '';
  const clr = document.getElementById('historyDateClearBtn');
  if (clr) clr.classList.toggle('hidden', !App._histDateFilter);
  App.renderAllHistoryList();
};

App.clearHistoryDateFilter = function () {
  App._histDateFilter = '';
  const inp = document.getElementById('historyDateFilter');
  if (inp) inp.value = '';
  document.getElementById('historyDateClearBtn')?.classList.add('hidden');
  App.renderAllHistoryList();
};

App.renderAllHistoryList = function () {
  const pillsEl = document.getElementById('historyFilterPills');
  if (pillsEl) {
    const filters = [
      ['all', 'All'],
      ['workout', 'Workouts'],
      ['water', 'Water'],
      ['effort', 'Effort'],
      ['note', 'Notes']
    ];
    pillsEl.innerHTML = filters.map(([id, label]) => {
      const act = App._histTypeFilter === id;
      return `<button onclick="App.setHistoryTypeFilter('${id}')" class="px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition ${
        act
          ? 'bg-sage-600 text-white border-sage-600'
          : 'bg-stone-50 dark:bg-stone-900 text-stone-600 dark:text-stone-300 border-stone-200 dark:border-stone-800'
      }">${label}</button>`;
    }).join('');
  }

  const allItems = App.buildAllHistoryItems();
  const filtered = allItems.filter(it => {
    if (App._histDateFilter && it.isoDate !== App._histDateFilter) return false;
    if (App._histTypeFilter === 'all') return true;
    if (App._histTypeFilter === 'workout') return it.kind === 'workout' || it.kind === 'score' || it.kind === 'hold';
    return it.kind === App._histTypeFilter;
  });
  App._histCachedItems = filtered;

  const listEl = document.getElementById('allHistoryList');
  if (!listEl) return;
  const esc = App.escapeHtml;
  const shown = filtered.slice(0, 100);
  const moreBanner = filtered.length > 100
    ? `<div class="text-[11px] text-center text-stone-400 pt-1">Showing latest 100 of ${filtered.length} entries — pick a date above to filter older logs.</div>`
    : '';
  listEl.innerHTML = shown.length
    ? shown.map((it, idx) => `
      <div class="p-2.5 rounded-xl bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 flex items-center justify-between gap-2 text-xs">
        <div class="flex items-start gap-2 min-w-0">
          <span class="px-1.5 py-0.5 rounded-md bg-stone-200/70 dark:bg-stone-800 text-[10px] font-semibold text-stone-600 dark:text-stone-300 shrink-0 tabular-nums mt-0.5">${esc(App.formatShortIsoDate(it.isoDate))}</span>
          <span class="font-medium text-stone-800 dark:text-stone-100 leading-snug break-words">${it.icon} ${esc(it.rowTitle)}</span>
        </div>
        <button onclick="App.openHistoryDetail(${idx})" class="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-white dark:bg-stone-800 hover:bg-stone-100 dark:hover:bg-stone-700 border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-200 shrink-0 transition">Details ›</button>
      </div>`).join('') + moreBanner
    : '<div class="text-xs text-stone-400 text-center py-6">No logged activity matches this filter yet.</div>';
};

App.openHistoryDetail = function (itemIdx) {
  const item = App._histCachedItems[itemIdx];
  if (!item) return;
  App._activeHistItem = item;
  const esc = App.escapeHtml;
  const titleEl = document.getElementById('histDetailTitle');
  if (titleEl) titleEl.textContent = `${item.icon} ${item.title}`;

  const row = (k, v) => `<div class="flex justify-between gap-3 py-1.5 border-b border-stone-200/70 dark:border-stone-800/70"><span class="text-stone-400 shrink-0">${k}</span><span class="font-semibold text-right text-stone-800 dark:text-stone-100">${esc(v)}</span></div>`;
  let html = '';
  if (item.kind === 'workout') {
    const s = item.sample || {};
    const fc = App.FOCUSES[s.focus];
    const parts = [
      row('Date', item.isoDate || '—'),
      row('Time', item.time || '—'),
      row('Focus', fc ? fc.name : (s.focus || '—')),
      row('Level', `Lv.${s.level || 1}`),
      row('Gear', s.gear || '—'),
      row('Where', s.location === 'in_bed' ? '🛏️ In Bed' : '🏠 Out of Bed'),
      row('Sets', String(item.sets)),
      row('Duration / set', App.formatShortDur(Number(s.sec) || 30))
    ];
    if (s.reps) parts.push(row('Reps', s.reps));
    parts.push(row('Energy', s.energy === 'low_energy' ? '🪫 Low Energy' : '🔋 Fresh'));
    if (item.attachedScore) {
      const c = item.attachedScore;
      if (c.type === 'boxing') {
        parts.push(row('Hit Score', c.hits || '—'));
        parts.push(row('Mode', c.level || '—'));
      } else if (c.type === 'treadmill') {
        const hasInc = c.incline !== '' && c.incline != null;
        const unit = (App.state.treadmill && App.state.treadmill.unit) || 'km/h';
        parts.push(row('Speed', c.speed ? `${c.speed} ${unit}` : '—'));
        parts.push(row('Incline', hasInc ? String(c.incline) : '—'));
      } else if (c.resistance) {
        parts.push(row('Tension', c.resistance));
      }
    }
    html = parts.join('');
  } else if (item.kind === 'score') {
    const c = item.raw || {};
    const parts = [row('Date', item.isoDate || c.date || '—'), row('Minutes', `${c.min || 0} min`)];
    if (c.type === 'boxing') {
      parts.push(row('Hit Score', c.hits || '—'));
      parts.push(row('Mode', c.level || '—'));
    } else if (c.type === 'treadmill') {
      const hasInc = c.incline !== '' && c.incline != null;
      parts.push(row('Speed', c.speed || '—'));
      parts.push(row('Incline', hasInc ? String(c.incline) : '—'));
    } else if (c.resistance) {
      parts.push(row('Tension', c.resistance));
    }
    html = parts.join('');
  } else if (item.kind === 'water') {
    const goal = App.getWaterGoalForDate ? App.getWaterGoalForDate(item.isoDate) : (App.state.waterGoalMl || 1000);
    html = [
      row('Date', item.isoDate || '—'),
      row('Total Water', `${item.ml} ml`),
      row('Daily Target', `${goal} ml`)
    ].join('');
  } else if (item.kind === 'effort') {
    const rpeMap = { easy: '😌 Easy', right: '👍 Just Right', tough: '🔥 Tough' };
    html = [
      row('Date', item.isoDate || item.raw.date || '—'),
      row('Day', item.raw.day || '—'),
      row('Focus', item.raw.focus || '—'),
      row('Rating', rpeMap[item.raw.rpe] || item.raw.rpe || '—')
    ].join('');
  } else if (item.kind === 'note') {
    html = row('Date', item.isoDate || '—') +
      `<div class="pt-2"><div class="text-stone-400 mb-1">Note</div><div class="p-3 rounded-xl bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 whitespace-pre-wrap text-stone-800 dark:text-stone-200">${esc(item.text)}</div></div>`;
  } else if (item.kind === 'hold') {
    html = [
      row('Date', item.isoDate || item.raw.date || '—'),
      row('Hold Move', item.raw.name || '—'),
      row('Duration', `${Number(item.raw.sec || 0).toFixed(0)}s`)
    ].join('');
  }

  document.getElementById('histDetailBody').innerHTML = html;
  document.getElementById('histDetailView')?.classList.remove('hidden');
  document.getElementById('histDetailEdit')?.classList.add('hidden');
  App.openModal('historyDetailModal');
};

App.startEditHistoryEntry = function () {
  const item = App._activeHistItem;
  if (!item) return;
  const esc = App.escapeHtml;
  const formEl = document.getElementById('histDetailEditForm');
  const inpCls = 'w-full mt-1 px-2.5 py-2 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 font-semibold';
  let html = '';

  if (item.kind === 'workout') {
    const s = item.sample || {};
    html = `
      <div class="grid grid-cols-2 gap-2">
        <div><label class="text-[11px] text-stone-400">Date</label><input id="edHistDate" type="date" value="${esc(item.isoDate)}" class="${inpCls}"></div>
        <div><label class="text-[11px] text-stone-400">Time (optional)</label><input id="edHistTime" type="time" value="${esc(item.time || '')}" class="${inpCls}"></div>
      </div>
      <div><label class="text-[11px] text-stone-400">Exercise Name</label><input id="edHistName" type="text" value="${esc(item.title)}" class="${inpCls}"></div>
      <div class="grid grid-cols-2 gap-2">
        <div><label class="text-[11px] text-stone-400">Sets</label><input id="edHistSets" type="number" min="1" max="10" value="${item.sets}" class="${inpCls}"></div>
        <div><label class="text-[11px] text-stone-400">Sec / set</label><input id="edHistSec" type="number" min="5" max="3600" value="${Number(s.sec) || 30}" class="${inpCls}"></div>
      </div>
      <div class="grid grid-cols-2 gap-2">
        <div><label class="text-[11px] text-stone-400">Reps (optional)</label><input id="edHistReps" type="text" value="${esc(s.reps || '')}" placeholder="e.g. 10–12 reps" class="${inpCls}"></div>
        <div><label class="text-[11px] text-stone-400">Where</label><select id="edHistLoc" class="${inpCls}"><option value="out_of_bed" ${s.location !== 'in_bed' ? 'selected' : ''}>Out of Bed</option><option value="in_bed" ${s.location === 'in_bed' ? 'selected' : ''}>In Bed</option></select></div>
      </div>`;
    if (item.attachedScore) {
      const c = item.attachedScore;
      html += `<div class="pt-1 border-t border-stone-200 dark:border-stone-800 text-[11px] font-semibold text-stone-500">Logged Score</div>`;
      if (c.type === 'boxing') {
        html += `<div class="grid grid-cols-2 gap-2">
          <div><label class="text-[11px] text-stone-400">Hit Score</label><input id="edHistHits" type="number" value="${c.hits && c.hits !== '—' ? esc(c.hits) : ''}" class="${inpCls}"></div>
          <div><label class="text-[11px] text-stone-400">Mode</label><input id="edHistMode" type="text" value="${c.level && c.level !== '—' ? esc(c.level) : ''}" class="${inpCls}"></div>
        </div>`;
      } else if (c.type === 'treadmill') {
        const incVal = (c.incline !== '' && c.incline != null) ? String(c.incline) : '';
        html += `<div class="grid grid-cols-2 gap-2">
          <div><label class="text-[11px] text-stone-400">Speed</label><input id="edHistSpeed" type="number" step="0.5" value="${esc(c.speed || '')}" class="${inpCls}"></div>
          <div><label class="text-[11px] text-stone-400">Incline</label><input id="edHistIncline" type="number" min="0" max="12" value="${esc(incVal)}" class="${inpCls}"></div>
        </div>`;
      } else {
        html += `<div><label class="text-[11px] text-stone-400">Tension</label><select id="edHistRes" class="${inpCls}">
          <option value="Light" ${c.resistance === 'Light' ? 'selected' : ''}>Light</option>
          <option value="Moderate" ${c.resistance === 'Moderate' || !c.resistance ? 'selected' : ''}>Moderate</option>
          <option value="Firm" ${c.resistance === 'Firm' ? 'selected' : ''}>Firm</option>
        </select></div>`;
      }
    }
  } else if (item.kind === 'score') {
    const c = item.raw || {};
    html = `
      <div class="grid grid-cols-2 gap-2">
        <div><label class="text-[11px] text-stone-400">Date</label><input id="edHistDate" type="date" value="${esc(item.isoDate)}" class="${inpCls}"></div>
        <div><label class="text-[11px] text-stone-400">Minutes</label><input id="edHistMin" type="number" min="1" value="${Number(c.min) || 10}" class="${inpCls}"></div>
      </div>`;
    if (c.type === 'boxing') {
      html += `<div class="grid grid-cols-2 gap-2">
        <div><label class="text-[11px] text-stone-400">Hit Score</label><input id="edHistHits" type="number" value="${c.hits && c.hits !== '—' ? esc(c.hits) : ''}" class="${inpCls}"></div>
        <div><label class="text-[11px] text-stone-400">Mode</label><input id="edHistMode" type="text" value="${c.level && c.level !== '—' ? esc(c.level) : ''}" class="${inpCls}"></div>
      </div>`;
    } else if (c.type === 'treadmill') {
      const incVal = (c.incline !== '' && c.incline != null) ? String(c.incline) : '';
      html += `<div class="grid grid-cols-2 gap-2">
        <div><label class="text-[11px] text-stone-400">Speed</label><input id="edHistSpeed" type="number" step="0.5" value="${esc(c.speed || '')}" class="${inpCls}"></div>
        <div><label class="text-[11px] text-stone-400">Incline</label><input id="edHistIncline" type="number" min="0" max="12" value="${esc(incVal)}" class="${inpCls}"></div>
      </div>`;
    } else {
      html += `<div><label class="text-[11px] text-stone-400">Tension</label><select id="edHistRes" class="${inpCls}">
        <option value="Light" ${c.resistance === 'Light' ? 'selected' : ''}>Light</option>
        <option value="Moderate" ${c.resistance === 'Moderate' || !c.resistance ? 'selected' : ''}>Moderate</option>
        <option value="Firm" ${c.resistance === 'Firm' ? 'selected' : ''}>Firm</option>
      </select></div>`;
    }
  } else if (item.kind === 'water') {
    html = `
      <div><label class="text-[11px] text-stone-400">Date</label><input id="edHistDate" type="date" value="${esc(item.isoDate)}" class="${inpCls}"></div>
      <div><label class="text-[11px] text-stone-400">Total Water (ml)</label><input id="edHistMl" type="number" step="50" min="0" max="10000" value="${item.ml}" class="${inpCls}"></div>`;
  } else if (item.kind === 'effort') {
    html = `
      <div><label class="text-[11px] text-stone-400">Date</label><input id="edHistDate" type="date" value="${esc(item.isoDate)}" class="${inpCls}"></div>
      <div><label class="text-[11px] text-stone-400">How did it feel?</label><select id="edHistRpe" class="${inpCls}">
        <option value="easy" ${item.raw.rpe === 'easy' ? 'selected' : ''}>😌 Easy</option>
        <option value="right" ${item.raw.rpe === 'right' ? 'selected' : ''}>👍 Just Right</option>
        <option value="tough" ${item.raw.rpe === 'tough' ? 'selected' : ''}>🔥 Tough</option>
      </select></div>`;
  } else if (item.kind === 'note') {
    html = `
      <div><label class="text-[11px] text-stone-400">Date</label><input id="edHistDate" type="date" value="${esc(item.isoDate)}" class="${inpCls}"></div>
      <div><label class="text-[11px] text-stone-400">Training Note</label><textarea id="edHistNote" rows="4" class="${inpCls}">${esc(item.text)}</textarea></div>`;
  } else if (item.kind === 'hold') {
    html = `
      <div><label class="text-[11px] text-stone-400">Date</label><input id="edHistDate" type="date" value="${esc(item.isoDate)}" class="${inpCls}"></div>
      <div><label class="text-[11px] text-stone-400">Hold Move</label><input id="edHistName" type="text" value="${esc(item.raw.name || '')}" class="${inpCls}"></div>
      <div><label class="text-[11px] text-stone-400">Seconds</label><input id="edHistSec" type="number" min="1" max="3600" value="${Number(item.raw.sec) || 30}" class="${inpCls}"></div>`;
  }

  if (formEl) formEl.innerHTML = html;
  document.getElementById('histDetailView')?.classList.add('hidden');
  document.getElementById('histDetailEdit')?.classList.remove('hidden');
};

App.cancelEditHistoryEntry = function () {
  document.getElementById('histDetailEdit')?.classList.add('hidden');
  document.getElementById('histDetailView')?.classList.remove('hidden');
};

App.syncDailyNoteIfInCurrentWeek = function (iso, text) {
  App.DAYS.forEach(d => {
    if (App.getIsoDateForDay(d) === iso) {
      App.state.dailyNotes[d] = text || '';
    }
  });
};

// Keep main-screen completedSets checkmarks in sync when a current-week workout is edited or deleted in History
App.syncCompletedSetsFromHistory = function (isoDate, exId) {
  if (!isoDate || !exId) return;
  App.DAYS.forEach(d => {
    if (App.getIsoDateForDay(d) === isoDate) {
      const count = (App.state.setHistory || []).filter(s => s && s.date === isoDate && s.exId === exId).length;
      const key = App.getSetKey(d, exId);
      if (count <= 0) {
        delete App.state.completedSets[key];
      } else {
        const ex = App.findExerciseForDay ? App.findExerciseForDay(d, exId) : null;
        const target = ex ? App.getTargetSets(ex, d) : count;
        const len = Math.max(target, count);
        App.state.completedSets[key] = Array.from({ length: len }, (_, i) => i < count);
      }
    }
  });
};

App.saveEditHistoryEntry = function () {
  const item = App._activeHistItem;
  if (!item) return;
  const newIso = document.getElementById('edHistDate')?.value || item.isoDate || App.getIsoDate();
  const [y, m, d] = newIso.split('-').map(Number);
  const newLocaleDate = new Date(y, (m || 1) - 1, d || 1).toLocaleDateString();

  if (item.kind === 'workout') {
    const newTime = (document.getElementById('edHistTime')?.value || '').trim();
    const newName = (document.getElementById('edHistName')?.value || '').trim() || item.title;
    const newSets = Math.max(1, Math.min(10, parseInt(document.getElementById('edHistSets')?.value, 10) || item.sets));
    const newSec = Math.max(5, Math.min(3600, parseInt(document.getElementById('edHistSec')?.value, 10) || 30));
    const newReps = (document.getElementById('edHistReps')?.value || '').trim();
    const newLoc = document.getElementById('edHistLoc')?.value === 'in_bed' ? 'in_bed' : 'out_of_bed';

    const base = item.sample || {};
    const isPriv = !!base.isPrivate;
    const removeSet = new Set(item.indices);
    App.state.setHistory = (App.state.setHistory || []).filter((_, idx) => !removeSet.has(idx));
    if (item.isoDate) App.recordActivityForDate(item.isoDate, -item.sets, isPriv);

    const newDay = App.getDayNameFromIso(newIso);
    for (let i = 0; i < newSets; i++) {
      App.state.setHistory.unshift({
        ...base,
        date: newIso,
        day: newDay,
        time: newTime,
        name: newName,
        sec: newSec,
        reps: newReps,
        location: newLoc
      });
    }
    App.state.setHistory = App.state.setHistory.slice(0, 5000);
    App.recordActivityForDate(newIso, newSets, isPriv);
    if (base.exId) {
      if (item.isoDate) App.syncCompletedSetsFromHistory(item.isoDate, base.exId);
      App.syncCompletedSetsFromHistory(newIso, base.exId);
    }
    if (item.attachedScoreIdx !== undefined && App.state.cardioLogs[item.attachedScoreIdx]) {
      const c = App.state.cardioLogs[item.attachedScoreIdx];
      const oldIso = item.isoDate;
      c.isoDate = newIso;
      c.date = newLocaleDate;
      c.time = newTime;
      c.min = Math.max(1, Math.round((newSec * newSets) / 60));
      if (oldIso && oldIso !== newIso) {
        App.recordActivityForDate(oldIso, -1, false);
        App.recordActivityForDate(newIso, 1, false);
      }
      if (c.type === 'boxing') {
        c.hits = (document.getElementById('edHistHits')?.value || '').trim() || '—';
        c.level = (document.getElementById('edHistMode')?.value || '').trim() || '—';
        if (c.level !== '—') App.state.lastBoxingMode = c.level;
      } else if (c.type === 'treadmill') {
        const rawInc = document.getElementById('edHistIncline')?.value;
        c.speed = document.getElementById('edHistSpeed')?.value || c.speed;
        c.incline = (rawInc !== '' && rawInc != null) ? rawInc : c.incline;
      } else {
        c.resistance = document.getElementById('edHistRes')?.value || 'Moderate';
      }
    }
  } else if (item.kind === 'score') {
    const c = App.state.cardioLogs[item.index];
    if (c) {
      const oldIso = item.isoDate;
      c.isoDate = newIso;
      c.date = newLocaleDate;
      if (oldIso && oldIso !== newIso) {
        App.recordActivityForDate(oldIso, -1, false);
        App.recordActivityForDate(newIso, 1, false);
      }
      c.min = Math.max(1, Number(document.getElementById('edHistMin')?.value) || c.min || 10);
      if (c.type === 'boxing') {
        c.hits = (document.getElementById('edHistHits')?.value || '').trim() || '—';
        c.level = (document.getElementById('edHistMode')?.value || '').trim() || '—';
        if (c.level !== '—') App.state.lastBoxingMode = c.level;
      } else if (c.type === 'treadmill') {
        const rawInc = document.getElementById('edHistIncline')?.value;
        c.speed = document.getElementById('edHistSpeed')?.value || c.speed;
        c.incline = (rawInc !== '' && rawInc != null) ? rawInc : c.incline;
      } else {
        c.resistance = document.getElementById('edHistRes')?.value || 'Moderate';
      }
    }
  } else if (item.kind === 'water') {
    const newMl = Math.max(0, Math.min(10000, Math.round(Number(document.getElementById('edHistMl')?.value) || 0)));
    const prevGoal = item.isoKey && App.state.waterGoalsByDate ? App.state.waterGoalsByDate[item.isoKey] : null;
    if (item.isoKey && item.isoKey !== newIso) {
      delete App.state.waterLogs[item.isoKey];
      if (App.state.waterGoalsByDate) delete App.state.waterGoalsByDate[item.isoKey];
    }
    if (newMl > 0) {
      App.state.waterLogs[newIso] = newMl;
      if (App.snapshotWaterGoalForDate) App.snapshotWaterGoalForDate(newIso, prevGoal || App.getWaterGoalForDate(newIso));
    } else {
      delete App.state.waterLogs[newIso];
      if (App.state.waterGoalsByDate) delete App.state.waterGoalsByDate[newIso];
    }
    if (App.syncNativeReminders) App.syncNativeReminders(false);
  } else if (item.kind === 'effort') {
    const s = App.state.sessionLogs[item.index];
    if (s) {
      const oldIso = item.isoDate;
      s.isoDate = newIso;
      s.date = newLocaleDate;
      s.day = App.getDayNameFromIso(newIso);
      s.rpe = document.getElementById('edHistRpe')?.value || s.rpe;
      if (oldIso && oldIso !== newIso) {
        App.recordActivityForDate(oldIso, -2, false);
        App.recordActivityForDate(newIso, 2, false);
      }
    }
  } else if (item.kind === 'note') {
    const txt = (document.getElementById('edHistNote')?.value || '').trim();
    if (item.isoKey && item.isoKey !== newIso) {
      delete App.state.noteHistory[item.isoKey];
      App.syncDailyNoteIfInCurrentWeek(item.isoKey, '');
    }
    if (txt) App.state.noteHistory[newIso] = txt;
    else delete App.state.noteHistory[newIso];
    App.syncDailyNoteIfInCurrentWeek(newIso, txt);
  } else if (item.kind === 'hold') {
    const h = App.state.holdPrs[item.index];
    if (h) {
      h.isoDate = newIso;
      h.date = newLocaleDate;
      h.name = (document.getElementById('edHistName')?.value || '').trim() || h.name;
      h.sec = Math.max(1, Number(document.getElementById('edHistSec')?.value) || h.sec);
    }
  }

  App.saveState();
  if (App.syncNativeReminders) App.syncNativeReminders(false);
  App.closeModal('historyDetailModal');
  App.renderAll();
  App.renderPersonalBestsStrip();
  App.renderProgressCharts();
  App.renderAllHistoryList();
  App.playPing();
  App.showToast('Entry updated ✓');
};

App.deleteHistoryEntry = function () {
  const item = App._activeHistItem;
  if (!item) return;
  const prevStateJson = JSON.stringify(App.state);

  if (item.kind === 'workout') {
    const base = item.sample || {};
    const isPriv = !!base.isPrivate;
    const removeSet = new Set(item.indices);
    App.state.setHistory = (App.state.setHistory || []).filter((_, idx) => !removeSet.has(idx));
    if (item.isoDate) App.recordActivityForDate(item.isoDate, -item.sets, isPriv);
    if (item.isoDate && base.exId) App.syncCompletedSetsFromHistory(item.isoDate, base.exId);
    if (item.attachedScoreIdx !== undefined && App.state.cardioLogs[item.attachedScoreIdx]) {
      App.state.cardioLogs.splice(item.attachedScoreIdx, 1);
      if (item.isoDate) App.recordActivityForDate(item.isoDate, -1, false);
    }
  } else if (item.kind === 'score') {
    App.state.cardioLogs.splice(item.index, 1);
    if (item.isoDate) App.recordActivityForDate(item.isoDate, -1, false);
  } else if (item.kind === 'water') {
    delete App.state.waterLogs[item.isoKey];
    if (App.state.waterGoalsByDate) delete App.state.waterGoalsByDate[item.isoKey];
    if (App.syncNativeReminders) App.syncNativeReminders(false);
  } else if (item.kind === 'effort') {
    App.state.sessionLogs.splice(item.index, 1);
    if (item.isoDate) App.recordActivityForDate(item.isoDate, -2, false);
  } else if (item.kind === 'note') {
    delete App.state.noteHistory[item.isoKey];
    App.syncDailyNoteIfInCurrentWeek(item.isoKey, '');
  } else if (item.kind === 'hold') {
    App.state.holdPrs.splice(item.index, 1);
  }

  App.saveState();
  if (App.syncNativeReminders) App.syncNativeReminders(false);
  App.closeModal('historyDetailModal');
  App.renderAll();
  App.renderPersonalBestsStrip();
  App.renderProgressCharts();
  App.renderAllHistoryList();
  App.showToast('Entry deleted', () => {
    try {
      App.state = App.sanitizeImportedState(JSON.parse(prevStateJson));
      App.saveState();
      if (App.syncNativeReminders) App.syncNativeReminders(false);
      App.renderAll();
      App.renderPersonalBestsStrip();
      App.renderProgressCharts();
      App.renderAllHistoryList();
    } catch (e) {}
  });
};

// ---------------- ADD PAST ENTRY MODAL ----------------
App.openAddPastModal = function () {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const yestIso = App.getIsoDate(d);
  const dateInp = document.getElementById('addPastDateInput');
  if (dateInp) dateInp.value = App._histDateFilter || yestIso;

  const focusSel = document.getElementById('addPastFocusSelect');
  if (focusSel) {
    focusSel.innerHTML = App.getVisibleFocusIds().map(id => {
      const f = App.FOCUSES[id];
      return `<option value="${id}">${f.icon} ${App.escapeHtml(f.name)}</option>`;
    }).join('');
  }
  const setsInp = document.getElementById('addPastSetsInput');
  if (setsInp) setsInp.value = '3';
  const locSel = document.getElementById('addPastLocSelect');
  if (locSel) locSel.value = 'out_of_bed';
  App.populateAddPastExercises();

  const bHits = document.getElementById('addPastBoxHitsInput');
  if (bHits) bHits.value = '';
  const bMode = document.getElementById('addPastBoxModeInput');
  if (bMode) bMode.value = App.state.lastBoxingMode || '';
  const tmSpd = document.getElementById('addPastTmSpdInput');
  if (tmSpd) tmSpd.value = App.state.treadmill.inclineWalkSpeed;
  const tmInc = document.getElementById('addPastTmIncInput');
  if (tmInc) tmInc.value = App.state.treadmill.inclineLevel;
  const wInp = document.getElementById('addPastWaterInput');
  if (wInp) wInp.value = String(App.state.waterGoalMl || 1000);
  const rpeSel = document.getElementById('addPastRpeSelect');
  if (rpeSel) rpeSel.value = '';
  const nTxt = document.getElementById('addPastNoteText');
  if (nTxt) nTxt.value = '';

  App.setAddPastType('workout');
  App.onAddPastScoreTypeChange();
  App.openModal('addPastModal');
};

App.setAddPastType = function (type) {
  App._addPastType = type;
  const act = 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-sm font-semibold';
  const inact = 'text-stone-500 dark:text-stone-400 font-medium';
  const map = {
    workout: ['addPastTypeWorkout', 'addPastWorkoutFields'],
    score: ['addPastTypeScore', 'addPastScoreFields'],
    water: ['addPastTypeWater', 'addPastWaterFields'],
    note: ['addPastTypeNote', 'addPastNoteFields']
  };
  Object.entries(map).forEach(([k, [btnId, secId]]) => {
    const isAct = k === type;
    const b = document.getElementById(btnId);
    if (b) b.className = `py-1.5 rounded-lg text-[11px] transition ${isAct ? act : inact}`;
    document.getElementById(secId)?.classList.toggle('hidden', !isAct);
  });
};

App.populateAddPastExercises = function () {
  const focusId = document.getElementById('addPastFocusSelect')?.value || 'upper';
  const loc = document.getElementById('addPastLocSelect')?.value || 'out_of_bed';
  const exSel = document.getElementById('addPastExSelect');
  if (!exSel) return;
  const prevVal = exSel.value;
  const builtIn = App.FOCUS_EXERCISES[focusId] || [];
  const customs = ((App.state.customExercises && App.state.customExercises[focusId]) || []).map(App.wrapCustomExercise);
  const list = [...builtIn, ...customs];
  exSel.innerHTML = list.map(ex => {
    const bedV = loc === 'in_bed' ? (ex.variants || []).find(v => v.mode === 'bed') : null;
    const v = bedV || App.getCompatibleVariants(ex)[0] || ex.variants[0];
    return `<option value="${ex.id}">${App.escapeHtml(App.formatCue(v.name))}</option>`;
  }).join('');
  if (prevVal && list.some(e => e.id === prevVal)) exSel.value = prevVal;
};

App.onAddPastScoreTypeChange = function () {
  const t = document.getElementById('addPastScoreTypeSelect')?.value || 'boxing';
  document.getElementById('addPastBoxRow')?.classList.toggle('hidden', t !== 'boxing');
  document.getElementById('addPastTmRow')?.classList.toggle('hidden', t !== 'treadmill');
  document.getElementById('addPastCycleRow')?.classList.toggle('hidden', t !== 'cycle-legs');
};

App.bumpAddPastWater = function (delta) {
  const inp = document.getElementById('addPastWaterInput');
  if (!inp) return;
  const cur = Number(inp.value) || 0;
  inp.value = String(Math.max(0, Math.min(10000, cur + delta)));
};

App.saveAddPastEntry = function () {
  const iso = document.getElementById('addPastDateInput')?.value || App.getIsoDate();
  const [y, m, d] = iso.split('-').map(Number);
  const localeDate = new Date(y, (m || 1) - 1, d || 1).toLocaleDateString();
  const dayName = App.getDayNameFromIso(iso);

  if (App._addPastType === 'workout') {
    const focusId = document.getElementById('addPastFocusSelect')?.value || 'upper';
    const exId = document.getElementById('addPastExSelect')?.value || '';
    const sets = Math.max(1, Math.min(10, parseInt(document.getElementById('addPastSetsInput')?.value, 10) || 3));
    const loc = document.getElementById('addPastLocSelect')?.value === 'in_bed' ? 'in_bed' : 'out_of_bed';

    const builtIn = App.FOCUS_EXERCISES[focusId] || [];
    const customs = ((App.state.customExercises && App.state.customExercises[focusId]) || []).map(App.wrapCustomExercise);
    const ex = [...builtIn, ...customs].find(e => e.id === exId);
    const variants = (ex && ex.variants) || [];
    const chosen = (loc === 'in_bed' ? variants.find(v => v.mode === 'bed') : null) || (ex ? App.getCompatibleVariants(ex)[0] : null) || variants[0] || { name: 'Workout', gearTag: 'Bodyweight', sec: [40, 50, 60] };
    const lvIdx = App.state.level - 1;
    const sec = (chosen.sec && chosen.sec[lvIdx]) || 40;
    const reps = Array.isArray(chosen.reps) ? (chosen.reps[lvIdx] || chosen.reps[0] || '') : '';
    const isPriv = !!(App.FOCUSES[focusId] && App.FOCUSES[focusId].privateModule);

    if (!Array.isArray(App.state.setHistory)) App.state.setHistory = [];
    for (let i = 0; i < sets; i++) {
      App.state.setHistory.unshift({
        date: iso,
        day: dayName,
        time: '',
        focus: focusId,
        exId: exId || 'manual',
        name: App.formatCue(chosen.name),
        gear: App.formatCue(chosen.gearTag || (loc === 'in_bed' ? 'In-Bed' : 'Bodyweight')),
        location: loc,
        energy: 'fresh',
        level: App.state.level,
        sec,
        reps,
        source: 'manual',
        isPrivate: isPriv
      });
    }
    App.state.setHistory = App.state.setHistory.slice(0, 5000);
    if (!isPriv && App.snapshotDayTargetForDate) {
      App.snapshotDayTargetForDate(iso, (App.FOCUS_EXERCISES[focusId] || []).length || 3);
    }
    App.recordActivityForDate(iso, sets, isPriv);
    if (exId) App.syncCompletedSetsFromHistory(iso, exId);
  } else if (App._addPastType === 'score') {
    const type = document.getElementById('addPastScoreTypeSelect')?.value || 'boxing';
    const min = Math.max(1, Number(document.getElementById('addPastScoreMinInput')?.value) || 10);
    const entry = { date: localeDate, isoDate: iso, time: '', type, min };
    if (type === 'boxing') {
      entry.hits = (document.getElementById('addPastBoxHitsInput')?.value || '').trim() || '—';
      entry.level = (document.getElementById('addPastBoxModeInput')?.value || '').trim() || '—';
      if (entry.level !== '—') App.state.lastBoxingMode = entry.level;
    } else if (type === 'treadmill') {
      const rawInc = document.getElementById('addPastTmIncInput')?.value;
      entry.speed = document.getElementById('addPastTmSpdInput')?.value || App.state.treadmill.inclineWalkSpeed;
      entry.incline = (rawInc !== '' && rawInc != null) ? rawInc : App.state.treadmill.inclineLevel;
    } else {
      entry.resistance = document.getElementById('addPastCycleResInput')?.value || 'Moderate';
    }
    App.state.cardioLogs.unshift(entry);
    App.state.cardioLogs = App.state.cardioLogs.slice(0, 1000);
    App.recordActivityForDate(iso, 1, false);
  } else if (App._addPastType === 'water') {
    const ml = Math.max(0, Math.min(10000, Math.round(Number(document.getElementById('addPastWaterInput')?.value) || 0)));
    if (!App.state.waterLogs) App.state.waterLogs = {};
    if (ml > 0) {
      App.state.waterLogs[iso] = ml;
      if (App.snapshotWaterGoalForDate) App.snapshotWaterGoalForDate(iso, App.getWaterGoalForDate(iso));
    } else {
      delete App.state.waterLogs[iso];
      if (App.state.waterGoalsByDate) delete App.state.waterGoalsByDate[iso];
    }
    if (App.syncNativeReminders) App.syncNativeReminders(false);
  } else if (App._addPastType === 'note') {
    const rpe = document.getElementById('addPastRpeSelect')?.value || '';
    const txt = (document.getElementById('addPastNoteText')?.value || '').trim();
    if (rpe) {
      const cfg = App.getDayConfig(dayName);
      const entry = {
        date: localeDate,
        isoDate: iso,
        time: '',
        day: dayName,
        focusId: cfg.focusId,
        focus: cfg.focus.short,
        level: App.state.level,
        rpe,
        min: App.estimateDayMinutes(dayName)
      };
      const exIdx = (App.state.sessionLogs || []).findIndex(s => s && s.isoDate === iso);
      if (exIdx !== -1) {
        App.state.sessionLogs[exIdx] = entry;
      } else {
        App.state.sessionLogs.unshift(entry);
        App.recordActivityForDate(iso, 2, false);
      }
      App.state.sessionLogs = App.state.sessionLogs.slice(0, 1000);
    }
    if (txt) {
      if (!App.state.noteHistory) App.state.noteHistory = {};
      App.state.noteHistory[iso] = txt;
      App.syncDailyNoteIfInCurrentWeek(iso, txt);
    }
    if (!rpe && !txt) { App.closeModal('addPastModal'); return; }
  }

  App.saveState();
  App.closeModal('addPastModal');
  App.renderAll();
  App.renderPersonalBestsStrip();
  App.renderProgressCharts();
  App.renderAllHistoryList();
  App.playPing();
  App.showToast('Past entry saved ✓');
};
