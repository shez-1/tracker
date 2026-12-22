// Drift-free Interval & Hold Timer (uses performance.now, restores original work preset after auto-rest)
window.App = window.App || {};

App.RING_CIRC = 276.46;
App.timer = {
  total: 35, rem: 35, workTotal: 35, workLabel: '35s Strength Set',
  running: false, phase: 'WORK', label: '35s Strength Set',
  exId: null, exDay: null, cadenceSec: 0, breathCue: false, halfwayDone: false, iv: null
};
App._timerLastTickMs = 0;
App._timerAccSec = 0;

App.updateTimerUI = function () {
  const disp = document.getElementById('timerDisplay');
  if (!disp) return;
  disp.textContent = App.formatTime(App.timer.rem);
  document.getElementById('timerActiveLabel').textContent = App.timer.label;
  document.getElementById('timerPhaseBadge').textContent = App.timer.phase;
  document.getElementById('timerToggleBtn').textContent = App.timer.running ? 'Pause' : 'Start';
  document.getElementById('timerProgressCircle').style.strokeDashoffset =
    App.RING_CIRC * (1 - (App.timer.rem / Math.max(1, App.timer.total)));
  const showBreath = App.timer.breathCue || (App.timer.phase === 'REST' && App.state.restBreathEnabled);
  const elapsedMs = Math.max(0, (App.timer.total - App.timer.rem) * 1000);
  App.updateBreathElement(document.getElementById('mainTimerBreathCue'), elapsedMs, showBreath);

  const restAdj = document.getElementById('mainTimerRestAdjust');
  if (restAdj) restAdj.classList.toggle('hidden', App.timer.phase !== 'REST');
};

App.adjustMainRest = function (deltaSec) {
  if (App.timer.phase !== 'REST') return;
  App.timer.rem = Math.max(1, App.timer.rem + deltaSec);
  App.timer.total = Math.max(App.timer.total, App.timer.rem);
  App.updateTimerUI();
};

App.setTimerPreset = function (sec, label, exId = null, cadenceSec = 0, breathCue = false, exDay = null) {
  clearInterval(App.timer.iv);
  App.timer = {
    total: sec, rem: sec, workTotal: sec, workLabel: label,
    running: false, phase: 'WORK', label,
    exId, exDay: exId ? (exDay || App.state.activeDay) : null,
    cadenceSec, breathCue, halfwayDone: false, iv: null
  };
  App._timerAccSec = 0;
  App.updateTimerUI();
};

App.launchCardTimer = function (exId, sec, label, cadenceSec = 0, breathCue = false, exDay = null) {
  App.setTimerPreset(sec, label, exId, cadenceSec, breathCue, exDay || App.state.activeDay);
  App.toggleTimer();
};

App.startPrepTimer = function (sec, label) {
  App.closeModal('prepModal');
  App.setTimerPreset(sec, label);
  App.toggleTimer();
};

App.applyCustomTimer = function () {
  const val = parseInt(document.getElementById('customSecondsInput').value, 10);
  if (val >= 5) App.setTimerPreset(val, `${val}s Custom Timer`);
};

App.toggleTimer = function () {
  if (App.timer.running) {
    clearInterval(App.timer.iv);
    App.timer.running = false;
    App.updateTimerUI();
    return;
  }
  App.getAudioCtx();
  App.timer.running = true;
  App._timerLastTickMs = performance.now();
  App._timerAccSec = 0;
  App.updateTimerUI();

  App.timer.iv = setInterval(() => {
    const now = performance.now();
    App._timerAccSec += (now - App._timerLastTickMs) / 1000;
    App._timerLastTickMs = now;
    const wholeSec = Math.floor(App._timerAccSec);
    if (wholeSec < 1) return;
    App._timerAccSec -= wholeSec;

    App.timer.rem = Math.max(0, App.timer.rem - wholeSec);
    const elapsed = App.timer.total - App.timer.rem;

    if (App.timer.phase === 'WORK') {
      if (App.timer.breathCue) {
        const mod10 = elapsed % 10;
        if (mod10 === 0 || mod10 === 4) App.playTone(mod10 === 0 ? 528 : 396, 0.08, 'sine', 0.45);
      } else if (!App.timer.halfwayDone && document.getElementById('halfwayChimeToggle')?.checked && App.timer.rem <= Math.floor(App.timer.total / 2)) {
        App.timer.halfwayDone = true;
        App.playPing();
      } else if (App.timer.cadenceSec > 0 && elapsed > 0 && App.timer.rem > 0 &&
        Math.floor(elapsed / App.timer.cadenceSec) > Math.floor((elapsed - wholeSec) / App.timer.cadenceSec)) {
        App.playPing();
      }
    } else if (App.timer.phase === 'REST' && App.state.restBreathEnabled) {
      const mod10 = elapsed % 10;
      if (mod10 === 0 || mod10 === 4) App.playTone(mod10 === 0 ? 528 : 396, 0.07, 'sine', 0.35);
    }

    if (App.timer.rem <= 0) {
      App.playChime();
      if (App.timer.phase === 'WORK') {
        if (App.timer.exId && App.markNextIncompleteSet) {
          App.markNextIncompleteSet(App.timer.exId, App.timer.exDay);
        }
        if (document.getElementById('autoRestToggle')?.checked) {
          const r = App.getRestDuration();
          App.timer.phase = 'REST';
          App.timer.total = r;
          App.timer.rem = r;
          App.timer.label = `${r}s Auto-Rest`;
        } else {
          clearInterval(App.timer.iv);
          App.timer.running = false;
          App.timer.rem = App.timer.workTotal;
          App.timer.total = App.timer.workTotal;
          App.timer.label = App.timer.workLabel;
          App.timer.halfwayDone = false;
        }
      } else {
        // Restore original work preset after auto-rest completes
        clearInterval(App.timer.iv);
        App.timer.running = false;
        App.timer.phase = 'WORK';
        App.timer.total = App.timer.workTotal;
        App.timer.rem = App.timer.workTotal;
        App.timer.label = App.timer.workLabel;
        App.timer.halfwayDone = false;
      }
    }
    App.updateTimerUI();
  }, 250);
};

App.resetTimer = function () {
  clearInterval(App.timer.iv);
  App.timer.running = false;
  App.timer.phase = 'WORK';
  App.timer.total = App.timer.workTotal || App.timer.total;
  App.timer.rem = App.timer.total;
  App.timer.label = App.timer.workLabel || App.timer.label;
  App.timer.halfwayDone = false;
  App._timerAccSec = 0;
  App.updateTimerUI();
};

App.updatePresetsForLevel = function () {
  const idx = App.state.level - 1;
  const grid = document.getElementById('quickTimerPresetsGrid');
  if (!grid) return;

  const strS = [35, 45, 55][idx];
  const boxS = [120, 150, 180][idx];
  const plkS = [25, 35, 45][idx];
  const trdS = [600, 840, 1080][idx];
  const cycS = [240, 300, 360][idx];

  const presets = [
    { label: `${strS}s Strength Set`, sec: strS },
    { label: `${App.formatShortDur(boxS)} Boxing Round`, sec: boxS },
    { label: `${plkS}s Plank Hold`, sec: plkS },
    { label: `${Math.round(trdS / 60)}m Treadmill`, sec: trdS },
    { label: `${Math.round(cycS / 60)}m Mini-Cycle`, sec: cycS },
    { label: '🌬️ 2m 4-6 Breath', sec: 120, breath: true }
  ];

  if (App.isPrivateVisible()) {
    const tapS = [20, 30, 40][idx];
    const gldS = [25, 35, 45][idx];
    presets.unshift(
      { label: `${tapS}s Reflex Taps`, sec: tapS },
      { label: `${gldS}s Tempo Glides`, sec: gldS }
    );
  }

  grid.innerHTML = presets.map(p => {
    const cls = p.breath
      ? 'bg-sky-500/10 hover:border-sky-500/50 border-sky-500/30 text-sky-700 dark:text-sky-300 font-semibold'
      : 'bg-stone-50 dark:bg-stone-950 hover:border-sage-500/50 border-stone-200 dark:border-stone-800 text-stone-700 dark:text-stone-200 font-medium';
    const safeLbl = p.label.replace(/'/g, "\\'");
    return `<button onclick="App.setTimerPreset(${p.sec}, '${safeLbl}', null, 0, ${!!p.breath})" class="px-2.5 py-1.5 rounded-lg text-[11px] border transition truncate ${cls}">${p.label}</button>`;
  }).join('');

  const restEl = document.getElementById('autoRestLabel');
  if (restEl) restEl.textContent = `+${App.getRestDuration()}s Rest`;
};
