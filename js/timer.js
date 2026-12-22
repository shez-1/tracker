// Drift-free Interval, Boxing Round & Sub-Phase Timer (unified phase colors + Voice Coach cues)
window.App = window.App || {};

App.RING_CIRC = 276.46;
App.timer = {
  total: 35, rem: 35, workTotal: 35, workLabel: '35s Strength Set',
  running: false, phase: 'WORK', label: '35s Strength Set',
  exId: null, exDay: null, cadenceSec: 0, breathCue: false,
  halfwayDone: false, twoMinDone: false, oneMinDone: false, thirtySecDone: false, tenSecDone: false,
  subPhases: [], lastSubIdx: -1,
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

  // Live countdown indicator on Sticky Mobile Bottom Bar whenever Quick Timer is active
  const mobBtn = document.getElementById('mobileTimerBarBtn');
  const mobLbl = document.getElementById('mobileTimerBarLabel');
  if (mobBtn && mobLbl) {
    if (App.timer.running) {
      mobLbl.textContent = App.formatTime(App.timer.rem);
      mobBtn.className = isRest
        ? 'flex-1 py-2 rounded-xl bg-sky-600 text-white text-xs font-bold flex items-center justify-center gap-1 shadow-sm tabular-nums'
        : 'flex-1 py-2 rounded-xl bg-sage-600 text-white text-xs font-bold flex items-center justify-center gap-1 shadow-sm tabular-nums';
    } else {
      mobLbl.textContent = 'Timer';
      mobBtn.className = 'flex-1 py-2 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-200 text-xs font-semibold flex items-center justify-center gap-1';
    }
  }
};

App.adjustMainRest = function (deltaSec) {
  if (App.timer.phase !== 'REST') return;
  App.timer.rem = Math.max(1, App.timer.rem + deltaSec);
  App.timer.total = Math.max(App.timer.total, App.timer.rem);
  App.updateTimerUI();
};

App.setTimerPreset = function (sec, label, exId = null, cadenceSec = 0, breathCue = false, exDay = null, subPhases = [], isPrivate = false) {
  clearInterval(App.timer.iv);
  if (App.cancelNativeTimerAlerts) App.cancelNativeTimerAlerts();
  App.timer = {
    total: sec, rem: sec, workTotal: sec, workLabel: label,
    running: false, phase: 'WORK', label,
    exId, exDay: exId ? (exDay || App.state.activeDay) : null,
    cadenceSec, breathCue,
    halfwayDone: false, twoMinDone: false, oneMinDone: false, thirtySecDone: false, tenSecDone: false,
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
    halfwayDone: false, twoMinDone: false, oneMinDone: false, thirtySecDone: false, tenSecDone: false,
    subPhases: [], lastSubIdx: -1,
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
  if (window.innerWidth < 1024 && App.scrollToTimer) App.scrollToTimer();
};

// Accepts either seconds ("45", "90s") or minutes ("5m", "10 min")
App.applyCustomTimer = function () {
  const raw = String(document.getElementById('customSecondsInput')?.value || '').trim().toLowerCase();
  if (!raw) return;
  let sec = 0;
  const minMatch = raw.match(/^(\d+(?:\.\d+)?)\s*m(?:in|ins|inutes?)?$/);
  if (minMatch) {
    sec = Math.round(parseFloat(minMatch[1]) * 60);
  } else {
    sec = parseInt(raw, 10);
  }
  if (Number.isFinite(sec) && sec >= 5 && sec <= 7200) {
    App.setTimerPreset(sec, `${App.formatShortDur(sec)} Custom Timer`);
  }
};

App.toggleTimer = function () {
  if (App.timer.running) {
    clearInterval(App.timer.iv);
    App.timer.running = false;
    App.stopSpeaking();
    if (App.cancelNativeTimerAlerts) App.cancelNativeTimerAlerts();
    if (App.releaseAppWakeLock) App.releaseAppWakeLock();
    App.updateTimerUI();
    return;
  }
  if (App.timer.rem <= 0) App.resetTimer();
  App.unlockMobileAudio();
  if (App.requestAppWakeLock) App.requestAppWakeLock();
  if (App.timer.phase === 'WORK' && App.scheduleNativeTimerAlerts) {
    App.scheduleNativeTimerAlerts(App.timer.label, App.timer.rem, !!document.getElementById('halfwayChimeToggle')?.checked);
  }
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
    if (elapsed % 15 === 0) App.keepMobileAudioAlive();

    if (App.timer.phase === 'WORK') {
      let spokeThisTick = false;
      // Sub-phase transition chimes & voice callouts
      if (App.timer.subPhases.length && App.timer.rem > 0) {
        const curSub = App.getCurrentSubPhase(App.timer.subPhases, elapsed);
        if (curSub && curSub.idx !== App.timer.lastSubIdx) {
          App.timer.lastSubIdx = curSub.idx;
          App.playPing();
          App.speak(curSub.phase.label);
          spokeThisTick = true;
        }
      } else {
        if (App.timer.breathCue) {
          const mod10 = elapsed % 10;
          if (mod10 === 0 || mod10 === 4) App.playTone(mod10 === 0 ? 528 : 396, 0.08, 'sine', 0.45);
        }
        if (!App.timer.halfwayDone && document.getElementById('halfwayChimeToggle')?.checked && App.timer.total >= 12 && App.timer.rem <= Math.floor(App.timer.total / 2) && App.timer.rem > 0) {
          App.timer.halfwayDone = true;
          App.playPing();
          const minsLeft = Math.round(App.timer.rem / 60);
          const msg = App.timer.total >= 240 && minsLeft >= 2 ? `Halfway — ${minsLeft} min left` : 'Halfway!';
          App.speak(msg);
          App.sendBgNotification('Halfway There!', `${App.timer.label} • ${msg}`);
          spokeThisTick = true;
        } else if (App.timer.cadenceSec > 0 && elapsed > 0 && App.timer.rem > 0 &&
          Math.floor(elapsed / App.timer.cadenceSec) > Math.floor((elapsed - wholeSec) / App.timer.cadenceSec)) {
          App.playPing();
        }
      }

      // Spoken countdown milestones for longer workouts (2m, 1m, 30s, 10s)
      if (!App.timer.twoMinDone && App.timer.total >= 480 && App.timer.rem <= 120 && App.timer.rem > 60) {
        App.timer.twoMinDone = true;
        App.playPing();
        App.speak('2 minutes left', !spokeThisTick);
        spokeThisTick = true;
      }
      if (!App.timer.oneMinDone && App.timer.total >= 120 && App.timer.rem <= 60 && App.timer.rem > 10) {
        App.timer.oneMinDone = true;
        App.playPing();
        App.vibrate(120);
        App.speak('1 minute left', !spokeThisTick);
        App.sendBgNotification('1 Minute Left!', `${App.timer.label} — final minute!`);
        spokeThisTick = true;
      }
      if (!App.timer.thirtySecDone && !spokeThisTick && !App.timer.subPhases.length && App.timer.total >= 180 && App.timer.rem <= 30 && App.timer.rem > 10) {
        App.timer.thirtySecDone = true;
        App.playPing();
        App.speak('30 seconds left', !spokeThisTick);
        spokeThisTick = true;
      }

      // 10-second warning (boxing clapper or voice callout)
      if (!App.timer.tenSecDone && App.timer.total >= 25 && App.timer.rem <= 10 && App.timer.rem > 0) {
        App.timer.tenSecDone = true;
        if (App.timer.boxing) App.playClapper();
        else App.playPing();
        App.speak('10 seconds left', !spokeThisTick);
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
            App.timer.twoMinDone = false;
            App.timer.oneMinDone = false;
            App.timer.thirtySecDone = false;
            App.timer.tenSecDone = false;
            App.timer.label = `Boxing Complete (${bx.totalRounds} Rounds!)`;
            App.vibrate([220, 100, 220, 100, 380]);
            App.speak('All boxing rounds complete! Great work!');
            App.sendBgNotification('Boxing Rounds Complete! 🥊', `Finished all ${bx.totalRounds} rounds — great work!`, true);
            if (App.releaseAppWakeLock) App.releaseAppWakeLock();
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
          App.timer.twoMinDone = false;
          App.timer.oneMinDone = false;
          App.timer.thirtySecDone = false;
          App.timer.tenSecDone = false;
          App.timer.label = `Boxing Round ${bx.round}/${bx.totalRounds} (${App.formatShortDur(bx.workSec)})`;
          App.speak(`Round ${bx.round}, go!`);
          if (App.scheduleNativeTimerAlerts) App.scheduleNativeTimerAlerts(App.timer.label, bx.workSec, false);
        }
        App.updateTimerUI();
        return;
      }

      if (App.timer.phase === 'WORK') {
        if (App.timer.exId && App.markNextIncompleteSet) {
          App.markNextIncompleteSet(App.timer.exId, App.timer.exDay);
        }
        // Long cardio blocks (>= 3m) finish directly without auto-rest; short sets honor Auto-Rest
        const shouldAutoRest = document.getElementById('autoRestToggle')?.checked && App.timer.workTotal < 180;
        if (shouldAutoRest) {
          App.playChime();
          App.vibrate(180);
          const r = App.getRestDuration();
          App.timer.phase = 'REST';
          App.timer.total = r;
          App.timer.rem = r;
          App.timer.label = `${r}s Auto-Rest`;
          App.speak(`Time's up! Rest ${r} seconds`);
        } else {
          clearInterval(App.timer.iv);
          App.timer.running = false;
          App.timer.total = App.timer.workTotal;
          App.timer.rem = App.timer.workTotal;
          App.timer.label = App.timer.workLabel;
          App.timer.halfwayDone = false;
          App.timer.twoMinDone = false;
          App.timer.oneMinDone = false;
          App.timer.thirtySecDone = false;
          App.timer.tenSecDone = false;
          App.timer.lastSubIdx = -1;
          App.playFinishFanfare();
          App.speak("Time's up! Great work!");
          App.sendBgNotification("Time's Up! 🎉", `${App.timer.workLabel} complete — great work!`, true);
          if (App.cancelNativeTimerAlerts) App.cancelNativeTimerAlerts();
          if (App.releaseAppWakeLock) App.releaseAppWakeLock();
        }
      } else {
        clearInterval(App.timer.iv);
        App.timer.running = false;
        App.timer.phase = 'WORK';
        App.timer.total = App.timer.workTotal;
        App.timer.rem = App.timer.workTotal;
        App.timer.label = App.timer.workLabel;
        App.timer.halfwayDone = false;
        App.timer.twoMinDone = false;
        App.timer.oneMinDone = false;
        App.timer.thirtySecDone = false;
        App.timer.tenSecDone = false;
        App.timer.lastSubIdx = -1;
        App.playChime();
        App.vibrate(150);
        App.speak('Rest complete, ready for next set');
        if (App.releaseAppWakeLock) App.releaseAppWakeLock();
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
  App.timer.twoMinDone = false;
  App.timer.oneMinDone = false;
  App.timer.thirtySecDone = false;
  App.timer.tenSecDone = false;
  App.timer.lastSubIdx = -1;
  App._timerAccSec = 0;
  if (App.cancelNativeTimerAlerts) App.cancelNativeTimerAlerts();
  if (App.releaseAppWakeLock) App.releaseAppWakeLock();
  App.updateTimerUI();
};

App.updatePresetsForLevel = function () {
  const grid = document.getElementById('quickTimerPresetsGrid');
  if (grid) {
    // Simplified universal quick timer durations (since every exercise card now has its own 1-tap Play button)
    const presets = [
      { label: '45s', title: '45s Quick Timer', sec: 45 },
      { label: '2m', title: '2m Quick Timer', sec: 120 },
      { label: '5m', title: '5m Quick Timer', sec: 300 },
      { label: '10m', title: '10m Quick Timer', sec: 600 },
      { label: '🌬️ 2m', title: '2m Calm Breathing', sec: 120, breath: true }
    ];

    grid.innerHTML = presets.map(p => {
      const cls = p.breath
        ? 'bg-sky-500/10 hover:border-sky-500/50 border-sky-500/30 text-sky-700 dark:text-sky-300 font-semibold'
        : 'bg-stone-50 dark:bg-stone-950 hover:border-sage-500/50 border-stone-200 dark:border-stone-800 text-stone-700 dark:text-stone-200 font-semibold';
      const safeLbl = p.title.replace(/'/g, "\\'");
      return `<button onclick="App.setTimerPreset(${p.sec}, '${safeLbl}', null, 0, ${!!p.breath})" class="px-2 py-1.5 rounded-lg text-[11px] border transition text-center ${cls}">${p.label}</button>`;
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
