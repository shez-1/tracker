// Guided Full-Day Workout Player: Warmup prepend, Voice Coach, Live Sub-Phases, Overall Progress Bar, Unified Colors & RPE Checkout
window.App = window.App || {};

App.guided = {
  day: 'Mon', singleExName: '', queue: [], idx: 0, phase: 'READY', rem: 3, elapsed: 0,
  paused: false, halfwayDone: false, twoMinDone: false, oneMinDone: false, thirtySecDone: false, tenSecDone: false,
  lastSubIdx: -1, iv: null, beatIv: null, bpm: 120, beatLeft: true,
  completed: false, tapCount: 0, tapSplits: []
};
App.guidedGlide = { activePointerId: null, lastX: null, dir: 0, peakX: null, reversals: [], count: 0 };
App._guidedLastTickMs = 0;
App._guidedAccSec = 0;
App._wakeLockSentinel = null;

App.requestAppWakeLock = async function () {
  try {
    if ('wakeLock' in navigator && !App._wakeLockSentinel) {
      App._wakeLockSentinel = await navigator.wakeLock.request('screen');
      App._wakeLockSentinel.addEventListener('release', () => { App._wakeLockSentinel = null; });
    }
  } catch (e) {}
};

App.releaseAppWakeLock = function (force = false) {
  try {
    const guidedActive = !document.getElementById('guidedModal')?.classList.contains('hidden') && !App.guided.completed;
    const timerActive = !!(App.timer && App.timer.running);
    if (!force && (guidedActive || timerActive)) return;
    if (App._wakeLockSentinel) { App._wakeLockSentinel.release(); App._wakeLockSentinel = null; }
  } catch (e) {}
};

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    const guidedOpen = !document.getElementById('guidedModal')?.classList.contains('hidden');
    if ((guidedOpen && !App.guided.completed) || (App.timer && App.timer.running)) {
      App.requestAppWakeLock();
      App.keepMobileAudioAlive();
    }
  }
});

App.stopGuidedIntervals = function () {
  if (App.guided.iv) { clearInterval(App.guided.iv); App.guided.iv = null; }
  if (App.guided.beatIv) { clearInterval(App.guided.beatIv); App.guided.beatIv = null; }
  if (App.cancelNativeTimerAlerts) App.cancelNativeTimerAlerts();
};

// Open full-screen Guided Player for either the entire day (onlyExId = null) or just ONE exercise card
App.openGuidedWorkout = function (onlyExId = null) {
  App.stopGuidedIntervals();
  if (App.timer && App.timer.running) App.toggleTimer();
  App.unlockMobileAudio();
  App.requestAppWakeLock();
  const day = App.state.activeDay;
  const allExercises = App.getDayExercises(day);
  const exercises = onlyExId ? allExercises.filter(e => e.id === onlyExId) : allExercises;
  const singleExName = onlyExId && exercises[0] ? App.resolveVariant(exercises[0], day).name : '';
  const queue = [];

  exercises.forEach(ex => {
    const v = App.resolveVariant(ex, day);
    const totalSets = App.getTargetSets(ex, day);
    const sec = App.getTargetSec(ex, day);
    const reps = App.getTargetReps(ex, day);
    const isRepMode = App.isRepModeFor(ex, day);
    const arr = App.getSetArray(day, ex.id, totalSets);
    const subPhases = isRepMode ? [] : App.resolveSubPhases(v, sec);
    // When launching a single exercise that's already ticked, allow running all its sets fresh
    const includeAllSets = !!onlyExId && arr.every(Boolean);

    for (let s = 0; s < totalSets; s++) {
      if (includeAllSets || !arr[s]) {
        queue.push({
          day, exId: ex.id, isWarmup: false,
          isPrivate: App.isExercisePrivate(ex.id, day) || v.tool === 'tapLab',
          name: v.name, cue: App.formatCue(v.cue), gearTag: v.gearTag || '',
          setNum: s + 1, totalSets, sec, reps, isRepMode,
          tool: v.tool || 'timer', cardioType: v.cardioType || 'treadmill',
          cadenceSec: v.cadenceSec || 0, breathCue: !!v.breathCue,
          handLead: App.getHandLeadLabel(ex, s), pacerBpm: v.pacerBpm || 120,
          pacerRamp: !!v.pacerRamp, subPhases
        });
      }
    }
  });

  if (!queue.length) {
    App.guided = {
      day, singleExName, queue: [], idx: 0, phase: 'DONE', rem: 0, elapsed: 0, paused: false,
      halfwayDone: false, twoMinDone: false, oneMinDone: false, thirtySecDone: false, tenSecDone: false,
      lastSubIdx: -1, iv: null, beatIv: null, bpm: 120, beatLeft: true, completed: true, tapCount: 0, tapSplits: []
    };
    App.openModal('guidedModal');
    App.renderGuidedCompleteUI();
    return;
  }

  App.guided = {
    day, singleExName, queue, idx: 0, phase: 'READY', rem: 3, elapsed: 0, paused: false,
    halfwayDone: false, twoMinDone: false, oneMinDone: false, thirtySecDone: false, tenSecDone: false,
    lastSubIdx: -1, iv: null, beatIv: null, bpm: queue[0].pacerBpm, beatLeft: true, completed: false, tapCount: 0, tapSplits: []
  };
  ['guidedPauseBtn', 'guidedSkipBtn', 'guidedPrevBtn'].forEach(id => document.getElementById(id)?.classList.remove('hidden'));
  App.openModal('guidedModal');
  App.prepGuidedStep(true);
};

// Launch a standalone 3–4 min Quick Boost in the full-screen Player (counts toward activity heatmap without changing Home mode)
App.startQuickBoost = function (finId) {
  const ex = App.FINISHER_EXERCISES && App.FINISHER_EXERCISES[finId];
  if (!ex) return;
  if (finId === 'dexterity' && !App.isPrivateVisible()) return;
  App.closeModal('quickBoostModal');
  App.stopGuidedIntervals();
  if (App.timer && App.timer.running) App.toggleTimer();
  App.unlockMobileAudio();
  App.requestAppWakeLock();

  const day = App.state.activeDay;
  const v = App.resolveVariant(ex, day);
  const totalSets = App.getTargetSets(ex, day);
  const sec = App.getTargetSec(ex, day);
  const reps = App.getTargetReps(ex, day);
  const isRepMode = App.isRepModeFor(ex, day);
  const subPhases = isRepMode ? [] : App.resolveSubPhases(v, sec);
  const queue = [];

  for (let s = 0; s < totalSets; s++) {
    queue.push({
      day, exId: null, isWarmup: false, isBoost: true,
      isPrivate: finId === 'dexterity' || v.tool === 'tapLab',
      name: v.name, cue: App.formatCue(v.cue), gearTag: v.gearTag || '',
      setNum: s + 1, totalSets, sec, reps, isRepMode,
      tool: v.tool || 'timer', cardioType: v.cardioType || 'treadmill',
      cadenceSec: v.cadenceSec || 0, breathCue: !!v.breathCue,
      handLead: App.getHandLeadLabel(ex, s), pacerBpm: v.pacerBpm || 120,
      pacerRamp: !!v.pacerRamp, subPhases
    });
  }

  App.guided = {
    day, singleExName: v.name, isBoost: true, queue, idx: 0, phase: 'READY', rem: 3, elapsed: 0, paused: false,
    halfwayDone: false, twoMinDone: false, oneMinDone: false, thirtySecDone: false, tenSecDone: false,
    lastSubIdx: -1, iv: null, beatIv: null, bpm: queue[0].pacerBpm, beatLeft: true, completed: false, tapCount: 0, tapSplits: []
  };
  ['guidedPauseBtn', 'guidedSkipBtn', 'guidedPrevBtn'].forEach(id => document.getElementById(id)?.classList.remove('hidden'));
  App.openModal('guidedModal');
  App.prepGuidedStep(true);
};

App.renderGuidedCompleteUI = function () {
  App.stopGuidedIntervals();
  App.guided.completed = true;
  if (App.guided.isBoost) {
    App.recordActivityToday(2);
    App.saveState();
  }
  App.releaseAppWakeLock();
  App.playFinishFanfare();
  const doneMsg = App.guided.singleExName ? `${App.guided.singleExName} complete! Great work!` : 'Workout complete! Great work today!';
  App.speak(`Time's up! ${doneMsg}`);
  App.sendBgNotification("Time's Up! 🎉", doneMsg, true);

  const bar = document.getElementById('guidedOverallProgressBar');
  if (bar) bar.style.width = '100%';
  document.getElementById('guidedStepBadge').textContent = 'Completed';
  const pill = document.getElementById('guidedPhasePill');
  if (pill) {
    pill.textContent = 'DONE ✓';
    pill.className = 'px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-sage-500/20 text-sage-600 dark:text-sage-400';
  }
  document.getElementById('guidedHandBadge').classList.add('hidden');
  document.getElementById('guidedGearBadge').classList.add('hidden');

  const comp = App.getDayCompletion(App.guided.day);
  const remMoves = Math.max(0, comp.totalEx - comp.completedEx);
  document.getElementById('guidedSetLabel').textContent = App.guided.singleExName
    ? `${App.guided.day} • Exercise Complete`
    : `${App.guided.day} Session Complete`;
  document.getElementById('guidedExTitle').textContent = App.guided.singleExName
    ? `${App.guided.singleExName} Done! 🎉`
    : 'All Sets Completed! 🎉';
  document.getElementById('guidedExCue').textContent = (App.guided.singleExName && remMoves > 0)
    ? `Awesome work! You have ${remMoves} more move${remMoves === 1 ? '' : 's'} available today if you have time, or rate your effort & wrap up.`
    : 'Awesome consistency — grab some water and rate how today felt below.';
  document.getElementById('guidedTimerDisplay').textContent = 'DONE';
  ['guidedRepDoneWrap', 'guidedRestAdjustWrap', 'guidedSubPhaseBanner', 'guidedBreathEmbed', 'guidedTapEmbed', 'guidedPacerEmbed', 'guidedHoldEmbed', 'guidedCardioEmbed'].forEach(id => {
    document.getElementById(id)?.classList.add('hidden');
  });

  // Show 1-tap RPE checkout + Tomorrow preview
  const rpeWrap = document.getElementById('guidedCompleteRpeWrap');
  if (rpeWrap) rpeWrap.classList.remove('hidden');
  const rpeStatus = document.getElementById('guidedRpeStatus');
  if (rpeStatus) rpeStatus.textContent = '';

  const curIdx = App.DAYS.indexOf(App.guided.day);
  const nextDay = App.DAYS[(curIdx + 1) % 7];
  const nextCfg = App.getDayConfig(nextDay);
  const nextMin = App.estimateDayMinutes(nextDay);
  document.getElementById('guidedNextPreview').textContent =
    `Tomorrow (${nextDay}): ${nextCfg.focus.icon} ${nextCfg.focus.name} (~${nextMin} min)`;

  ['guidedPauseBtn', 'guidedSkipBtn', 'guidedPrevBtn'].forEach(id => document.getElementById(id)?.classList.add('hidden'));
};

App.prepGuidedStep = function (withReadyBuffer = true) {
  App.stopGuidedIntervals();
  const step = App.guided.queue[App.guided.idx];
  if (!step) { App.playChime(); App.renderGuidedCompleteUI(); return; }

  App.guided.paused = false;
  App.guided.halfwayDone = false;
  App.guided.twoMinDone = false;
  App.guided.oneMinDone = false;
  App.guided.thirtySecDone = false;
  App.guided.tenSecDone = false;
  App.guided.lastSubIdx = -1;
  App.guided.bpm = step.pacerBpm;
  App.guided.tapCount = 0;
  App.guided.tapSplits = Array(Math.ceil(step.sec / 4)).fill(0);
  App.guidedGlide = { activePointerId: null, lastX: null, dir: 0, peakX: null, reversals: [], count: 0 };

  document.getElementById('guidedCompleteRpeWrap')?.classList.add('hidden');
  const glideEl = document.getElementById('guidedGlideMetrics');
  if (glideEl) glideEl.textContent = '0 BPM • Width: — • 0 glides';
  const holdBtn = document.getElementById('guidedSaveHoldBtn');
  if (holdBtn) { holdBtn.textContent = '🏆 Save Hold PR'; holdBtn.disabled = false; }
  const cBtn = document.getElementById('guidedCardioSaveBtn');
  if (cBtn) { cBtn.textContent = 'Save Log'; cBtn.disabled = false; }

  ['guidedCardioMetric', 'guidedCardioAvg', 'guidedCardioPeak'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });

  if (withReadyBuffer) {
    App.guided.phase = 'READY';
    App.guided.rem = 3;
    App.speak(`Get ready. ${step.name}`);
  } else {
    App.guided.phase = step.isRepMode ? 'REPS' : 'WORK';
    App.guided.rem = step.isRepMode ? 0 : step.sec;
    App.announceGuidedStepStart(step);
  }
  App.guided.elapsed = 0;
  App.renderGuidedUI();
  App.resumeGuidedTimers();
};

App.announceGuidedStepStart = function (step) {
  if (!step) return;
  const targetText = step.isRepMode ? step.reps : App.formatShortDur(step.sec);
  const lead = step.handLead ? `, ${step.handLead}` : '';
  if (step.subPhases && step.subPhases.length) {
    App.guided.lastSubIdx = 0;
    App.speak(`${step.name}. ${step.subPhases[0].label}`);
  } else {
    App.speak(`${step.name}, ${targetText}${lead}. Go!`);
  }
};

App.beginGuidedWorkNow = function () {
  const step = App.guided.queue[App.guided.idx];
  if (!step) return;
  if (step.cardioType === 'boxing') App.playBell();
  else App.playPing();
  App.guided.paused = false;
  App.guided.phase = step.isRepMode ? 'REPS' : 'WORK';
  App.guided.rem = step.isRepMode ? 0 : step.sec;
  App.guided.elapsed = 0;
  App.guided.halfwayDone = false;
  App.guided.twoMinDone = false;
  App.guided.oneMinDone = false;
  App.guided.thirtySecDone = false;
  App.guided.tenSecDone = false;
  App.guided.lastSubIdx = -1;
  App.announceGuidedStepStart(step);
  App.renderGuidedUI();
  App.resumeGuidedTimers();
};

App.adjustGuidedRest = function (deltaSec) {
  if (App.guided.phase !== 'REST') return;
  App.guided.rem = Math.max(1, App.guided.rem + deltaSec);
  App.renderGuidedUI();
};

App.completeGuidedRepSet = function () {
  const step = App.guided.queue[App.guided.idx];
  if (!step || App.guided.phase !== 'REPS') return;
  App.stopGuidedIntervals();
  App.playChime();
  if (step.exId) App.markNextIncompleteSet(step.exId, step.day);
  if (App.guided.idx >= App.guided.queue.length - 1) {
    App.renderGuidedCompleteUI();
    return;
  }
  const restDur = App.getRestDuration();
  App.guided.paused = false;
  App.guided.phase = 'REST';
  App.guided.rem = restDur;
  App.guided.elapsed = 0;
  App.speak(`Set done. Rest ${restDur} seconds`);
  App.renderGuidedUI();
  App.resumeGuidedTimers();
};

App.resumeGuidedTimers = function () {
  App.stopGuidedIntervals();
  const step = App.guided.queue[App.guided.idx];
  if (!step || App.guided.paused) return;
  if (App.guided.phase === 'WORK' && step.tool === 'pacer') App.startGuidedPacer(step);
  if (App.guided.phase === 'WORK' && App.guided.rem >= 5 && App.scheduleNativeTimerAlerts) {
    App.scheduleNativeTimerAlerts(step.name, App.guided.rem, true);
  }

  App._guidedLastTickMs = performance.now();
  App._guidedAccSec = 0;

  App.guided.iv = setInterval(() => {
    if (App.guided.paused) return;
    const now = performance.now();
    App._guidedAccSec += (now - App._guidedLastTickMs) / 1000;
    App._guidedLastTickMs = now;
    const wholeSec = Math.floor(App._guidedAccSec);
    if (wholeSec < 1) return;
    App._guidedAccSec -= wholeSec;

    App.guided.elapsed += wholeSec;
    if (App.guided.elapsed % 15 === 0) App.keepMobileAudioAlive();

    if (App.guided.phase === 'REPS') {
      App.renderGuidedUI();
      return;
    }

    App.guided.rem = Math.max(0, App.guided.rem - wholeSec);

    if (App.guided.phase === 'READY') {
      if (App.guided.rem > 0) App.playTone(520, 0.06, 'sine', 0.5);
      if (App.guided.rem <= 0) { App.beginGuidedWorkNow(); return; }
      App.renderGuidedUI();
      return;
    }

    if (App.guided.phase === 'WORK') {
      let spokeThisTick = false;
      if (step.subPhases && step.subPhases.length && App.guided.rem > 0) {
        const curSub = App.getCurrentSubPhase(step.subPhases, App.guided.elapsed);
        if (curSub && curSub.idx !== App.guided.lastSubIdx) {
          App.guided.lastSubIdx = curSub.idx;
          App.playPing();
          App.speak(curSub.phase.label);
          spokeThisTick = true;
        }
      } else {
        if (step.breathCue) {
          const mod10 = App.guided.elapsed % 10;
          if (mod10 === 0 || mod10 === 4) App.playTone(mod10 === 0 ? 528 : 396, 0.08, 'sine', 0.45);
        }
        if (!App.guided.halfwayDone && step.sec >= 12 && App.guided.rem <= Math.floor(step.sec / 2) && App.guided.rem > 0) {
          App.guided.halfwayDone = true;
          App.playPing();
          const minsLeft = Math.round(App.guided.rem / 60);
          const msg = step.sec >= 240 && minsLeft >= 2 ? `Halfway — ${minsLeft} min left` : 'Halfway!';
          App.speak(msg);
          App.sendBgNotification('Halfway There!', `${step.name} • ${msg}`);
          spokeThisTick = true;
        } else if (step.cadenceSec > 0 && App.guided.elapsed > 0 && App.guided.rem > 0 &&
          Math.floor(App.guided.elapsed / step.cadenceSec) > Math.floor((App.guided.elapsed - wholeSec) / step.cadenceSec)) {
          App.playPing();
        }
      }

      // Spoken countdown milestones for longer cardio/timed blocks (2m, 1m, 30s, 10s)
      if (!App.guided.twoMinDone && step.sec >= 480 && App.guided.rem <= 120 && App.guided.rem > 60) {
        App.guided.twoMinDone = true;
        App.playPing();
        App.speak('2 minutes left', !spokeThisTick);
        spokeThisTick = true;
      }
      if (!App.guided.oneMinDone && step.sec >= 120 && App.guided.rem <= 60 && App.guided.rem > 10) {
        App.guided.oneMinDone = true;
        App.playPing();
        App.vibrate(120);
        App.speak('1 minute left', !spokeThisTick);
        App.sendBgNotification('1 Minute Left!', `${step.name} — final minute!`);
        spokeThisTick = true;
      }
      if (!App.guided.thirtySecDone && !spokeThisTick && !(step.subPhases && step.subPhases.length) && step.sec >= 180 && App.guided.rem <= 30 && App.guided.rem > 10) {
        App.guided.thirtySecDone = true;
        App.playPing();
        App.speak('30 seconds left', !spokeThisTick);
        spokeThisTick = true;
      }

      if (!App.guided.tenSecDone && step.sec >= 25 && App.guided.rem <= 10 && App.guided.rem > 0) {
        App.guided.tenSecDone = true;
        if (step.cardioType === 'boxing') App.playClapper();
        else App.playPing();
        App.speak('10 seconds left', !spokeThisTick);
      }
      if (App.guided.rem > 0 && App.guided.rem <= 3 && step.sec >= 15) {
        App.playTone(540, 0.05, 'sine', 0.4);
      }
    } else if (App.guided.phase === 'REST') {
      if (App.state.restBreathEnabled) {
        const mod10 = App.guided.elapsed % 10;
        if (mod10 === 0 || mod10 === 4) App.playTone(mod10 === 0 ? 528 : 396, 0.07, 'sine', 0.35);
      }
      if (App.guided.rem === 3) {
        const nextStep = App.guided.queue[App.guided.idx + 1];
        if (nextStep) App.speak(`Up next, ${nextStep.name}`);
      }
    }

    if (App.guided.rem <= 0) {
      if (step.cardioType === 'boxing' && App.guided.phase === 'WORK') App.playBell();
      else App.playChime();

      if (App.guided.phase === 'WORK') {
        if (step.tool === 'tapLab' && App.guided.tapCount > 0) {
          const stats = App.recordTapBenchmark('Both Hands', step.sec, App.guided.tapCount, App.guided.tapSplits);
          if (step.exId) App.recordLastPerformance(step.exId, `${App.guided.tapCount} taps (${stats.tps}/s)`);
        }
        if (step.exId) App.markNextIncompleteSet(step.exId, step.day);
        if (App.guided.beatIv) { clearInterval(App.guided.beatIv); App.guided.beatIv = null; }
        if (App.guided.idx >= App.guided.queue.length - 1) { App.renderGuidedCompleteUI(); return; }

        // Warmup steps flow smoothly right into the next step without long rest
        if (step.isWarmup) {
          App.guided.idx++;
          App.prepGuidedStep(false);
          return;
        }
        const restDur = App.getRestDuration();
        App.guided.phase = 'REST';
        App.guided.rem = restDur;
        App.guided.elapsed = 0;
        App.vibrate(180);
        App.speak(`Time's up! Rest ${restDur} seconds`);
      } else {
        App.guided.idx++;
        App.prepGuidedStep(false);
        return;
      }
    }
    App.renderGuidedUI();
  }, 250);
};

App.startGuidedPacer = function (step) {
  if (App.guided.beatIv) clearInterval(App.guided.beatIv);
  let tickCount = 0;
  const beatsPer10s = () => Math.max(1, Math.round((App.guided.bpm / 60) * 10));
  App.guided.beatIv = setInterval(() => {
    if (App.guided.paused || App.guided.phase !== 'WORK') return;
    App.guided.beatLeft = !App.guided.beatLeft;
    App.playTone(App.guided.beatLeft ? 620 : 480, 0.04, 'triangle', 0.6);
    const dot = document.getElementById('guidedBeatDot');
    if (dot) dot.style.transform = App.guided.beatLeft ? 'scale(1.3)' : 'scale(0.9)';
    tickCount++;
    if (step.pacerRamp && tickCount >= beatsPer10s() && App.guided.bpm < 320) {
      tickCount = 0;
      App.guided.bpm = Math.min(320, App.guided.bpm + 10);
      App.renderGuidedUI();
      App.startGuidedPacer(step);
    }
  }, Math.round(60000 / App.guided.bpm));
};

App.adjustGuidedBpm = function (delta) {
  const step = App.guided.queue[App.guided.idx];
  App.guided.bpm = Math.max(80, Math.min(320, App.guided.bpm + delta));
  App.renderGuidedUI();
  if (!App.guided.paused && App.guided.phase === 'WORK' && step && step.tool === 'pacer') App.startGuidedPacer(step);
};

App.registerGuidedTap = function (code) {
  if (!App.isPrivateVisible()) return;
  const step = App.guided.queue[App.guided.idx];
  if (!step || App.guided.paused || step.tool !== 'tapLab') return;
  if (App.guided.phase === 'READY') App.beginGuidedWorkNow();
  if (App.guided.phase !== 'WORK') return;
  const mapped = code === 'Space' ? 'KeyF' : code;
  if (!['KeyD', 'KeyF', 'KeyJ', 'KeyK'].includes(mapped) || App.isBurstSlam()) return;
  App.guided.tapCount++;
  const splitIdx = Math.min(App.guided.tapSplits.length - 1, Math.floor(App.guided.elapsed / 4));
  if (App.guided.tapSplits[splitIdx] !== undefined) App.guided.tapSplits[splitIdx]++;
  const padEl = document.getElementById(`guidedPad${mapped}`);
  if (padEl) {
    padEl.classList.add('scale-95', 'border-sage-500', 'bg-sage-500/20');
    setTimeout(() => padEl.classList.remove('scale-95', 'border-sage-500', 'bg-sage-500/20'), 90);
  }
  App.renderGuidedUI();
};

App.saveGuidedHoldPr = function () {
  const step = App.guided.queue[App.guided.idx];
  if (!step) return;
  App.state.holdPrs.unshift({ date: new Date().toLocaleDateString(), name: step.name, sec: step.sec });
  App.state.holdPrs = App.state.holdPrs.slice(0, 15);
  if (step.exId) App.recordLastPerformance(step.exId, `${step.sec}s Hold PR`);
  App.recordActivityToday(1);
  App.saveState();
  const btn = document.getElementById('guidedSaveHoldBtn');
  if (btn) { btn.textContent = '✓ Saved PR'; btn.disabled = true; }
  App.playPing();
};

App.saveGuidedCardio = function () {
  const step = App.guided.queue[App.guided.idx];
  if (!step) return;
  const entry = {
    date: new Date().toLocaleDateString(),
    type: step.cardioType || 'treadmill',
    min: Math.max(1, Math.round(step.sec / 60)),
    avgHr: document.getElementById('guidedCardioAvg')?.value || '—',
    peakHr: document.getElementById('guidedCardioPeak')?.value || '—',
    azm: '—'
  };
  let summary = `${entry.min}m`;
  if (entry.type === 'boxing') {
    entry.hits = document.getElementById('guidedCardioMetric')?.value || '—';
    summary = entry.hits !== '—' ? `${entry.hits} hits` : `${entry.min}m Boxing`;
  } else if (entry.type === 'treadmill') {
    entry.speed = document.getElementById('guidedCardioMetric')?.value || App.state.treadmill.inclineWalkSpeed;
    entry.incline = App.state.treadmill.inclineLevel;
    summary = `Spd ${entry.speed} • Inc ${entry.incline}`;
  } else {
    entry.resistance = document.getElementById('guidedCardioMetric')?.value || 'Moderate';
    summary = `${entry.min}m (${entry.resistance})`;
  }
  App.state.cardioLogs.unshift(entry);
  App.state.cardioLogs = App.state.cardioLogs.slice(0, 30);
  if (step.exId) App.recordLastPerformance(step.exId, summary);
  App.recordActivityToday(2);
  App.saveState();
  const btn = document.getElementById('guidedCardioSaveBtn');
  if (btn) { btn.textContent = 'Saved ✓'; btn.disabled = true; }
  App.playPing();
};

App.captureGlidePointer = function (e, target) {
  e.preventDefault();
  try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {}
  if (target === 'guided') {
    App.guidedGlide.activePointerId = e.pointerId;
    App.guidedGlide.lastX = null;
    App.guidedGlide.dir = 0;
    App.handleGuidedGlide(e);
  } else {
    App.glideState.activePointerId = e.pointerId;
    App.glideState.lastX = null;
    App.glideState.dir = 0;
    App.handleGlidePointer(e);
  }
};

App.releaseGlidePointer = function (e, target) {
  try { if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId); } catch (err) {}
  if (target === 'guided' && App.guidedGlide.activePointerId === e.pointerId) {
    App.guidedGlide.activePointerId = null; App.guidedGlide.lastX = null; App.guidedGlide.dir = 0;
  } else if (target === 'perf' && App.glideState.activePointerId === e.pointerId) {
    App.glideState.activePointerId = null; App.glideState.lastX = null; App.glideState.dir = 0;
  }
};

App.handleGuidedGlide = function (e) {
  if (App.guidedGlide.activePointerId !== e.pointerId) return;
  const pad = document.getElementById('guidedGlidePad');
  if (!pad || App.guided.paused || App.guided.phase !== 'WORK') return;
  e.preventDefault();
  const rect = pad.getBoundingClientRect();
  const x = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
  document.getElementById('guidedGlideLine').style.left = `${(x / rect.width) * 100}%`;
  if (App.guidedGlide.lastX === null) { App.guidedGlide.lastX = x; App.guidedGlide.peakX = x; return; }
  const dx = x - App.guidedGlide.lastX;
  if (Math.abs(dx) < 4) return;
  const newDir = dx > 0 ? 1 : -1;
  if (App.guidedGlide.dir !== 0 && newDir !== App.guidedGlide.dir) {
    const spanPx = Math.abs(App.guidedGlide.lastX - App.guidedGlide.peakX);
    App.guidedGlide.peakX = App.guidedGlide.lastX;
    App.guidedGlide.count++;
    const now = performance.now();
    App.guidedGlide.reversals.push(now);
    App.guidedGlide.reversals = App.guidedGlide.reversals.filter(t => now - t <= 3000);
    let liveBpm = 0;
    if (App.guidedGlide.reversals.length >= 2) {
      const spanSec = (now - App.guidedGlide.reversals[0]) / 1000;
      if (spanSec > 0.15) liveBpm = Math.round(((App.guidedGlide.reversals.length - 1) / spanSec) * 60);
    }
    const approxInches = (spanPx / 96).toFixed(1);
    const formNote = spanPx < 35 ? 'Tiny' : spanPx <= 210 ? 'Ideal 1–2 in ✓' : 'Too wide';
    document.getElementById('guidedGlideMetrics').textContent = `${liveBpm} BPM • Width: ~${approxInches}" (${formNote}) • ${App.guidedGlide.count} glides`;
  }
  App.guidedGlide.dir = newDir;
  App.guidedGlide.lastX = x;
};

App.renderGuidedUI = function () {
  const step = App.guided.queue[App.guided.idx];
  if (!step) return;
  const next = App.guided.queue[App.guided.idx + 1];

  // Overall progress bar
  const pct = Math.round(((App.guided.idx + (App.guided.phase === 'REST' ? 1 : 0)) / Math.max(1, App.guided.queue.length)) * 100);
  const bar = document.getElementById('guidedOverallProgressBar');
  if (bar) bar.style.width = `${pct}%`;

  document.getElementById('guidedStepBadge').textContent = `Step ${App.guided.idx + 1} of ${App.guided.queue.length}`;

  // Unified phase color coding (Sage = Work/Reps, Sky = Rest, Amber = Get Ready/Paused)
  const pill = document.getElementById('guidedPhasePill');
  if (pill) {
    const p = App.guided.paused ? 'PAUSED' : App.guided.phase === 'READY' ? 'GET READY' : App.guided.phase;
    pill.textContent = p;
    const pillCls = App.guided.paused || App.guided.phase === 'READY'
      ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300'
      : App.guided.phase === 'REST'
        ? 'bg-sky-500/20 text-sky-700 dark:text-sky-300'
        : 'bg-sage-500/20 text-sage-700 dark:text-sage-400';
    pill.className = `px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${pillCls}`;
  }

  const handBadge = document.getElementById('guidedHandBadge');
  if (step.handLead && App.guided.phase !== 'REST') {
    handBadge.textContent = step.handLead;
    handBadge.classList.remove('hidden');
  } else {
    handBadge.classList.add('hidden');
  }

  const gearBadge = document.getElementById('guidedGearBadge');
  if (step.gearTag && App.guided.phase !== 'REST') {
    gearBadge.textContent = step.gearTag;
    gearBadge.classList.remove('hidden');
  } else {
    gearBadge.classList.add('hidden');
  }

  document.getElementById('guidedSetLabel').textContent =
    App.guided.phase === 'REST' ? 'Recovery Rest' :
    step.isWarmup ? `2-Min Warmup • ${step.setNum} of ${step.totalSets}` :
    App.guided.phase === 'READY' ? `Get Into Position • Set ${step.setNum} of ${step.totalSets}` :
    `Set ${step.setNum} of ${step.totalSets}`;

  document.getElementById('guidedExTitle').textContent = App.guided.phase === 'REST' ? 'Rest & Breathe' : step.name;
  document.getElementById('guidedExCue').textContent = App.guided.phase === 'REST'
    ? 'Shake out limbs, drop shoulders, and follow the 4–6 calm breath cadence.' : step.cue;

  if (App.guided.phase === 'REPS') {
    document.getElementById('guidedTimerDisplay').textContent = step.reps || 'Complete Set';
  } else if (App.guided.phase === 'READY') {
    document.getElementById('guidedTimerDisplay').textContent = `00:0${App.guided.rem}`;
  } else {
    document.getElementById('guidedTimerDisplay').textContent = App.formatTime(App.guided.rem);
  }

  // Live sub-phase banner inside Guided Player
  const subEl = document.getElementById('guidedSubPhaseBanner');
  if (subEl) {
    if (App.guided.phase === 'WORK' && step.subPhases && step.subPhases.length) {
      const cur = App.getCurrentSubPhase(step.subPhases, App.guided.elapsed);
      if (cur) {
        subEl.textContent = `${cur.phase.label} • ${App.formatTime(cur.remInSub)}`;
        subEl.className = `inline-block px-3.5 py-1.5 rounded-xl border text-xs font-bold ${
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

  const repWrap = document.getElementById('guidedRepDoneWrap');
  if (repWrap) {
    repWrap.classList.toggle('hidden', App.guided.phase !== 'REPS');
    const elEl = document.getElementById('guidedRepElapsed');
    if (elEl && App.guided.phase === 'REPS') elEl.textContent = `Set time: ${App.formatTime(App.guided.elapsed)}`;
  }

  const restAdjWrap = document.getElementById('guidedRestAdjustWrap');
  if (restAdjWrap) restAdjWrap.classList.toggle('hidden', App.guided.phase !== 'REST');

  document.getElementById('guidedPauseBtn').textContent = App.guided.paused ? 'Resume ▶' : 'Pause ⏸';
  document.getElementById('guidedSkipBtn').textContent =
    App.guided.phase === 'REST' ? 'End Rest & Start Next ⏭' :
    App.guided.phase === 'READY' ? 'Start Now ⏭' : 'Skip Set ⏭';

  const prevBtn = document.getElementById('guidedPrevBtn');
  if (prevBtn) {
    const canRewind = App.guided.idx > 0 || App.guided.phase !== 'READY' || App.guided.elapsed > 0;
    prevBtn.disabled = !canRewind;
    prevBtn.classList.toggle('opacity-40', !canRewind);
    prevBtn.classList.toggle('cursor-not-allowed', !canRewind);
  }

  document.getElementById('guidedNextPreview').textContent = next
    ? `Up next: ${next.name}${next.isWarmup ? '' : ` (Set ${next.setNum}/${next.totalSets})`}`
    : 'Final set of today’s workout!';

  const showBreathEmbed = (App.guided.phase === 'REST' && App.state.restBreathEnabled) || (App.guided.phase === 'WORK' && step.breathCue);
  document.getElementById('guidedBreathEmbed').classList.toggle('hidden', !showBreathEmbed);
  if (showBreathEmbed) {
    App.updateBreathElement(document.getElementById('guidedBreathCircle'), App.guided.elapsed * 1000, true);
  }

  const showInteractive = App.guided.phase === 'WORK' || App.guided.phase === 'READY';
  const priv = App.isPrivateVisible();
  document.getElementById('guidedTapEmbed').classList.toggle('hidden', !(priv && showInteractive && step.tool === 'tapLab'));
  document.getElementById('guidedPacerEmbed').classList.toggle('hidden', !(App.guided.phase === 'WORK' && step.tool === 'pacer'));
  const gPad = document.getElementById('guidedGlidePad');
  if (gPad) gPad.classList.toggle('hidden', !(priv && step.pacerBpm >= 180));
  document.getElementById('guidedHoldEmbed').classList.toggle('hidden', !(App.guided.phase === 'WORK' && step.tool === 'hold'));
  document.getElementById('guidedCardioEmbed').classList.toggle('hidden', !(App.guided.phase === 'WORK' && step.tool === 'cardio'));

  if (App.guided.phase === 'WORK' && step.tool === 'cardio') {
    const title = document.getElementById('guidedCardioTitle');
    const metricInput = document.getElementById('guidedCardioMetric');
    if (step.cardioType === 'boxing') {
      if (title) title.textContent = '🥊 Quick Music Boxing Log';
      if (metricInput) metricInput.placeholder = 'Hit Score';
    } else if (step.cardioType === 'treadmill') {
      if (title) title.textContent = '🏃 Quick Treadmill & Fitbit Log';
      if (metricInput) metricInput.placeholder = `Speed (${App.state.treadmill.unit})`;
    } else {
      if (title) title.textContent = '🚴 Quick Mini-Cycle Log';
      if (metricInput) metricInput.placeholder = 'Tension (e.g. Med)';
    }
  }

  if (priv && showInteractive && step.tool === 'tapLab') {
    document.getElementById('guidedTapCount').textContent = App.guided.tapCount;
    document.getElementById('guidedTapTps').textContent = App.guided.tapCount ? (App.guided.tapCount / Math.max(1, App.guided.elapsed)).toFixed(1) : '0.0';
  }
  if (App.guided.phase === 'WORK' && step.tool === 'pacer') {
    document.getElementById('guidedPacerText').textContent = `Pacer: ${App.guided.bpm} BPM${step.pacerRamp ? ' (+10 / 10s)' : ''}`;
  }
};

App.toggleGuidedPause = function () {
  App.guided.paused = !App.guided.paused;
  if (App.guided.paused) { App.stopGuidedIntervals(); App.stopSpeaking(); }
  else { App.getAudioCtx(); App.resumeGuidedTimers(); }
  App.renderGuidedUI();
};

App._uncheckGuidedStep = function (step) {
  if (!step || !step.exId) return;
  const key = App.getSetKey(step.day, step.exId);
  if (Array.isArray(App.state.completedSets[key])) {
    const setIdx = step.setNum - 1;
    if (App.state.completedSets[key][setIdx]) {
      App.state.completedSets[key][setIdx] = false;
      App.saveState();
      App.renderAll();
    }
  }
};

App.rewindGuidedStep = function () {
  App.stopGuidedIntervals();
  const curStep = App.guided.queue[App.guided.idx];

  if (App.guided.phase === 'REST' && curStep) {
    App._uncheckGuidedStep(curStep);
    App.prepGuidedStep(false);
    return;
  }
  if ((App.guided.phase === 'WORK' || App.guided.phase === 'REPS') && App.guided.elapsed >= 4) {
    App.prepGuidedStep(false);
    return;
  }
  if (App.guided.idx > 0) {
    App.guided.idx--;
    App._uncheckGuidedStep(App.guided.queue[App.guided.idx]);
  } else {
    App.guided.idx = 0;
  }
  App.prepGuidedStep(false);
};

App.skipGuidedStep = function () {
  App.stopGuidedIntervals();
  const step = App.guided.queue[App.guided.idx];
  if (App.guided.phase === 'READY') { App.beginGuidedWorkNow(); return; }
  if ((App.guided.phase === 'WORK' || App.guided.phase === 'REPS') && step) {
    if (step.exId) App.markNextIncompleteSet(step.exId, step.day);
    App.guided.idx++;
  } else {
    App.guided.idx++;
  }
  App.prepGuidedStep(false);
};

App.closeGuidedWorkout = function () {
  App.stopGuidedIntervals();
  App.stopSpeaking();
  App.releaseAppWakeLock();
  App.closeModal('guidedModal');
};

window.addEventListener('blur', () => {
  App.guidedGlide.activePointerId = null;
  App.guidedGlide.lastX = null;
  App.guidedGlide.dir = 0;
  if (App.glideState) {
    App.glideState.activePointerId = null;
    App.glideState.lastX = null;
    App.glideState.dir = 0;
  }
});
