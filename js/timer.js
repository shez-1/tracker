// Drift-free Interval, Boxing Round & Sub-Phase Timer (unified phase colors + Voice Coach cues)
window.App = window.App || {};

App.RING_CIRC = 276.46;
App.timer = {
  total: 35, rem: 35, workTotal: 35, workLabel: '35s Strength Set',
  running: false, phase: 'WORK', label: '35s Strength Set',
  exId: null, exDay: null, cadenceSec: 0, breathCue: false,
  halfwayDone: false, tenSecDone: false, subPhases: [], lastSubIdx: -1,
  isPrivate: false,
  boxing: null, // { round, totalRounds, workSec, restSec }
  iv: null
};
App._timerLastTickMs = 0;
App._timerAccSec = 0;

App.getCurrentSubPhase = function (subPhases, elapsed) {
  if (!Array.isArray(subPhases) || !subPhases.length) return null;
  for (let i = 0; i < subPhases.length; i++) {
    if (elapsed >= subPhases[i].start && elapsed < subPhases[i].end) {
      return { idx: i, phase: subPhases[i], remInSub: Math.max(0, subPhases[i].end - elapsed) };
    }
  }
  const last = subPhases[subPhases.length - 1];
  return { idx: subPhases.length - 1, phase: last, remInSub: 0 };
};

App.updateTimerUI = function () {
  const disp = document.getElementById('timerDisplay');
  if (!disp) return;
  disp.textContent = App.formatTime(App.timer.rem);
  document.getElementById('timerActiveLabel').textContent = App.timer.label;

  const badge = document.getElementById('timerPhaseBadge');
  const ring = document.getElementById('timerProgressCircle');
  const isRest = App.timer.phase === 'REST';
  if (badge) {
    badge.textContent = App.timer.boxing
      ? (isRest ? `REST • R${App.timer.boxing.round}/${App.timer.boxing.totalRounds}` : `ROUND ${App.timer.boxing.round}/${App.timer.boxing.totalRounds}`)
      : App.timer.phase;
    badge.className = `text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full ${
      isRest ? 'bg-sky-500/15 text-sky-700 dark:text-sky-300' : 'bg-sage-500/15 text-sage-600 dark:text-sage-400'
    }`;
  }
  if (ring) {
    ring.classList.toggle('text-sky-500', isRest);
    ring.classList.toggle('text-sage-500', !isRest);
    ring.style.strokeDashoffset = App.RING_CIRC * (1 - (App.timer.rem / Math.max(1, App.timer.total)));
  }

  document.getElementById('timerToggleBtn').textContent = App.timer.running ? 'Pause' : 'Start';

  const showBreath = App.timer.breathCue || (isRest && App.state.restBreathEnabled);
  const elapsedMs = Math.max(0, (App.timer.total - App.timer.rem) * 1000);
  App.updateBreathElement(document.getElementById('mainTimerBreathCue'), elapsedMs, showBreath);

  // Live sub-phase callout banner
  const subEl = document.getElementById('mainTimerSubPhase');
  if (subEl) {
    if (!isRest && App.timer.subPhases && App.timer.subPhases.length) {
      const elapsed = Math.max(0, App.timer.total - App.timer.rem);
      const cur = App.getCurrentSubPhase(App.timer.subPhases, elapsed);
      if (cur) {
        subEl.textContent = `${cur.phase.label} • ${App.formatTime(cur.remInSub)}`;
        subEl.className = `mt-2 px-3 py-1 rounded-xl border text-xs font-semibold ${
          cur.phase.tone === 'rest'
            ? 'bg-sky-500/15 border-sky-500/35 text-sky-700 dark:text-sky-300'
            : cur.phase.tone === 'alt'
              ? 'bg-amber-500/15 border-amber-500/35 text-amber-800 dark:text-amber-300'
              : 'bg-sage-500/15 border-sage-500/35 text-sage-700 dark:text-sage-300'
        }`;
      }
    } else {
      subEl.className = 'hidden';
    }
  }

  const restAdj = document.getElementById('mainTimerRestAdjust');
  if (restAdj) restAdj.classList.toggle('hidden', !isRest);
};

App.adjustMainRest = function (deltaSec) {
  if (App.timer.phase !== 'REST') return;
  App.timer.rem = Math.max(1, App.timer.rem + deltaSec);
  App.timer.total = Math.max(App.timer.total, App.timer.rem);
  App.updateTimerUI();
};

App.setTimerPreset = function (sec, label, exId = null, cadenceSec = 0, breathCue = false, exDay = null, subPhases = [], isPrivate = false) {
  clearInterval(App.timer.iv);
  App.timer = {
    total: sec, rem: sec, workTotal: sec, workLabel: label,
    running: false, phase: 'WORK', label,
    exId, exDay: exId ? (exDay || App.state.activeDay) : null,
    cadenceSec, breathCue, halfwayDone: false, tenSecDone: false,
    subPhases: Array.isArray(subPhases) ? subPhases : [], lastSubIdx: -1,
    isPrivate: !!(isPrivate || (exId && App.isExercisePrivate && App.isExercisePrivate(exId, exDay))),
    boxing: null, iv: null
  };
  App._timerAccSec = 0;
  App.updateTimerUI();
};

App.startBoxingRounds = function (rounds, workSec, restSec) {
  clearInterval(App.timer.iv);
  const lbl = `Boxing Round 1/${rounds} (${App.formatShortDur(workSec)})`;
  App.timer = {
    total: workSec, rem: workSec, workTotal: workSec, workLabel: lbl,
    running: false, phase: 'WORK', label: lbl,
    exId: null, exDay: null, cadenceSec: 0, breathCue: false,
    halfwayDone: false, tenSecDone: false, subPhases: [], lastSubIdx: -1,
    isPrivate: false,
    boxing: { round: 1, totalRounds: rounds, workSec, restSec }, iv: null
  };
  App._timerAccSec = 0;
  App.updateTimerUI();
  App.toggleTimer();
};

App.launchCardTimer = function (exId, sec, label, cadenceSec = 0, breathCue = false, exDay = null, subPhases = [], isPrivate = false) {
  App.setTimerPreset(sec, label, exId, cadenceSec, breathCue, exDay || App.state.activeDay, subPhases, isPrivate);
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
    App.stopSpeaking();
    App.updateTimerUI();
    return;
  }
  if (App.timer.rem <= 0) App.resetTimer();
  App.getAudioCtx();
  App.timer.running = true;
  App._timerLastTickMs = performance.now();
  App._timerAccSec = 0;

  if (App.timer.rem === App.timer.total && App.timer.phase === 'WORK') {
    if (App.timer.boxing) {
      App.playBell();
      App.speak(`Round ${App.timer.boxing.round}, go!`);
    } else if (App.timer.subPhases.length) {
      App.timer.lastSubIdx = 0;
      App.speak(App.timer.subPhases[0].label);
    } else {
      App.speak(`Starting ${App.timer.label}`);
    }
  }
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
      let subSpoke = false;
      // Sub-phase transition chimes & voice callouts
      if (App.timer.subPhases.length && App.timer.rem > 0) {
        const curSub = App.getCurrentSubPhase(App.timer.subPhases, elapsed);
        if (curSub && curSub.idx !== App.timer.lastSubIdx) {
          App.timer.lastSubIdx = curSub.idx;
          App.playPing();
          App.speak(curSub.phase.label);
          subSpoke = true;
        }
      } else {
        if (App.timer.breathCue) {
          const mod10 = elapsed % 10;
          if (mod10 === 0 || mod10 === 4) App.playTone(mod10 === 0 ? 528 : 396, 0.08, 'sine', 0.45);
        }
        if (!App.timer.halfwayDone && document.getElementById('halfwayChimeToggle')?.checked && App.timer.total >= 12 && App.timer.rem <= Math.floor(App.timer.total / 2) && App.timer.rem > 0) {
          App.timer.halfwayDone = true;
          App.playPing();
          App.speak('Halfway');
        } else if (App.timer.cadenceSec > 0 && elapsed > 0 && App.timer.rem > 0 &&
          Math.floor(elapsed / App.timer.cadenceSec) > Math.floor((elapsed - wholeSec) / App.timer.cadenceSec)) {
          App.playPing();
        }
      }

      // 10-second warning (boxing clapper or voice callout)
      if (!App.timer.tenSecDone && App.timer.total >= 25 && App.timer.rem <= 10 && App.timer.rem > 0) {
        App.timer.tenSecDone = true;
        if (App.timer.boxing) App.playClapper();
        App.speak('10 seconds', !subSpoke);
      }
      if (App.timer.rem > 0 && App.timer.rem <= 3 && App.timer.total >= 15) {
        App.playTone(540, 0.05, 'sine', 0.4);
      }
    } else if (App.timer.phase === 'REST' && App.state.restBreathEnabled) {
      const mod10 = elapsed % 10;
      if (mod10 === 0 || mod10 === 4) App.playTone(mod10 === 0 ? 528 : 396, 0.07, 'sine', 0.35);
    }

    if (App.timer.rem <= 0) {
      // Multi-round Boxing mode flow
      if (App.timer.boxing) {
        const bx = App.timer.boxing;
        if (App.timer.phase === 'WORK') {
          App.playBell();
          if (bx.round >= bx.totalRounds) {
            clearInterval(App.timer.iv);
            App.timer.running = false;
            bx.round = 1;
            App.timer.phase = 'WORK';
            App.timer.total = bx.workSec;
            App.timer.rem = bx.workSec;
            App.timer.halfwayDone = false;
            App.timer.tenSecDone = false;
            App.timer.label = `Boxing Complete (${bx.totalRounds} Rounds!)`;
            App.speak('All boxing rounds complete! Great work!');
            App.recordActivityToday(2);
            App.saveState();
          } else {
            App.timer.phase = 'REST';
            App.timer.total = bx.restSec;
            App.timer.rem = bx.restSec;
            App.timer.label = `Round ${bx.round} Rest (${bx.restSec}s)`;
            App.speak(`Bell! Rest ${bx.restSec} seconds`);
          }
        } else {
          bx.round++;
          App.playBell();
          App.timer.phase = 'WORK';
          App.timer.total = bx.workSec;
          App.timer.rem = bx.workSec;
          App.timer.halfwayDone = false;
          App.timer.tenSecDone = false;
          App.timer.label = `Boxing Round ${bx.round}/${bx.totalRounds} (${App.formatShortDur(bx.workSec)})`;
          App.speak(`Round ${bx.round}, go!`);
        }
        App.updateTimerUI();
        return;
      }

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
          App.speak(`Rest ${r} seconds`);
        } else {
          clearInterval(App.timer.iv);
          App.timer.running = false;
          App.timer.total = App.timer.workTotal;
          App.timer.rem = App.timer.workTotal;
          App.timer.label = App.timer.workLabel;
          App.timer.halfwayDone = false;
          App.timer.tenSecDone = false;
          App.timer.lastSubIdx = -1;
          App.speak('Set complete');
        }
      } else {
        clearInterval(App.timer.iv);
        App.timer.running = false;
        App.timer.phase = 'WORK';
        App.timer.total = App.timer.workTotal;
        App.timer.rem = App.timer.workTotal;
        App.timer.label = App.timer.workLabel;
        App.timer.halfwayDone = false;
        App.timer.tenSecDone = false;
        App.timer.lastSubIdx = -1;
        App.speak('Rest complete, ready for next set');
      }
    }
    App.updateTimerUI();
  }, 250);
};

App.resetTimer = function () {
  clearInterval(App.timer.iv);
  App.stopSpeaking();
  App.timer.running = false;
  App.timer.phase = 'WORK';
  if (App.timer.boxing) {
    App.timer.boxing.round = 1;
    App.timer.total = App.timer.boxing.workSec;
    App.timer.rem = App.timer.boxing.workSec;
    App.timer.label = `Boxing Round 1/${App.timer.boxing.totalRounds} (${App.formatShortDur(App.timer.boxing.workSec)})`;
  } else {
    App.timer.total = App.timer.workTotal || App.timer.total;
    App.timer.rem = App.timer.total;
    App.timer.label = App.timer.workLabel || App.timer.label;
  }
  App.timer.halfwayDone = false;
  App.timer.tenSecDone = false;
  App.timer.lastSubIdx = -1;
  App._timerAccSec = 0;
  App.updateTimerUI();
};

App.updatePresetsForLevel = function () {
  const idx = App.state.level - 1;
  const grid = document.getElementById('quickTimerPresetsGrid');
  if (grid) {
    const strS = [35, 45, 55][idx];
    const plkS = [25, 35, 45][idx];
    const trdS = [600, 840, 1080][idx];
    const cycS = [240, 300, 360][idx];

    const presets = [
      { label: `${strS}s Strength`, sec: strS },
      { label: `${plkS}s Plank`, sec: plkS },
      { label: `${Math.round(trdS / 60)}m Treadmill`, sec: trdS },
      { label: `${Math.round(cycS / 60)}m Mini-Cycle`, sec: cycS },
      { label: '🌬️ 2m Breath', sec: 120, breath: true }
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
  }

  // Render Boxing Round Presets row
  const boxGrid = document.getElementById('boxingRoundPresetsGrid');
  if (boxGrid && App.BOXING_PRESETS) {
    boxGrid.innerHTML = App.BOXING_PRESETS.map(b =>
      `<button onclick="App.startBoxingRounds(${b.rounds}, ${b.workSec}, ${b.restSec})" class="px-2 py-1.5 rounded-lg text-[11px] font-semibold bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-700 dark:text-rose-300 transition truncate">${b.label}</button>`
    ).join('');
  }

  const restEl = document.getElementById('autoRestLabel');
  if (restEl) restEl.textContent = `+${App.getRestDuration()}s Rest`;
};
