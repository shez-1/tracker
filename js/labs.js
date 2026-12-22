// Performance Labs: Reflex Tap Lab (private), Rhythm Pacer + Glide Sensor, Max Hold PRs, Cardio Logger & Personal Bests
window.App = window.App || {};

App._lastBurstTapMs = 0;
App.BURST_SLAM_GUARD_MS = 40;

App.isBurstSlam = function () {
  const now = performance.now();
  if (now - App._lastBurstTapMs < App.BURST_SLAM_GUARD_MS) return true;
  App._lastBurstTapMs = now;
  return false;
};

App.recordTapBenchmark = function (modeLabel, durSec, count, splits) {
  const tps = +(count / Math.max(1, durSec)).toFixed(1);
  const firstSplit = (splits && splits[0]) || 1;
  const lastSplit = (splits && splits[splits.length - 1]) || 0;
  const consistency = Math.max(0, Math.min(100, Math.round((lastSplit / firstSplit) * 100)));
  App.state.tapHistory.unshift({
    date: new Date().toLocaleDateString(),
    mode: modeLabel,
    dur: durSec,
    count,
    tps,
    consistency
  });
  App.state.tapHistory = App.state.tapHistory.slice(0, 12);
  return { tps, firstSplit, lastSplit, consistency };
};

// ---------------- REFLEX TAP LAB (Private module only) ----------------
App.tapLab = {
  mode: 'four', dur: 20, rem: 20, running: false, paused: false,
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
  App.setTapLabMode(App.tapLab.mode);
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

App.setTapLabMode = function (m) {
  App.tapLab.mode = m;
  const act = 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-sm font-semibold';
  const inact = 'text-stone-500 dark:text-stone-400 font-medium';
  document.getElementById('tapModeSpaceBtn').className = `px-2.5 py-1 rounded-lg text-[11px] transition ${m === 'space' ? act : inact}`;
  document.getElementById('tapModeFourBtn').className = `px-2.5 py-1 rounded-lg text-[11px] transition ${m === 'four' ? act : inact}`;
  document.getElementById('spacePadContainer').className = m === 'space' ? 'flex justify-center' : 'hidden';
  document.getElementById('fourPadContainer').className = m === 'four' ? 'grid grid-cols-1 sm:grid-cols-2 gap-3' : 'hidden';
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
      b.className = `px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition ${
        App.tapLab.dur === d
          ? 'bg-sage-600 text-white border-sage-600'
          : 'bg-white dark:bg-stone-950 text-stone-600 dark:text-stone-300 border-stone-200 dark:border-stone-800'
      }`;
    }
  });
  document.getElementById('tapLabAutoRestBanner').classList.add('hidden');
  document.getElementById('tapLabActiveControls').classList.add('hidden');
  App.updateTapLabUI();
};

App.registerTapInput = function (code) {
  if (App.tapLab.restRem > 0 || App.tapLab.paused) return;
  if (App.tapLab.mode === 'space' && code !== 'Space') return;
  if (App.tapLab.mode === 'four' && !['KeyD', 'KeyF', 'KeyJ', 'KeyK'].includes(code)) return;
  if (App.isBurstSlam()) return;

  if (!App.tapLab.running) {
    if (App.tapLab.rem <= 0) App.resetTapLab();
    App.tapLab.running = true;
    App._tapLabLastTickMs = performance.now();
    document.getElementById('tapLabActiveControls').classList.remove('hidden');
    App.tapLab.iv = setInterval(() => {
      const now = performance.now();
      if (App.tapLab.paused) { App._tapLabLastTickMs = now; return; }
      const dtSec = (now - App._tapLabLastTickMs) / 1000;
      App._tapLabLastTickMs = now;
      App.tapLab.rem = Math.max(0, +(App.tapLab.rem - dtSec).toFixed(1));
      if (App.tapLab.rem <= 0) App.finishTapRun();
      App.updateTapLabUI();
    }, 100);
  }

  App.tapLab.count++;
  if (code === 'KeyD' || code === 'KeyF') App.tapLab.left++;
  if (code === 'KeyJ' || code === 'KeyK') App.tapLab.right++;
  const padMap = { Space: 'padKeySpace', KeyD: 'padKeyD', KeyF: 'padKeyF', KeyJ: 'padKeyJ', KeyK: 'padKeyK' };
  const padEl = document.getElementById(padMap[code]);
  if (padEl) {
    padEl.classList.add('scale-95', 'border-sage-500', 'bg-sage-500/20');
    setTimeout(() => padEl.classList.remove('scale-95', 'border-sage-500', 'bg-sage-500/20'), 90);
  }
  const splitIdx = Math.min(App.tapLab.splits.length - 1, Math.floor((App.tapLab.dur - App.tapLab.rem) / 4));
  App.tapLab.splits[splitIdx]++;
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
  document.getElementById('tapLabActiveControls').classList.add('hidden');
  App.playChime();
  const stats = App.recordTapBenchmark(App.tapLab.mode === 'four' ? 'Both Hands' : '1-Hand', App.tapLab.dur, App.tapLab.count, App.tapLab.splits);
  document.getElementById('tapLabConsistencyDisplay').textContent = `${stats.consistency}%`;
  document.getElementById('tapLabDropoffBadge').textContent = `First 4s: ${stats.firstSplit} taps • Last 4s: ${stats.lastSplit} taps`;
  App.renderTapChart();
  if (App.tapLab.linkedExId && App.markNextIncompleteSet) {
    App.markNextIncompleteSet(App.tapLab.linkedExId, App.tapLab.linkedDay);
  }
  App.saveState();
  App.renderTapHistory();

  const totalRest = App.getRestDuration();
  App.tapLab.restRem = totalRest;
  App.tapLab.restPaused = false;
  App._tapRestLastTickMs = performance.now();
  App._tapRestAccSec = 0;
  document.getElementById('tapLabAutoRestBanner').classList.remove('hidden');
  document.getElementById('tapRestCountdown').textContent = `${App.tapLab.restRem}s`;
  App.updateBreathElement(document.getElementById('tapRestBreathBadge'), 0, App.state.restBreathEnabled);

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
    const elapsedSec = Math.max(0, totalRest - App.tapLab.restRem);
    App.updateBreathElement(document.getElementById('tapRestBreathBadge'), elapsedSec * 1000, App.state.restBreathEnabled);
    if (App.state.restBreathEnabled && App.tapLab.restRem > 0) {
      const mod10 = elapsedSec % 10;
      if (mod10 === 0 || mod10 === 4) App.playTone(mod10 === 0 ? 528 : 396, 0.06, 'sine', 0.3);
    }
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

App.renderTapChart = function () {
  const maxVal = Math.max(1, ...App.tapLab.splits);
  document.getElementById('tapLabChartContainer').innerHTML = App.tapLab.splits.map((v, i) => `
    <div class="flex-1 flex flex-col items-center gap-1">
      <div class="w-full rounded-t bg-sage-500/80 transition-all" style="height:${Math.round((v / maxVal) * 56)}px"></div>
      <span class="text-[9px] text-stone-400">${(i + 1) * 4}s</span>
    </div>`).join('');
};

App.renderTapHistory = function () {
  const esc = App.escapeHtml;
  document.getElementById('tapLabHistoryList').innerHTML = App.state.tapHistory.length
    ? App.state.tapHistory.map(h => `<div class="p-2 rounded-lg bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 flex justify-between text-[11px]"><span>${esc(h.date)} • ${esc(h.mode)} (${esc(h.dur)}s)</span><span class="font-bold text-amber-500">${esc(h.count)} taps (${esc(h.tps)}/s • ${esc(h.consistency)}%)</span></div>`).join('')
    : '<div class="text-[11px] text-stone-400">No saved runs yet.</div>';
};

App.clearTapHistory = function () {
  App.state.tapHistory = [];
  App.saveState();
  App.renderTapHistory();
};

// ---------------- RHYTHM PACER, MAX HOLD PR, CARDIO LOGGER & PERSONAL BESTS ----------------
App.pacer = {
  bpm: 120, baseBpm: 120, dur: 30, rem: 30, elapsed: 0,
  running: false, left: true, linkedExId: null, linkedDay: null,
  iv: null, secIv: null, restIv: null, restRem: 0, restPaused: false
};
App._pacerLastTickMs = 0;
App._pacerAccSec = 0;
App._pacerRestLastTickMs = 0;
App._pacerRestAccSec = 0;
App.holdSw = { sec: 0, running: false, iv: null };
App._holdLastTickMs = 0;
App.glideState = { activePointerId: null, lastX: null, dir: 0, peakX: null, reversals: [], count: 0, lastSpanPx: 0 };

App.renderPersonalBestsStrip = function () {
  const el = document.getElementById('perfPersonalBestsStrip');
  if (!el) return;
  const pb = App.getPersonalBests();
  const tmLabel = pb.topTreadmill
    ? `${pb.topTreadmill.speed || '—'} / Inc ${pb.topTreadmill.incline || '—'}`
    : '—';
  el.innerHTML = `
    <div class="p-2 rounded-xl bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-center">
      <div class="text-[10px] uppercase text-stone-400">Cardio Total</div>
      <div class="text-xs sm:text-sm font-bold text-rose-500 tabular-nums mt-0.5">${pb.totalCardioMin} min</div>
    </div>
    <div class="p-2 rounded-xl bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-center">
      <div class="text-[10px] uppercase text-stone-400">Best Boxing</div>
      <div class="text-xs sm:text-sm font-bold text-amber-500 tabular-nums mt-0.5">${pb.bestBoxingHits ? `${pb.bestBoxingHits} hits` : '—'}</div>
    </div>
    <div class="p-2 rounded-xl bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-center">
      <div class="text-[10px] uppercase text-stone-400">Top Treadmill</div>
      <div class="text-xs sm:text-sm font-bold text-sky-500 tabular-nums mt-0.5">${App.escapeHtml(tmLabel)}</div>
    </div>
    <div class="p-2 rounded-xl bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-center">
      <div class="text-[10px] uppercase text-stone-400">Longest Hold</div>
      <div class="text-xs sm:text-sm font-bold text-sage-500 tabular-nums mt-0.5">${pb.longestHold ? `${pb.longestHold.toFixed(1)}s` : '—'}</div>
    </div>`;
};

App.openPerfLabModal = function (tab = 'cardio', exId = null, dur = 30, bpm = null, ramp = false, cardioType = null, day = null) {
  App.pacer.linkedExId = exId;
  App.pacer.linkedDay = exId ? (day || App.state.activeDay) : null;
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

  // Update dynamic KB weight option inside Hold PR selector
  const kbHoldOpt = document.getElementById('holdKbOption');
  if (kbHoldOpt) {
    const label = `${App.state.kettlebellKg || 6} kg Kettlebell Grip Hold`;
    kbHoldOpt.value = label;
    kbHoldOpt.textContent = label;
  }

  if (tab === 'rhythm') {
    const startBpm = bpm || (priv ? 220 : 120);
    document.getElementById('rhythmDurationSelect').value = String([20, 30, 40, 45, 60].includes(dur) ? dur : 30);
    document.getElementById('rhythmRampToggle').checked = !!ramp;
    App.setRhythmBpm(startBpm);
    App.resetRhythmPacer();
  }
  if (tab === 'cardio' && cardioType) {
    const sel = document.getElementById('cardioTypeSelect');
    if (sel) { sel.value = cardioType; App.onCardioTypeChange(); }
    if (dur >= 60) {
      const minEl = document.getElementById('cardioDurationInput');
      if (minEl) minEl.value = Math.max(1, Math.round(dur / 60));
    }
  } else {
    App.onCardioTypeChange();
  }

  App.switchPerfTab(tab);
  App.renderPersonalBestsStrip();
  App.renderHoldPrs();
  App.renderCardioLogs();
  App.openModal('perfLabModal');
};

App.closePerfLabModal = function () {
  clearInterval(App.pacer.iv);
  clearInterval(App.pacer.secIv);
  clearInterval(App.pacer.restIv);
  clearInterval(App.holdSw.iv);
  App.pacer.running = false;
  App.holdSw.running = false;
  const rBtn = document.getElementById('rhythmToggleBtn');
  if (rBtn) rBtn.textContent = 'Start Pacer';
  const hBtn = document.getElementById('holdToggleBtn');
  if (hBtn) hBtn.textContent = 'Start Hold';
  App.closeModal('perfLabModal');
};

App.switchPerfTab = function (tab) {
  ['cardio', 'hold', 'rhythm'].forEach(t => {
    const isAct = t === tab;
    const cap = t[0].toUpperCase() + t.slice(1);
    document.getElementById(`perfView${cap}`)?.classList.toggle('hidden', !isAct);
    const btn = document.getElementById(`perfTab${cap}Btn`);
    if (btn) {
      btn.className = `flex-1 py-1.5 rounded-lg text-xs transition ${
        isAct ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-sm font-semibold'
              : 'text-stone-500 dark:text-stone-400 font-medium'
      }`;
    }
  });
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
  App.pacer.running = false;
  document.getElementById('rhythmToggleBtn').textContent = 'Start Pacer';
  App.playChime();
  if (App.pacer.linkedExId && App.markNextIncompleteSet) {
    App.markNextIncompleteSet(App.pacer.linkedExId, App.pacer.linkedDay);
  }

  const totalRest = App.getRestDuration();
  App.pacer.restRem = totalRest;
  App.pacer.restPaused = false;
  App._pacerRestLastTickMs = performance.now();
  App._pacerRestAccSec = 0;
  document.getElementById('rhythmAutoRestBanner').classList.remove('hidden');
  document.getElementById('rhythmRestCountdown').textContent = `${App.pacer.restRem}s`;
  App.updateBreathElement(document.getElementById('rhythmRestBreathBadge'), 0, App.state.restBreathEnabled);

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
    const elapsedSec = Math.max(0, totalRest - App.pacer.restRem);
    App.updateBreathElement(document.getElementById('rhythmRestBreathBadge'), elapsedSec * 1000, App.state.restBreathEnabled);
    if (App.state.restBreathEnabled && App.pacer.restRem > 0) {
      const mod10 = elapsedSec % 10;
      if (mod10 === 0 || mod10 === 4) App.playTone(mod10 === 0 ? 528 : 396, 0.06, 'sine', 0.3);
    }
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

// ---------------- MAX HOLD PR STOPWATCH ----------------
App.toggleHoldStopwatch = function () {
  if (App.holdSw.running) {
    clearInterval(App.holdSw.iv);
    App.holdSw.running = false;
    document.getElementById('holdToggleBtn').textContent = 'Start Hold';
    return;
  }
  App.holdSw.running = true;
  document.getElementById('holdToggleBtn').textContent = 'Pause';
  App._holdLastTickMs = performance.now();
  App.holdSw.iv = setInterval(() => {
    const now = performance.now();
    const dtSec = (now - App._holdLastTickMs) / 1000;
    App._holdLastTickMs = now;
    App.holdSw.sec = +(App.holdSw.sec + dtSec).toFixed(1);
    document.getElementById('holdStopwatchDisplay').textContent = `${App.holdSw.sec.toFixed(1)}s`;
  }, 100);
};

App.resetHoldStopwatch = function () {
  clearInterval(App.holdSw.iv);
  App.holdSw = { sec: 0, running: false, iv: null };
  document.getElementById('holdStopwatchDisplay').textContent = '00.0s';
  document.getElementById('holdToggleBtn').textContent = 'Start Hold';
};

App.saveHoldBenchmark = function () {
  if (App.holdSw.sec < 1) return;
  App.state.holdPrs.unshift({
    date: new Date().toLocaleDateString(),
    name: document.getElementById('holdExerciseSelect').value,
    sec: App.holdSw.sec
  });
  App.state.holdPrs = App.state.holdPrs.slice(0, 15);
  App.saveState();
  App.renderPersonalBestsStrip();
  App.renderHoldPrs();
  App.playChime();
};

App.renderHoldPrs = function () {
  const el = document.getElementById('holdPrList');
  if (!el) return;
  const esc = App.escapeHtml;
  el.innerHTML = App.state.holdPrs.length
    ? App.state.holdPrs.map(h => `<div class="p-2 rounded-lg bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 flex justify-between text-[11px]"><span>${esc(h.date)} • ${esc(h.name)}</span><span class="font-bold text-sage-500">${Number(h.sec).toFixed(1)}s PR</span></div>`).join('')
    : '<div class="text-[11px] text-stone-400">No saved PR holds yet.</div>';
};

// ---------------- UPGRADED CARDIO & SESSION LOGGER ----------------
App.onCardioTypeChange = function () {
  const type = document.getElementById('cardioTypeSelect')?.value || 'treadmill';
  document.getElementById('cardioTreadmillFields')?.classList.toggle('hidden', type !== 'treadmill');
  document.getElementById('cardioBoxingFields')?.classList.toggle('hidden', type !== 'boxing');
  document.getElementById('cardioCycleFields')?.classList.toggle('hidden', type !== 'cycle-legs' && type !== 'cycle-arms');
};

App.saveCardioLog = function () {
  const type = document.getElementById('cardioTypeSelect').value;
  const entry = {
    date: new Date().toLocaleDateString(),
    type,
    min: Number(document.getElementById('cardioDurationInput').value) || 10,
    avgHr: document.getElementById('cardioAvgHrInput').value || '—',
    peakHr: document.getElementById('cardioPeakHrInput').value || '—',
    azm: document.getElementById('cardioAzmInput').value || '—'
  };
  if (type === 'treadmill') {
    entry.speed = document.getElementById('cardioSpeedInput').value || App.state.treadmill.inclineWalkSpeed;
    entry.incline = document.getElementById('cardioInclineInput').value || App.state.treadmill.inclineLevel;
  } else if (type === 'boxing') {
    entry.level = document.getElementById('cardioBoxLevelInput').value || '—';
    entry.hits = document.getElementById('cardioBoxHitsInput').value || '—';
  } else if (type === 'cycle-legs' || type === 'cycle-arms') {
    entry.resistance = document.getElementById('cardioCycleResInput').value || 'Light';
  }

  App.state.cardioLogs.unshift(entry);
  App.state.cardioLogs = App.state.cardioLogs.slice(0, 20);
  if (App.pacer.linkedExId && App.markNextIncompleteSet) {
    App.markNextIncompleteSet(App.pacer.linkedExId, App.pacer.linkedDay);
  }
  App.saveState();
  App.renderPersonalBestsStrip();
  App.renderCardioLogs();
  App.playChime();
  const saveBtn = document.getElementById('cardioSaveBtn');
  if (saveBtn) {
    saveBtn.textContent = 'Saved ✓';
    saveBtn.disabled = true;
    setTimeout(() => { saveBtn.textContent = 'Save Session'; saveBtn.disabled = false; }, 1400);
  }
};

App.renderCardioLogs = function () {
  const el = document.getElementById('cardioLogList');
  if (!el) return;
  const esc = App.escapeHtml;
  const typeLabels = {
    treadmill: '🏃 Treadmill',
    boxing: '🥊 Music Boxing',
    'cycle-legs': '🚴 Mini Cycle (Legs)',
    'cycle-arms': '💪 Mini Cycle (Arms)',
    step: '🪜 Step Cardio'
  };

  el.innerHTML = App.state.cardioLogs.length
    ? App.state.cardioLogs.map(f => {
      let detail = '';
      if (f.type === 'treadmill' && (f.speed || f.incline)) detail = `Spd ${esc(f.speed || '—')} • Inc ${esc(f.incline || '—')}`;
      else if (f.type === 'boxing') detail = `Lv.${esc(f.level || '—')} • ${esc(f.hits || '—')} hits`;
      else if (f.resistance) detail = `Tension: ${esc(f.resistance)}`;
      const hrPart = (f.avgHr && f.avgHr !== '—') || (f.peakHr && f.peakHr !== '—')
        ? `HR ${esc(f.avgHr)}/${esc(f.peakHr)}` : '';
      const right = [detail, hrPart].filter(Boolean).join(' • ') || `${esc(f.min)}m logged`;
      return `<div class="p-2 rounded-lg bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 flex flex-wrap justify-between gap-1 text-[11px]">
        <span>${esc(f.date)} • ${typeLabels[f.type] || 'Cardio'} (${esc(f.min)}m)</span>
        <span class="font-semibold text-rose-500">${right}</span>
      </div>`;
    }).join('')
    : '<div class="text-[11px] text-stone-400">No cardio or boxing sessions logged yet.</div>';
};

App.clearCardioLogs = function () {
  App.state.cardioLogs = [];
  App.saveState();
  App.renderPersonalBestsStrip();
  App.renderCardioLogs();
};
