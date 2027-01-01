// Progress Overview, Tap Benchmark Helper & Editable All Activity History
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

App.recordTapBenchmark = function (modeLabel, durSec, count, splits, targetIso = null) {
  const iso = targetIso || App.getIsoDate();
  const [y, m, d] = iso.split('-').map(Number);
  const tps = +(count / Math.max(1, durSec)).toFixed(1);
  const firstSplit = (splits && splits[0]) || 1;
  const lastSplit = (splits && splits[splits.length - 1]) || 0;
  const consistency = Math.max(0, Math.min(100, Math.round((lastSplit / firstSplit) * 100)));
  App.state.tapHistory.unshift({
    date: new Date(y, (m || 1) - 1, d || 1).toLocaleDateString(),
    isoDate: iso,
    time: iso === App.getIsoDate() ? App.getTimeHHMM() : '',
    mode: modeLabel,
    dur: durSec,
    count,
    tps,
    consistency
  });
  App.state.tapHistory = App.state.tapHistory.slice(0, 500);
  return { tps, firstSplit, lastSplit, consistency };
};

// ---------------- VISUAL PROGRESS DASHBOARD ----------------
App.renderPersonalBestsStrip = function () {
  const el = document.getElementById('perfPersonalBestsStrip');
  if (!el) return;
  const effDates = App.getEffectiveActivityDates ? App.getEffectiveActivityDates() : (App.state.activityDates || {});
  const activeDaysTotal = Object.values(effDates).filter(v => Number(v) > 0).length;
  const streakWeeks = App.getAutoWeeklyStreak ? App.getAutoWeeklyStreak() : 0;
  const waterVals = Object.values(App.state.waterLogs || {}).map(Number).filter(v => Number.isFinite(v) && v > 0);
  const avgWater = waterVals.length ? Math.round(waterVals.reduce((a, b) => a + b, 0) / waterVals.length) : 0;
  el.innerHTML = `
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
App._selectedEffortHeatmapIso = '';

App.selectHeatmapDay = function (kind, iso) {
  if (kind === 'water') {
    App._selectedWaterHeatmapIso = App._selectedWaterHeatmapIso === iso ? '' : iso;
  } else if (kind === 'effort') {
    App._selectedEffortHeatmapIso = App._selectedEffortHeatmapIso === iso ? '' : iso;
  } else {
    App._selectedActivityHeatmapIso = App._selectedActivityHeatmapIso === iso ? '' : iso;
  }
  App.renderProgressCharts();
};

App.jumpToHistoryDate = function (iso) {
  if (!iso) return;
  App._histTypeFilter = 'all';
  App._histDateFilter = iso;
  const inp = document.getElementById('historyDateFilter');
  if (inp) inp.value = iso;
  document.getElementById('historyDateClearBtn')?.classList.remove('hidden');
  App.switchProgressSubTab('history');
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

  // 1. Last 28 Days Activity Grid (newest first -> Today is top-left; green gradient by exercises completed)
  const hmEl = document.getElementById('progressHeatmapGrid');
  if (hmEl) {
    const cells = [];
    let activeLast28 = 0;
    let selectedSummary = '';
    for (let i = 0; i < 28; i++) {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
      const iso = App.getIsoDate(d);
      const daySets = setsByDate[iso] || [];
      const uniqueEx = new Set(daySets.map(s => s.exId || s.name || 'move'));
      const doneEx = uniqueEx.size;
      const targetEx = App.getExerciseTargetForDate ? App.getExerciseTargetForDate(iso, daySets) : 3;
      const pts = effDates[iso] || 0;
      const hasAny = doneEx > 0 || pts > 0;
      const dayStatus = App.getDayStatusForDate ? App.getDayStatusForDate(iso) : '';
      if (hasAny) activeLast28++;

      const ratio = targetEx > 0 ? doneEx / targetEx : 0;
      let cls = 'bg-stone-200/70 dark:bg-stone-800/80';
      if (hasAny) {
        if (ratio >= 1) cls = 'bg-emerald-600 dark:bg-emerald-400';
        else if (ratio >= 0.75) cls = 'bg-emerald-500/85 dark:bg-emerald-500/80';
        else if (ratio >= 0.5) cls = 'bg-emerald-400/75 dark:bg-emerald-600/70';
        else cls = 'bg-emerald-300/75 dark:bg-emerald-800/85';
      } else if (dayStatus === 'sick') {
        cls = 'bg-rose-400/80 dark:bg-rose-500/70';
      } else if (dayStatus === 'rest') {
        cls = 'bg-amber-300/85 dark:bg-amber-500/60';
      }

      const isSel = App._selectedActivityHeatmapIso === iso;
      const ringCls = isSel
        ? 'ring-2 ring-stone-900 dark:ring-white ring-offset-1 dark:ring-offset-stone-900'
        : (i === 0 ? 'ring-2 ring-sage-500 ring-offset-1 dark:ring-offset-stone-900' : '');
      const statusTxt = doneEx > 0
        ? `${doneEx}/${targetEx} exercises`
        : (pts > 0 ? 'Active' : (dayStatus === 'sick' ? '🤒 Sick Day' : dayStatus === 'rest' ? '🛌 Rest Day' : 'Skipped'));
      const shortDate = App.formatShortIsoDate(iso);
      const label = `${shortDate}${i === 0 ? ' (Today)' : ''} · ${statusTxt}`;
      if (isSel) selectedSummary = label;
      cells.push(`<button type="button" onclick="App.selectHeatmapDay('activity', '${iso}')" class="aspect-square rounded-md ${cls} ${ringCls} border border-black/5 dark:border-white/5 transition" title="${App.escapeHtml(label)}" aria-label="${App.escapeHtml(label)}"></button>`);
    }
    hmEl.innerHTML = cells.join('');
    const sumEl = document.getElementById('progressHeatmapSummary');
    if (sumEl) {
      sumEl.textContent = `${activeLast28} active day${activeLast28 === 1 ? '' : 's'}`;
    }
    const detEl = document.getElementById('progressHeatmapDetail');
    if (detEl) {
      if (selectedSummary && App._selectedActivityHeatmapIso) {
        detEl.innerHTML = `<span class="truncate">${App.escapeHtml(selectedSummary)}</span><button type="button" onclick="App.jumpToHistoryDate('${App._selectedActivityHeatmapIso}')" class="shrink-0 underline font-bold hover:opacity-80">View ›</button>`;
        detEl.classList.remove('hidden');
      } else {
        detEl.innerHTML = '';
        detEl.classList.add('hidden');
      }
    }
  }

  // 2. Last 28 Days Water Grid (newest first -> Today is top-left; sky-blue gradient by % of that day's water goal)
  const wGridEl = document.getElementById('waterHeatmapGrid');
  if (wGridEl) {
    const wCells = [];
    let goalDays28 = 0;
    let selectedWaterSummary = '';
    for (let i = 0; i < 28; i++) {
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
      wSumEl.textContent = `${goalDays28} goal day${goalDays28 === 1 ? '' : 's'}`;
    }
    const wDetEl = document.getElementById('waterHeatmapDetail');
    if (wDetEl) {
      if (selectedWaterSummary && App._selectedWaterHeatmapIso) {
        wDetEl.innerHTML = `<span class="truncate">${App.escapeHtml(selectedWaterSummary)}</span><button type="button" onclick="App.jumpToHistoryDate('${App._selectedWaterHeatmapIso}')" class="shrink-0 underline font-bold hover:opacity-80">View ›</button>`;
        wDetEl.classList.remove('hidden');
      } else {
        wDetEl.innerHTML = '';
        wDetEl.classList.add('hidden');
      }
    }
  }

  // 3. Last 28 Days Effort Grid (newest first -> Teal = Easy, Amber = Just Right, Rose = Tough)
  const eGridEl = document.getElementById('effortHeatmapGrid');
  if (eGridEl) {
    const rpeByDate = {};
    (App.state.sessionLogs || []).forEach(s => {
      if (!s || !s.rpe) return;
      const isPrivFocus = s.focusId === 'dexterity' || /grip|dexterity/i.test(String(s.focus || ''));
      if (!priv && isPrivFocus) return;
      const iso = App.resolveEntryIso ? App.resolveEntryIso(s) : (s.isoDate || '');
      if (iso && !rpeByDate[iso]) rpeByDate[iso] = s.rpe;
    });
    const rpeLabels = { easy: '😌 Easy', right: '👍 Just Right', tough: '🔥 Tough' };
    const rpeCls = {
      easy: 'bg-teal-500 dark:bg-teal-400',
      right: 'bg-amber-400 dark:bg-amber-400',
      tough: 'bg-rose-500 dark:bg-rose-400'
    };
    const counts = { easy: 0, right: 0, tough: 0 };
    const eCells = [];
    let selectedEffortSummary = '';
    for (let i = 0; i < 28; i++) {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
      const iso = App.getIsoDate(d);
      const rpe = rpeByDate[iso] || '';
      if (rpe && counts[rpe] !== undefined) counts[rpe]++;
      const cls = rpeCls[rpe] || 'bg-stone-200/70 dark:bg-stone-800/80';
      const isSel = App._selectedEffortHeatmapIso === iso;
      const ringCls = isSel
        ? 'ring-2 ring-stone-900 dark:ring-white ring-offset-1 dark:ring-offset-stone-900'
        : (i === 0 ? 'ring-2 ring-amber-500 ring-offset-1 dark:ring-offset-stone-900' : '');
      const shortDate = App.formatShortIsoDate(iso);
      const statusTxt = rpeLabels[rpe] || 'Not rated';
      const label = `${shortDate}${i === 0 ? ' (Today)' : ''} · ${statusTxt}`;
      if (isSel) selectedEffortSummary = label;
      eCells.push(`<button type="button" onclick="App.selectHeatmapDay('effort', '${iso}')" class="aspect-square rounded-md ${cls} ${ringCls} border border-black/5 dark:border-white/5 transition" title="${App.escapeHtml(label)}" aria-label="${App.escapeHtml(label)}"></button>`);
    }
    eGridEl.innerHTML = eCells.join('');
    const eSumEl = document.getElementById('effortHeatmapSummary');
    if (eSumEl) {
      const totalRated = counts.easy + counts.right + counts.tough;
      eSumEl.textContent = totalRated ? `😌 ${counts.easy} · 👍 ${counts.right} · 🔥 ${counts.tough}` : '0 rated days';
    }
    const eDetEl = document.getElementById('effortHeatmapDetail');
    if (eDetEl) {
      if (selectedEffortSummary && App._selectedEffortHeatmapIso) {
        eDetEl.innerHTML = `<span class="truncate">${App.escapeHtml(selectedEffortSummary)}</span><button type="button" onclick="App.jumpToHistoryDate('${App._selectedEffortHeatmapIso}')" class="shrink-0 underline font-bold hover:opacity-80">View ›</button>`;
        eDetEl.classList.remove('hidden');
      } else {
        eDetEl.innerHTML = '';
        eDetEl.classList.add('hidden');
      }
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

App.openPerfLabModal = function (tab = 'progress') {
  App._selectedActivityHeatmapIso = '';
  App._selectedWaterHeatmapIso = '';
  App._selectedEffortHeatmapIso = '';
  App.switchProgressSubTab(tab === 'history' ? 'history' : 'overview');
  App.openModal('perfLabModal');
};

App.closePerfLabModal = function () {
  App.closeModal('perfLabModal');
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
  if (/cool-?down|shadow boxing/.test(txt)) return '';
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
  const wList = Array.from(wGroups.values());

  // Pass 1: exact exercise ID match (prevents Cool-Down or Shadow Boxing from stealing the main workout's score)
  wList.forEach(g => {
    workoutNameKeys.add(`${g.isoDate}|${String(g.title || '').toLowerCase()}`);
    const gExId = g.sample && g.sample.exId;
    if (!gExId || !g.isoDate) return;
    for (let i = 0; i < cardioLogs.length; i++) {
      if (matchedScoreIdxs.has(i) || !cardioLogs[i]) continue;
      if (App.resolveEntryIso(cardioLogs[i]) !== g.isoDate) continue;
      if (cardioLogs[i].exId && cardioLogs[i].exId === gExId) {
        matchedScoreIdxs.add(i);
        g.attachedScore = cardioLogs[i];
        g.attachedScoreIdx = i;
        if (scoreIcons[cardioLogs[i].type]) g.icon = scoreIcons[cardioLogs[i].type];
        break;
      }
    }
  });

  // Pass 2: fallback match by cardio type for legacy scores without exId (excluding cool-downs & shadow boxing)
  wList.forEach(g => {
    if (!g.attachedScore && g.isoDate) {
      const cType = App.inferCardioTypeForWorkout(g.sample);
      if (cType) {
        for (let i = 0; i < cardioLogs.length; i++) {
          if (matchedScoreIdxs.has(i) || !cardioLogs[i] || cardioLogs[i].exId) continue;
          if (App.resolveEntryIso(cardioLogs[i]) !== g.isoDate) continue;
          const ct = cardioLogs[i].type;
          const isCyclePair = (cType === 'cycle-legs' || cType === 'cycle-arms') && (ct === 'cycle-legs' || ct === 'cycle-arms');
          if (ct === cType || isCyclePair) {
            matchedScoreIdxs.add(i);
            g.attachedScore = cardioLogs[i];
            g.attachedScoreIdx = i;
            if (scoreIcons[cType]) g.icon = scoreIcons[cType];
            break;
          }
        }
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

  // 7. Sick / Rest Days
  Object.entries(App.state.dayStatusByDate || {}).forEach(([iso, st]) => {
    if (st !== 'sick' && st !== 'rest') return;
    const isSick = st === 'sick';
    items.push({
      kind: 'status',
      isoDate: iso,
      time: '23:57',
      icon: isSick ? '🤒' : '🛌',
      title: isSick ? 'Sick Day' : 'Rest Day',
      rowTitle: isSick ? 'Sick Day' : 'Rest Day',
      isoKey: iso,
      status: st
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
    if (App._histTypeFilter === 'note') return it.kind === 'note' || it.kind === 'status';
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
      const unit = (App.state.treadmill && App.state.treadmill.unit) || 'km/h';
      parts.push(row('Speed', c.speed ? `${c.speed} ${unit}` : '—'));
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
  } else if (item.kind === 'status') {
    html = [
      row('Date', item.isoDate || '—'),
      row('Status', item.status === 'sick' ? '🤒 Sick Day' : '🛌 Rest Day')
    ].join('');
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
  } else if (item.kind === 'status') {
    html = `
      <div><label class="text-[11px] text-stone-400">Date</label><input id="edHistDate" type="date" value="${esc(item.isoDate)}" class="${inpCls}"></div>
      <div><label class="text-[11px] text-stone-400">Day Status</label><select id="edHistStatus" class="${inpCls}">
        <option value="sick" ${item.status === 'sick' ? 'selected' : ''}>🤒 Sick Day</option>
        <option value="rest" ${item.status === 'rest' ? 'selected' : ''}>🛌 Rest Day</option>
      </select></div>`;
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
    const prevTimes = item.isoKey && App.state.waterLogTimesByDate ? App.state.waterLogTimesByDate[item.isoKey] : null;
    if (item.isoKey && item.isoKey !== newIso) {
      delete App.state.waterLogs[item.isoKey];
      if (App.state.waterGoalsByDate) delete App.state.waterGoalsByDate[item.isoKey];
      if (App.state.waterLogTimesByDate) delete App.state.waterLogTimesByDate[item.isoKey];
    }
    if (newMl > 0) {
      App.state.waterLogs[newIso] = newMl;
      if (App.snapshotWaterGoalForDate) App.snapshotWaterGoalForDate(newIso, prevGoal || App.getWaterGoalForDate(newIso));
      if (prevTimes && item.isoKey !== newIso) {
        if (!App.state.waterLogTimesByDate) App.state.waterLogTimesByDate = {};
        App.state.waterLogTimesByDate[newIso] = prevTimes;
      }
    } else {
      delete App.state.waterLogs[newIso];
      if (App.state.waterGoalsByDate) delete App.state.waterGoalsByDate[newIso];
      if (App.state.waterLogTimesByDate) delete App.state.waterLogTimesByDate[newIso];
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
  } else if (item.kind === 'status') {
    const st = document.getElementById('edHistStatus')?.value === 'rest' ? 'rest' : 'sick';
    if (!App.state.dayStatusByDate) App.state.dayStatusByDate = {};
    if (item.isoKey && item.isoKey !== newIso) delete App.state.dayStatusByDate[item.isoKey];
    App.state.dayStatusByDate[newIso] = st;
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
  if (App.hapticTap) App.hapticTap(true);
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
    if (App.state.waterLogTimesByDate) delete App.state.waterLogTimesByDate[item.isoKey];
    if (App.syncNativeReminders) App.syncNativeReminders(false);
  } else if (item.kind === 'effort') {
    App.state.sessionLogs.splice(item.index, 1);
    if (item.isoDate) App.recordActivityForDate(item.isoDate, -2, false);
  } else if (item.kind === 'note') {
    delete App.state.noteHistory[item.isoKey];
    App.syncDailyNoteIfInCurrentWeek(item.isoKey, '');
  } else if (item.kind === 'status') {
    if (App.state.dayStatusByDate) delete App.state.dayStatusByDate[item.isoKey];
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

// ---------------- ADD PAST ENTRY MODAL (3 Clean Tabs: Move + Optional Score, Water, Note/Effort) ----------------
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
  const locSel = document.getElementById('addPastLocSelect');
  if (locSel) locSel.value = 'out_of_bed';
  App.populateAddPastExercises();

  const bHits = document.getElementById('addPastBoxHitsInput');
  if (bHits) bHits.value = '';
  const bMode = document.getElementById('addPastBoxModeInput');
  if (bMode) bMode.value = '';
  const tmSpd = document.getElementById('addPastTmSpdInput');
  if (tmSpd) tmSpd.value = '';
  const tmInc = document.getElementById('addPastTmIncInput');
  if (tmInc) tmInc.value = '';
  const cycRes = document.getElementById('addPastCycleResInput');
  if (cycRes) cycRes.value = '';

  App.onAddPastDateChange();
  App.setAddPastType('workout');
  App.openModal('addPastModal');
};

App.onAddPastDateChange = function () {
  const iso = document.getElementById('addPastDateInput')?.value || App.getIsoDate();
  const [y, m, d] = iso.split('-').map(Number);
  const localeDate = new Date(y, (m || 1) - 1, d || 1).toLocaleDateString();
  const dayName = App.getDayNameFromIso(iso);

  const wInp = document.getElementById('addPastWaterInput');
  if (wInp) {
    const existingWater = App.state.waterLogs && Number(App.state.waterLogs[iso]);
    wInp.value = String(existingWater > 0 ? existingWater : (App.state.waterGoalMl || 1000));
  }
  const stSel = document.getElementById('addPastStatusSelect');
  if (stSel) {
    stSel.value = App.getDayStatusForDate ? App.getDayStatusForDate(iso) : '';
  }
  const rpeSel = document.getElementById('addPastRpeSelect');
  if (rpeSel) {
    const existingEff = (App.state.sessionLogs || []).find(s => s && (s.isoDate === iso || (s.date === localeDate && s.day === dayName)));
    rpeSel.value = existingEff ? (existingEff.rpe || '') : '';
  }
  const nTxt = document.getElementById('addPastNoteText');
  if (nTxt) {
    nTxt.value = (App.state.noteHistory && App.state.noteHistory[iso]) || '';
  }
};

App.setAddPastType = function (type) {
  App._addPastType = ['workout', 'water', 'note'].includes(type) ? type : 'workout';
  const act = 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-sm font-semibold';
  const inact = 'text-stone-500 dark:text-stone-400 font-medium';
  const map = {
    workout: ['addPastTypeWorkout', 'addPastWorkoutFields'],
    water: ['addPastTypeWater', 'addPastWaterFields'],
    note: ['addPastTypeNote', 'addPastNoteFields']
  };
  Object.entries(map).forEach(([k, [btnId, secId]]) => {
    const isAct = k === App._addPastType;
    const b = document.getElementById(btnId);
    if (b) b.className = `py-1.5 rounded-lg text-[11px] transition ${isAct ? act : inact}`;
    document.getElementById(secId)?.classList.toggle('hidden', !isAct);
  });
};

App._resolveAddPastSelection = function () {
  const focusId = document.getElementById('addPastFocusSelect')?.value || 'upper';
  const rawVal = document.getElementById('addPastExSelect')?.value || '';
  const [exId, vIdxStr] = rawVal.split('|');
  const vIdx = parseInt(vIdxStr, 10);
  const builtIn = App.FOCUS_EXERCISES[focusId] || [];
  const customs = ((App.state.customExercises && App.state.customExercises[focusId]) || []).map(App.wrapCustomExercise);
  const ex = [...builtIn, ...customs].find(e => e.id === exId);
  const variants = (ex && ex.variants) || [];
  const chosen = (Number.isInteger(vIdx) && variants[vIdx]) ? variants[vIdx] : (variants[0] || null);
  return { focusId, exId: exId || 'manual', ex, chosen };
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
  const opts = [];
  const seenNames = new Set();

  list.forEach(ex => {
    const variants = ex.variants || [];
    const compat = loc === 'in_bed'
      ? variants.filter(v => v.mode === 'bed')
      : App.getCompatibleVariants(ex).filter(v => v.mode !== 'bed');
    const pool = compat.length ? compat : variants.slice(0, 1);
    pool.forEach(v => {
      const nm = App.formatCue(v.name);
      if (seenNames.has(nm)) return;
      seenNames.add(nm);
      const rawIdx = variants.indexOf(v);
      opts.push({ val: `${ex.id}|${rawIdx >= 0 ? rawIdx : 0}`, label: nm });
    });
  });

  exSel.innerHTML = opts.map(o => `<option value="${App.escapeHtml(o.val)}">${App.escapeHtml(o.label)}</option>`).join('');
  if (prevVal && opts.some(o => o.val === prevVal)) exSel.value = prevVal;
  App.onAddPastExerciseChange();
};

App.onAddPastExerciseChange = function () {
  const { chosen } = App._resolveAddPastSelection();
  const lvIdx = App.state.level - 1;
  const setsInp = document.getElementById('addPastSetsInput');
  if (setsInp && chosen && chosen.sets) {
    setsInp.value = String(chosen.sets[lvIdx] || chosen.sets[0] || 3);
  }
  const cType = (chosen && chosen.tool === 'cardio' && ['boxing', 'treadmill', 'cycle-legs', 'cycle-arms'].includes(chosen.cardioType))
    ? chosen.cardioType : '';
  document.getElementById('addPastCardioScoreWrap')?.classList.toggle('hidden', !cType);
  document.getElementById('addPastBoxRow')?.classList.toggle('hidden', cType !== 'boxing');
  document.getElementById('addPastTmRow')?.classList.toggle('hidden', cType !== 'treadmill');
  document.getElementById('addPastCycleRow')?.classList.toggle('hidden', cType !== 'cycle-legs' && cType !== 'cycle-arms');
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
    const { focusId, exId, chosen: resolvedChosen } = App._resolveAddPastSelection();
    const sets = Math.max(1, Math.min(10, parseInt(document.getElementById('addPastSetsInput')?.value, 10) || 3));
    const loc = document.getElementById('addPastLocSelect')?.value === 'in_bed' ? 'in_bed' : 'out_of_bed';
    const chosen = resolvedChosen || { name: 'Workout', gearTag: 'Bodyweight', sec: [40, 50, 60] };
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
      const existingTarget = (App.state.dayTargetsByDate && Number(App.state.dayTargetsByDate[iso])) || 0;
      const focusTarget = (App.FOCUS_EXERCISES[focusId] || []).length || 3;
      App.snapshotDayTargetForDate(iso, Math.max(existingTarget, focusTarget));
    }
    App.recordActivityForDate(iso, sets, isPriv);
    if (exId) App.syncCompletedSetsFromHistory(iso, exId);

    // Optional attached Score when user filled in Boxing / Treadmill / Mini-Cycle details
    const cType = (chosen.tool === 'cardio' && ['boxing', 'treadmill', 'cycle-legs', 'cycle-arms'].includes(chosen.cardioType))
      ? chosen.cardioType : '';
    if (cType) {
      const totalMin = Math.max(1, Math.round((sec * sets) / 60));
      let scoreEntry = null;
      if (cType === 'boxing') {
        const hits = (document.getElementById('addPastBoxHitsInput')?.value || '').trim();
        const mode = (document.getElementById('addPastBoxModeInput')?.value || '').trim();
        if (hits || mode) {
          scoreEntry = { date: localeDate, isoDate: iso, time: '', exId, type: 'boxing', min: totalMin, hits: hits || '—', level: mode || '—' };
          if (mode) App.state.lastBoxingMode = mode;
        }
      } else if (cType === 'treadmill') {
        const spd = (document.getElementById('addPastTmSpdInput')?.value || '').trim();
        const inc = (document.getElementById('addPastTmIncInput')?.value || '').trim();
        if (spd !== '' || inc !== '') {
          scoreEntry = {
            date: localeDate, isoDate: iso, time: '', exId, type: 'treadmill', min: totalMin,
            speed: spd !== '' ? spd : App.state.treadmill.inclineWalkSpeed,
            incline: inc !== '' ? inc : App.state.treadmill.inclineLevel
          };
        }
      } else {
        const res = (document.getElementById('addPastCycleResInput')?.value || '').trim();
        if (res) {
          scoreEntry = { date: localeDate, isoDate: iso, time: '', exId, type: cType, min: totalMin, resistance: res };
        }
      }
      if (scoreEntry) {
        App.state.cardioLogs.unshift(scoreEntry);
        App.state.cardioLogs = App.state.cardioLogs.slice(0, 1000);
        App.recordActivityForDate(iso, 1, false);
      }
    }
  } else if (App._addPastType === 'water') {
    const ml = Math.max(0, Math.min(10000, Math.round(Number(document.getElementById('addPastWaterInput')?.value) || 0)));
    if (!App.state.waterLogs) App.state.waterLogs = {};
    if (ml > 0) {
      App.state.waterLogs[iso] = ml;
      if (App.snapshotWaterGoalForDate) App.snapshotWaterGoalForDate(iso, App.getWaterGoalForDate(iso));
    } else {
      delete App.state.waterLogs[iso];
      if (App.state.waterGoalsByDate) delete App.state.waterGoalsByDate[iso];
      if (App.state.waterLogTimesByDate) delete App.state.waterLogTimesByDate[iso];
    }
    if (App.syncNativeReminders) App.syncNativeReminders(false);
  } else if (App._addPastType === 'note') {
    const st = document.getElementById('addPastStatusSelect')?.value || '';
    const prevSt = App.getDayStatusForDate ? App.getDayStatusForDate(iso) : '';
    const rpe = document.getElementById('addPastRpeSelect')?.value || '';
    const txt = (document.getElementById('addPastNoteText')?.value || '').trim();
    const prevNote = (App.state.noteHistory && App.state.noteHistory[iso]) || '';
    const exIdx = (App.state.sessionLogs || []).findIndex(s => s && (s.isoDate === iso || (s.date === localeDate && s.day === dayName)));
    const prevRpe = exIdx !== -1 ? (App.state.sessionLogs[exIdx].rpe || '') : '';

    if (st === 'sick' || st === 'rest') {
      if (!App.state.dayStatusByDate) App.state.dayStatusByDate = {};
      App.state.dayStatusByDate[iso] = st;
    } else if (prevSt && App.state.dayStatusByDate) {
      delete App.state.dayStatusByDate[iso];
    }

    if (rpe) {
      if (exIdx !== -1) {
        // Preserve original time, level, and focus metadata when updating an existing day's effort
        if (App.state.sessionLogs[exIdx].rpe !== rpe) {
          App.state.sessionLogs[exIdx].rpe = rpe;
        }
      } else {
        const cfg = App.getDayConfig(dayName);
        App.state.sessionLogs.unshift({
          date: localeDate,
          isoDate: iso,
          time: '',
          day: dayName,
          focusId: cfg.focusId,
          focus: cfg.focus.short,
          level: App.state.level,
          rpe,
          min: App.estimateDayMinutes(dayName)
        });
        App.recordActivityForDate(iso, 2, false);
        App.state.sessionLogs = App.state.sessionLogs.slice(0, 1000);
      }
    } else if (exIdx !== -1) {
      App.state.sessionLogs.splice(exIdx, 1);
      App.recordActivityForDate(iso, -2, false);
    }

    if (txt) {
      if (!App.state.noteHistory) App.state.noteHistory = {};
      App.state.noteHistory[iso] = txt;
      App.syncDailyNoteIfInCurrentWeek(iso, txt);
    } else if (prevNote && App.state.noteHistory) {
      delete App.state.noteHistory[iso];
      App.syncDailyNoteIfInCurrentWeek(iso, '');
    }

    if (App.syncNativeReminders) App.syncNativeReminders(false);
    if (!rpe && !prevRpe && !txt && !prevNote && !st && !prevSt) { App.closeModal('addPastModal'); return; }
  }

  App.saveState();
  App.closeModal('addPastModal');
  App.renderAll();
  App.renderPersonalBestsStrip();
  App.renderProgressCharts();
  App.renderAllHistoryList();
  if (App.hapticTap) App.hapticTap(true);
  App.showToast('Past entry saved ✓');
};
