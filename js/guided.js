// Exercise Player: Hands-Free Rep-Pace Beeps, Voice Coach, Live Sub-Phases & Foreground-Silent Background Alerts
window.App = window.App || {};

// Resolve which sub-phase is active for a given elapsed second count
App.getCurrentSubPhase = function (subPhases, elapsedSec) {
  if (!subPhases || !subPhases.length) return null;
  for (let i = 0; i < subPhases.length; i++) {
    const p = subPhases[i];
    if (elapsedSec >= p.start && elapsedSec < p.end) {
      return { idx: i, phase: p, remInSub: Math.max(0, p.end - elapsedSec) };
    }
  }
  const last = subPhases[subPhases.length - 1];
  return { idx: subPhases.length - 1, phase: last, remInSub: 0 };
};

App.guided = {
  day: 'Mon', singleExId: '', singleExName: '', nextExId: '', showForm: false, boostWorkedSets: 0,
  queue: [], idx: 0, phase: 'READY', rem: 5, elapsed: 0,
  paused: false, halfwayDone: false, twoMinDone: false, oneMinDone: false, thirtySecDone: false, tenSecDone: false,
  lastSubIdx: -1, lastRepBeat: 0, iv: null, beatIv: null, bpm: 120, beatLeft: true,
  completed: false, tapCount: 0, tapSplits: [], lastCardioStep: null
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
    if (!force && guidedActive) return;
    if (App._wakeLockSentinel) { App._wakeLockSentinel.release(); App._wakeLockSentinel = null; }
  } catch (e) {}
};

// Foreground-silent timer alerts: ONLY schedule OS notifications if user leaves app while a WORK timer is running; cancel immediately on return!
document.addEventListener('visibilitychange', () => {
  const guidedOpen = !document.getElementById('guidedModal')?.classList.contains('hidden');
  if (document.visibilityState === 'visible') {
    if (App.cancelNativeTimerAlerts) App.cancelNativeTimerAlerts();
    if (guidedOpen && !App.guided.completed) {
      App.requestAppWakeLock();
      App.keepMobileAudioAlive();
    }
  } else if (document.visibilityState === 'hidden') {
    if (guidedOpen && !App.guided.completed && !App.guided.paused && App.guided.phase === 'WORK' && App.guided.rem >= 5) {
      const step = App.guided.queue[App.guided.idx];
      if (step && App.scheduleNativeTimerAlerts) {
        const safeLabel = step.isPrivate ? 'Workout Timer' : step.name;
        App.scheduleNativeTimerAlerts(safeLabel, App.guided.rem, true);
      }
    }
  }
});

App.stopGuidedIntervals = function () {
  if (App.guided.iv) { clearInterval(App.guided.iv); App.guided.iv = null; }
  if (App.guided.beatIv) { clearInterval(App.guided.beatIv); App.guided.beatIv = null; }
  if (App.cancelNativeTimerAlerts) App.cancelNativeTimerAlerts();
};

// Open full-screen Player for a single exercise card (normal focus move OR unlocked Bonus move)
App.openGuidedWorkout = function (onlyExId = null) {
  App.stopGuidedIntervals();
  App.unlockMobileAudio();
  App.requestAppWakeLock();
  const day = App.state.activeDay;
  const singleFound = onlyExId ? App.findExerciseForDay(day, onlyExId) : null;
  const exercises = onlyExId ? (singleFound ? [singleFound] : []) : App.getDayExercises(day);
  const singleExName = onlyExId && exercises[0] ? App.resolveVariant(exercises[0], day).name : '';
  const queue = [];

  exercises.forEach(ex => {
    const v = App.resolveVariant(ex, day);
    const totalSets = App.getTargetSets(ex, day);
    const sec = App.getTargetSec(ex, day);
    const reps = App.getTargetReps(ex, day);
    const repCount = App.getRepTargetCount ? App.getRepTargetCount(ex, day) : 0;
    const repPaceSec = repCount > 0 ? Math.max(1.0, sec / repCount) : 0;
    const arr = App.getSetArray(day, ex.id, totalSets);
    const subPhases = App.resolveSubPhases(v, sec);
    const includeAllSets = !!onlyExId && arr.every(Boolean);

    for (let s = 0; s < totalSets; s++) {
      if (includeAllSets || !arr[s]) {
        queue.push({
          day, exId: ex.id, isReplay: includeAllSets,
          isPrivate: !!(ex.isPrivate || ex.isBonus || App.isExercisePrivate(ex.id, day) || v.tool === 'tapLab'),
          name: v.name, cue: App.formatCue(v.cue), gearTag: v.gearTag || '',
          diagram: v.diagram || '', steps: v.steps || [],
          mode: v.mode || 'full',
          setNum: s + 1, totalSets, sec, reps, repCount, repPaceSec,
          tool: v.tool || 'timer', cardioType: v.cardioType || 'treadmill',
          cadenceSec: v.cadenceSec || 0, breathCue: !!v.breathCue,
          handLead: App.getHandLeadLabel(ex, s, day), pacerBpm: v.pacerBpm || 120,
          pacerRamp: !!v.pacerRamp, subPhases
        });
      }
    }
  });

  if (!queue.length) {
    App.guided = {
      day, singleExId: onlyExId || '', singleExName, nextExId: '', showForm: false, boostWorkedSets: 0,
      queue: [], idx: 0, phase: 'DONE', rem: 0, elapsed: 0, paused: false,
      halfwayDone: false, twoMinDone: false, oneMinDone: false, thirtySecDone: false, tenSecDone: false,
      lastSubIdx: -1, lastRepBeat: 0, iv: null, beatIv: null, bpm: 120, beatLeft: true, completed: true, tapCount: 0, tapSplits: [], lastCardioStep: null
    };
    App.openModal('guidedModal');
    App.renderGuidedCompleteUI();
    return;
  }

  const lastCardioStep = queue.find(s => s.tool === 'cardio' && ['boxing', 'treadmill', 'cycle-legs', 'cycle-arms'].includes(s.cardioType)) || null;
  App.guided = {
    day, singleExId: onlyExId || '', singleExName, nextExId: '', showForm: false, boostWorkedSets: 0,
    queue, idx: 0, phase: 'READY', rem: 5, elapsed: 0, paused: false,
    halfwayDone: false, twoMinDone: false, oneMinDone: false, thirtySecDone: false, tenSecDone: false,
    lastSubIdx: -1, lastRepBeat: 0, iv: null, beatIv: null, bpm: queue[0].pacerBpm, beatLeft: true, completed: false, tapCount: 0, tapSplits: [], lastCardioStep
  };
  document.getElementById('guidedPauseBtn')?.classList.remove('hidden');
  document.getElementById('guidedNextMoveBtn')?.classList.add('hidden');
  App.openModal('guidedModal');
  App.prepGuidedStep(true);
};

// Launch a standalone 3–4 min Quick Boost in the full-screen Player
App.startQuickBoost = function (finId) {
  const ex = App.FINISHER_EXERCISES && App.FINISHER_EXERCISES[finId];
  if (!ex) return;
  if (finId === 'dexterity' && !App.isPrivateVisible()) return;
  App.closeModal('quickBoostModal');
  App.stopGuidedIntervals();
  App.unlockMobileAudio();
  App.requestAppWakeLock();

  const day = App.state.activeDay;
  const v = App.resolveVariant(ex, day);
  const totalSets = App.getTargetSets(ex, day);
  const sec = App.getTargetSec(ex, day);
  const reps = App.getTargetReps(ex, day);
  const repCount = App.getRepTargetCount ? App.getRepTargetCount(ex, day) : 0;
  const repPaceSec = repCount > 0 ? Math.max(1.0, sec / repCount) : 0;
  const subPhases = App.resolveSubPhases(v, sec);
  const queue = [];
  const boostFocusMap = { boxing: 'cardio', cycle: 'cardio', core: 'core', posture: 'recovery' };

  for (let s = 0; s < totalSets; s++) {
    queue.push({
      day, exId: null, isBoost: true, boostId: ex.id, boostFocus: boostFocusMap[finId] || 'cardio',
      isPrivate: false,
      name: v.name, cue: App.formatCue(v.cue), gearTag: v.gearTag || '',
      diagram: v.diagram || '', steps: v.steps || [],
      mode: v.mode || 'full',
      setNum: s + 1, totalSets, sec, reps, repCount, repPaceSec,
      tool: v.tool || 'timer', cardioType: v.cardioType || 'treadmill',
      cadenceSec: v.cadenceSec || 0, breathCue: !!v.breathCue,
      handLead: App.getHandLeadLabel(ex, s, day), pacerBpm: v.pacerBpm || 120,
      pacerRamp: !!v.pacerRamp, subPhases
    });
  }

  const lastCardioStep = queue.find(s => s.tool === 'cardio' && ['boxing', 'treadmill', 'cycle-legs', 'cycle-arms'].includes(s.cardioType)) || null;
  App.guided = {
    day, singleExId: '', singleExName: v.name, nextExId: '', showForm: false, boostWorkedSets: 0,
    isBoost: true, queue, idx: 0, phase: 'READY', rem: 5, elapsed: 0, paused: false,
    halfwayDone: false, twoMinDone: false, oneMinDone: false, thirtySecDone: false, tenSecDone: false,
    lastSubIdx: -1, lastRepBeat: 0, iv: null, beatIv: null, bpm: queue[0].pacerBpm, beatLeft: true, completed: false, tapCount: 0, tapSplits: [], lastCardioStep
  };
  document.getElementById('guidedPauseBtn')?.classList.remove('hidden');
  document.getElementById('guidedNextMoveBtn')?.classList.add('hidden');
  App.openModal('guidedModal');
  App.prepGuidedStep(true);
};

App.configureGuidedCardioBox = function (step) {
  if (!step) return;
  const title = document.getElementById('guidedCardioTitle');
  const extraInput = document.getElementById('guidedCardioExtra');
  const metricInput = document.getElementById('guidedCardioMetric');
  const selectInput = document.getElementById('guidedCardioSelect');
  const saveBtn = document.getElementById('guidedCardioSaveBtn');
  if (saveBtn) { saveBtn.textContent = 'Save'; saveBtn.disabled = false; }

  if (step.cardioType === 'boxing') {
    if (title) title.textContent = '🥊 Save Boxing Score (optional)';
    if (extraInput) {
      extraInput.classList.remove('hidden');
      extraInput.type = 'text';
      extraInput.placeholder = 'Mode';
      extraInput.value = App.state.lastBoxingMode || '';
    }
    if (metricInput) {
      metricInput.classList.remove('hidden');
      metricInput.type = 'number';
      metricInput.placeholder = 'Hit Score (e.g. 240)';
      metricInput.value = '';
    }
    if (selectInput) selectInput.classList.add('hidden');
  } else if (step.cardioType === 'treadmill') {
    if (title) title.textContent = `🏃 Save Treadmill (${App.state.treadmill.unit} & Incline)`;
    if (extraInput) {
      extraInput.classList.remove('hidden');
      extraInput.type = 'number';
      extraInput.placeholder = 'Incline';
      extraInput.value = App.state.treadmill.inclineLevel;
    }
    if (metricInput) {
      metricInput.classList.remove('hidden');
      metricInput.type = 'number';
      metricInput.placeholder = `Speed (${App.state.treadmill.unit})`;
      metricInput.value = App.state.treadmill.inclineWalkSpeed;
    }
    if (selectInput) selectInput.classList.add('hidden');
  } else {
    if (title) title.textContent = '🚴 Save Mini-Cycle Tension (optional)';
    if (extraInput) extraInput.classList.add('hidden');
    if (metricInput) metricInput.classList.add('hidden');
    if (selectInput) {
      selectInput.classList.remove('hidden');
      selectInput.value = 'Moderate';
    }
  }
};

App.findNextIncompleteExercise = function (day, currentExId = '') {
  const list = App.getDayExercises(day) || [];
  if (!list.length) return null;
  const isIncomplete = ex => {
    const total = App.getTargetSets(ex, day);
    const arr = App.getSetArray(day, ex.id, total);
    return !arr.every(Boolean);
  };
  const curIdx = currentExId ? list.findIndex(e => e.id === currentExId) : -1;
  const ordered = curIdx >= 0
    ? [...list.slice(curIdx + 1), ...list.slice(0, curIdx)]
    : list;
  const nextEx = ordered.find(isIncomplete) || null;
  if (!nextEx) return null;
  const v = App.resolveVariant(nextEx, day);
  return { ex: nextEx, name: v ? v.name : nextEx.id };
};

App.startNextGuidedExercise = function () {
  const nextId = App.guided && App.guided.nextExId;
  if (!nextId) { App.closeGuidedWorkout(); return; }
  App.openGuidedWorkout(nextId);
};

App.toggleGuidedFormGuide = function () {
  App.guided.showForm = !App.guided.showForm;
  App.renderGuidedFormBox();
};

App.renderGuidedFormBox = function () {
  const box = document.getElementById('guidedFormBox');
  const btn = document.getElementById('guidedFormToggleBtn');
  const step = !App.guided.completed && App.guided.queue[App.guided.idx];
  const hasGuide = !!(step && App.guided.phase !== 'REST' && ((step.diagram && App.DIAGRAMS[step.diagram]) || (step.steps && step.steps.length)));
  if (btn) {
    btn.classList.toggle('hidden', !hasGuide);
    btn.className = `px-2 py-1 rounded-lg text-[11px] font-semibold transition ${
      App.guided.showForm && hasGuide
        ? 'bg-sage-600 text-white'
        : 'bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-600 dark:text-stone-300'
    }`;
  }
  if (!box) return;
  if (!hasGuide || !App.guided.showForm) {
    box.classList.add('hidden');
    return;
  }
  const diag = (step.diagram && App.DIAGRAMS[step.diagram]) || '';
  const stepsHtml = (step.steps || []).map(s => {
    const clean = App.escapeHtml(App.formatCue(s));
    const labeled = clean.replace(/^(Start|Move|Tip|Setup):/, '<strong class="text-stone-800 dark:text-stone-100">$1:</strong>');
    return `<li>${labeled}</li>`;
  }).join('');
  box.innerHTML = `${diag}${stepsHtml ? `<ul class="list-disc pl-4 space-y-1 text-stone-600 dark:text-stone-300">${stepsHtml}</ul>` : ''}`;
  box.classList.remove('hidden');
};

App.addGuidedRestSec = function (delta = 15) {
  if (App.guided.phase !== 'REST' || App.guided.completed) return;
  App.guided.rem = Math.min(300, App.guided.rem + delta);
  if (App.hapticTap) App.hapticTap();
  App.renderGuidedUI();
};

App.renderGuidedCompleteUI = function () {
  App.stopGuidedIntervals();
  App.guided.completed = true;
  App.guided.showForm = false;
  App.renderGuidedFormBox();
  if (App.guided.isBoost && App.guided.boostWorkedSets > 0) {
    const sample = App.guided.queue[0];
    const targetIso = App.getIsoDateForDay(App.guided.day || App.state.activeDay);
    if (sample) {
      if (!Array.isArray(App.state.setHistory)) App.state.setHistory = [];
      for (let i = 0; i < App.guided.boostWorkedSets; i++) {
        App.state.setHistory.unshift({
          date: targetIso,
          day: App.guided.day || App.state.activeDay,
          time: targetIso === App.getIsoDate() ? App.getTimeHHMM() : '',
          focus: sample.boostFocus || 'cardio',
          exId: sample.boostId || 'quick-boost',
          name: sample.name,
          gear: sample.gearTag || 'Quick Boost',
          location: sample.mode === 'bed' ? 'in_bed' : 'out_of_bed',
          energy: App.state.readiness === 'tired' ? 'low_energy' : 'fresh',
          level: App.state.level,
          sec: sample.sec,
          reps: sample.reps || '',
          source: 'quick_boost',
          isPrivate: false
        });
      }
      App.state.setHistory = App.state.setHistory.slice(0, 5000);
    }
    App.recordActivityForDate(targetIso, Math.max(1, App.guided.boostWorkedSets), false);
    App.saveState();
    if (App.renderAll) App.renderAll();
  }
  App.releaseAppWakeLock();
  App.playFinishFanfare();
  const isPrivSession = App.guided.queue.some(s => s && s.isPrivate);
  const doneMsg = App.guided.singleExName ? `${App.guided.singleExName} complete! Great work!` : 'Workout complete! Great work today!';
  const safeNotifyMsg = isPrivSession ? 'Timer complete! Great work!' : doneMsg;
  App.speak(`Time's up! ${doneMsg}`);
  App.sendBgNotification("Time's Up! 🎉", safeNotifyMsg, true);

  const bar = document.getElementById('guidedOverallProgressBar');
  if (bar) bar.style.width = '100%';
  document.getElementById('guidedStepBadge')?.classList.add('hidden');
  const pill = document.getElementById('guidedPhasePill');
  if (pill) {
    pill.textContent = 'DONE ✓';
    pill.className = 'px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-sage-500/20 text-sage-600 dark:text-sage-400';
  }
  document.getElementById('guidedHandBadge')?.classList.add('hidden');
  document.getElementById('guidedGearBadge')?.classList.add('hidden');

  const comp = App.getDayCompletion(App.guided.day);
  const remMoves = Math.max(0, comp.totalEx - comp.completedEx);
  document.getElementById('guidedSetLabel').textContent = App.guided.singleExName
    ? `${App.guided.day} • Exercise Complete`
    : `${App.guided.day} Session Complete`;
  document.getElementById('guidedExTitle').textContent = App.guided.singleExName
    ? `${App.guided.singleExName} Done! 🎉`
    : 'All Sets Completed! 🎉';
  const isToday = App.guided.day === App.getTodayDayName();
  document.getElementById('guidedExCue').textContent = (App.guided.singleExName && remMoves > 0)
    ? `Nice work! ${remMoves} more move${remMoves === 1 ? '' : 's'} left${isToday ? ' today' : ''} whenever you're ready.`
    : 'Awesome consistency — grab some water and enjoy the rest of your day.';
  document.getElementById('guidedTimerDisplay').textContent = 'DONE';
  ['guidedRepCounter', 'guidedSubPhaseBanner', 'guidedTapEmbed', 'guidedPacerEmbed', 'guidedNextPreview'].forEach(id => {
    document.getElementById(id)?.classList.add('hidden');
  });

  // Show optional score logger ONLY on the Done! screen for Boxing / Treadmill / Cycle
  const cardioEmbed = document.getElementById('guidedCardioEmbed');
  if (cardioEmbed) {
    if (App.guided.lastCardioStep) {
      App.configureGuidedCardioBox(App.guided.lastCardioStep);
      cardioEmbed.classList.remove('hidden');
    } else {
      cardioEmbed.classList.add('hidden');
    }
  }

  ['guidedPauseBtn', 'guidedSkipBtn', 'guidedPrevBtn', 'guidedAddRestBtn'].forEach(id => document.getElementById(id)?.classList.add('hidden'));

  const nextBtn = document.getElementById('guidedNextMoveBtn');
  const nextMove = !App.guided.isBoost ? App.findNextIncompleteExercise(App.guided.day, App.guided.singleExId) : null;
  App.guided.nextExId = nextMove ? nextMove.ex.id : '';
  if (nextBtn) {
    if (nextMove) {
      nextBtn.textContent = `Next: ${nextMove.name} ▶`;
      nextBtn.classList.remove('hidden');
    } else {
      nextBtn.classList.add('hidden');
    }
  }
};

App.prepGuidedStep = function (withReadyBuffer = true) {
  App.stopGuidedIntervals();
  const step = App.guided.queue[App.guided.idx];
  if (!step) { App.renderGuidedCompleteUI(); return; }

  App.guided.paused = false;
  App.guided.halfwayDone = false;
  App.guided.twoMinDone = false;
  App.guided.oneMinDone = false;
  App.guided.thirtySecDone = false;
  App.guided.tenSecDone = false;
  App.guided.lastSubIdx = -1;
  App.guided.lastRepBeat = 1;
  App.guided.bpm = step.pacerBpm;
  App.guided.tapCount = 0;
  App.guided.tapSplits = Array(Math.ceil(step.sec / 4)).fill(0);
  App.guidedGlide = { activePointerId: null, lastX: null, dir: 0, peakX: null, reversals: [], count: 0 };

  const glideEl = document.getElementById('guidedGlideMetrics');
  if (glideEl) glideEl.textContent = '0 BPM • Width: — • 0 glides';

  if (withReadyBuffer) {
    App.guided.phase = 'READY';
    App.guided.rem = 5;
    App.speak(`Get ready. ${step.name}`);
  } else {
    App.guided.phase = 'WORK';
    App.guided.rem = step.sec;
    App.announceGuidedStepStart(step, true);
  }
  App.guided.elapsed = 0;
  App.renderGuidedUI();
  App.resumeGuidedTimers();
};

App.announceGuidedStepStart = function (step, shortGo = false) {
  if (!step) return;
  const targetText = App.formatShortDur(step.sec);
  const lead = step.handLead ? `, ${step.handLead}` : '';
  if (step.subPhases && step.subPhases.length) {
    App.guided.lastSubIdx = 0;
    App.speak(shortGo ? `Go! ${step.subPhases[0].label}` : `${step.name}. ${step.subPhases[0].label}`);
  } else if (shortGo) {
    App.speak(step.handLead ? `Go! ${step.handLead}` : 'Go!');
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
  App.guided.phase = 'WORK';
  App.guided.rem = step.sec;
  App.guided.elapsed = 0;
  App.guided.halfwayDone = false;
  App.guided.twoMinDone = false;
  App.guided.oneMinDone = false;
  App.guided.thirtySecDone = false;
  App.guided.tenSecDone = false;
  App.guided.lastSubIdx = -1;
  App.guided.lastRepBeat = 1;
  App.announceGuidedStepStart(step, true);
  App.renderGuidedUI();
  App.resumeGuidedTimers();
};

App.resumeGuidedTimers = function () {
  App.stopGuidedIntervals();
  const step = App.guided.queue[App.guided.idx];
  if (!step || App.guided.paused) return;
  if (App.guided.phase === 'WORK' && step.tool === 'pacer') App.startGuidedPacer(step);

  App._guidedLastTickMs = Date.now();
  App._guidedAccSec = 0;

  App.guided.iv = setInterval(() => {
    if (App.guided.paused) return;
    const now = Date.now();
    App._guidedAccSec += Math.max(0, (now - App._guidedLastTickMs) / 1000);
    App._guidedLastTickMs = now;
    const wholeSec = Math.floor(App._guidedAccSec);
    if (wholeSec < 1) return;
    App._guidedAccSec -= wholeSec;

    const isBgCatchup = wholeSec > 5;
    App.guided.elapsed += wholeSec;
    if (App.guided.elapsed % 15 === 0) App.keepMobileAudioAlive();

    App.guided.rem = Math.max(0, App.guided.rem - wholeSec);

    if (App.guided.phase === 'READY') {
      if (!isBgCatchup && App.guided.rem > 0 && App.guided.rem <= 3) App.playTone(740, 0.08, 'triangle', 0.9);
      if (App.guided.rem <= 0) { App.beginGuidedWorkNow(); return; }
      App.renderGuidedUI();
      return;
    }

    if (App.guided.phase === 'WORK') {
      let spokeThisTick = false;
      const safeName = step.isPrivate ? 'Workout Timer' : step.name;
      // Returning from background/YouTube after >5s: silently absorb already-passed milestones so we don't blast overlapping audio cues
      if (isBgCatchup && App.guided.rem > 0) {
        if (step.subPhases && step.subPhases.length) {
          const curSub = App.getCurrentSubPhase(step.subPhases, App.guided.elapsed);
          if (curSub) App.guided.lastSubIdx = curSub.idx;
        }
        if (step.repCount > 0 && step.repPaceSec > 0) {
          App.guided.lastRepBeat = Math.min(step.repCount, Math.floor(App.guided.elapsed / step.repPaceSec) + 1);
        }
        if (step.sec >= 12 && App.guided.rem <= Math.floor(step.sec / 2)) App.guided.halfwayDone = true;
        if (step.sec >= 480 && App.guided.rem <= 120) App.guided.twoMinDone = true;
        if (step.sec >= 120 && App.guided.rem <= 60) App.guided.oneMinDone = true;
        if (step.sec >= 180 && App.guided.rem <= 30) App.guided.thirtySecDone = true;
        if (step.sec >= 25 && App.guided.rem <= 10) App.guided.tenSecDone = true;
      } else if (step.subPhases && step.subPhases.length && App.guided.rem > 0) {
        const curSub = App.getCurrentSubPhase(step.subPhases, App.guided.elapsed);
        if (curSub && curSub.idx !== App.guided.lastSubIdx) {
          App.guided.lastSubIdx = curSub.idx;
          App.playPing();
          App.speak(curSub.phase.label);
          spokeThisTick = true;
        }
      } else if (!isBgCatchup) {
        if (step.breathCue) {
          const mod10 = App.guided.elapsed % 10;
          if (mod10 === 0 || mod10 === 4) App.playTone(mod10 === 0 ? 587 : 440, 0.1, 'triangle', 0.75);
        }
        if (!App.guided.halfwayDone && step.sec >= 12 && App.guided.rem <= Math.floor(step.sec / 2) && App.guided.rem > 0) {
          App.guided.halfwayDone = true;
          if (step.repCount > 0 && step.repPaceSec > 0) {
            App.guided.lastRepBeat = Math.max(App.guided.lastRepBeat, Math.min(step.repCount, Math.floor(App.guided.elapsed / step.repPaceSec) + 1));
          }
          App.playPing();
          const minsLeft = Math.round(App.guided.rem / 60);
          const msg = step.sec >= 240 && minsLeft >= 2 ? `Halfway — ${minsLeft} min left` : 'Halfway!';
          App.speak(msg);
          App.sendBgNotification('Halfway There!', `${safeName} • ${msg}`);
          spokeThisTick = true;
        } else if (step.cadenceSec > 0 && !(step.repCount > 0) && App.guided.elapsed > 0 && App.guided.rem > 0 &&
          Math.floor(App.guided.elapsed / step.cadenceSec) > Math.floor((App.guided.elapsed - wholeSec) / step.cadenceSec)) {
          App.playPing();
        }
      }

      // Crisp hands-free rep-pace beep (works for both normal and sub-phase rep moves)
      if (!isBgCatchup && !spokeThisTick && step.repCount > 0 && step.repPaceSec > 0 && App.guided.rem > 0) {
        const curRep = Math.min(step.repCount, Math.floor(App.guided.elapsed / step.repPaceSec) + 1);
        if (curRep > App.guided.lastRepBeat) {
          App.guided.lastRepBeat = curRep;
          App.playTone(880, 0.075, 'triangle', 0.9);
        }
      }

      // Spoken countdown milestones for longer cardio/timed blocks (2m, 1m, 30s, 10s)
      if (!isBgCatchup && !App.guided.twoMinDone && step.sec >= 480 && App.guided.rem <= 120 && App.guided.rem > 60) {
        App.guided.twoMinDone = true;
        App.playPing();
        App.speak('2 minutes left', !spokeThisTick);
        spokeThisTick = true;
      }
      if (!isBgCatchup && !App.guided.oneMinDone && step.sec >= 120 && App.guided.rem <= 60 && App.guided.rem > 10) {
        App.guided.oneMinDone = true;
        App.playPing();
        App.vibrate(120);
        App.speak('1 minute left', !spokeThisTick);
        App.sendBgNotification('1 Minute Left!', `${safeName} — final minute!`);
        spokeThisTick = true;
      }
      if (!isBgCatchup && !App.guided.thirtySecDone && !spokeThisTick && !(step.subPhases && step.subPhases.length) && step.sec >= 180 && App.guided.rem <= 30 && App.guided.rem > 10) {
        App.guided.thirtySecDone = true;
        App.playPing();
        App.speak('30 seconds left', !spokeThisTick);
        spokeThisTick = true;
      }

      if (!isBgCatchup && !App.guided.tenSecDone && step.sec >= 25 && App.guided.rem <= 10 && App.guided.rem > 0) {
        App.guided.tenSecDone = true;
        if (step.cardioType === 'boxing') App.playClapper();
        else App.playPing();
        App.speak('10 seconds left', !spokeThisTick);
      }
      if (!isBgCatchup && App.guided.rem > 0 && App.guided.rem <= 3 && step.sec >= 15) {
        App.playTone(740, 0.08, 'triangle', 0.9);
      }
    } else if (App.guided.phase === 'REST') {
      if (!isBgCatchup && App.guided.rem === 3) {
        const nextStep = App.guided.queue[App.guided.idx + 1];
        if (nextStep) {
          if (nextStep.exId === step.exId && nextStep.name === step.name) {
            App.speak(`Set ${nextStep.setNum} coming up`);
          } else {
            App.speak(`Up next, ${nextStep.name}`);
          }
        }
      }
    }

    if (App.guided.rem <= 0) {
      const isFinalStep = App.guided.phase === 'WORK' && App.guided.idx >= App.guided.queue.length - 1;
      if (!isFinalStep) {
        if (step.cardioType === 'boxing' && App.guided.phase === 'WORK') App.playBell();
        else App.playChime();
      }

      if (App.guided.phase === 'WORK') {
        let benchDirty = false;
        if (step.tool === 'tapLab' && App.guided.tapCount > 0) {
          const targetIso = App.getIsoDateForDay(step.day || App.state.activeDay);
          const stats = App.recordTapBenchmark(step.handLead || 'Both Hands', step.sec, App.guided.tapCount, App.guided.tapSplits, targetIso);
          if (step.exId) App.recordLastPerformance(step.exId, `${App.guided.tapCount} taps (${stats.tps}/s)`);
          benchDirty = true;
        }
        if (step.tool === 'hold' && step.sec >= 10) {
          if (step.exId) App.recordLastPerformance(step.exId, `${step.sec}s hold`);
          benchDirty = true;
        }
        let markedSet = false;
        if (step.exId) markedSet = !!App.markNextIncompleteSet(step.exId, step.day, 'player');
        if (step.isBoost) App.guided.boostWorkedSets = (App.guided.boostWorkedSets || 0) + 1;
        if (benchDirty && !markedSet) App.saveState();
        if (App.guided.beatIv) { clearInterval(App.guided.beatIv); App.guided.beatIv = null; }
        if (isFinalStep) { App.renderGuidedCompleteUI(); return; }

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
    App.playTone(App.guided.beatLeft ? 780 : 580, 0.045, 'triangle', 0.9);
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

App.handleGuidedTapTouch = function (e, side) {
  if (e) e.preventDefault();
  const touches = (e && e.changedTouches && e.changedTouches.length) ? Math.min(2, e.changedTouches.length) : 1;
  for (let i = 0; i < touches; i++) App.registerGuidedTap(side, i > 0);
};

App.registerGuidedTap = function (side, skipGuard = false) {
  if (!App.isPrivateVisible()) return;
  const step = App.guided.queue[App.guided.idx];
  if (!step || App.guided.paused || step.tool !== 'tapLab') return;
  if (App.guided.phase === 'READY') App.beginGuidedWorkNow();
  if (App.guided.phase !== 'WORK') return;
  if (!skipGuard && App.isBurstSlam(side)) return;
  App.guided.tapCount++;
  const splitIdx = Math.min(App.guided.tapSplits.length - 1, Math.floor(App.guided.elapsed / 4));
  if (App.guided.tapSplits[splitIdx] !== undefined) App.guided.tapSplits[splitIdx]++;
  const padEl = document.getElementById(side === 'right' ? 'guidedPadRight' : 'guidedPadLeft');
  if (padEl) {
    padEl.classList.add('scale-95', 'border-sage-500', 'bg-sage-500/20');
    setTimeout(() => padEl.classList.remove('scale-95', 'border-sage-500', 'bg-sage-500/20'), 90);
  }
  App.renderGuidedUI();
};

App.saveGuidedCardio = function () {
  const step = App.guided.lastCardioStep || App.guided.queue[App.guided.idx];
  if (!step) return;
  const targetIso = App.getIsoDateForDay(step.day || App.state.activeDay);
  const [y, m, d] = targetIso.split('-').map(Number);
  const entry = {
    date: new Date(y, (m || 1) - 1, d || 1).toLocaleDateString(),
    isoDate: targetIso,
    time: targetIso === App.getIsoDate() ? App.getTimeHHMM() : '',
    exId: step.exId || step.boostId || '',
    type: step.cardioType || 'treadmill',
    min: Math.max(1, Math.round((step.sec * (step.totalSets || 1)) / 60))
  };
  let summary = `${entry.min}m`;
  if (entry.type === 'boxing') {
    const modeVal = (document.getElementById('guidedCardioExtra')?.value || '').trim();
    const hitsVal = (document.getElementById('guidedCardioMetric')?.value || '').trim();
    entry.level = modeVal || '—';
    entry.hits = hitsVal || '—';
    if (modeVal) App.state.lastBoxingMode = modeVal;
    summary = [modeVal, hitsVal ? `${hitsVal} hits` : ''].filter(Boolean).join(' • ') || `${entry.min}m Boxing`;
  } else if (entry.type === 'treadmill') {
    const rawInc = document.getElementById('guidedCardioExtra')?.value;
    entry.speed = document.getElementById('guidedCardioMetric')?.value || App.state.treadmill.inclineWalkSpeed;
    entry.incline = (rawInc !== '' && rawInc != null) ? rawInc : App.state.treadmill.inclineLevel;
    summary = `Spd ${entry.speed} • Inc ${entry.incline}`;
  } else {
    entry.resistance = document.getElementById('guidedCardioSelect')?.value || 'Moderate';
    summary = `${entry.min}m (${entry.resistance})`;
  }
  App.state.cardioLogs.unshift(entry);
  App.state.cardioLogs = App.state.cardioLogs.slice(0, 1000);
  if (step.exId) App.recordLastPerformance(step.exId, summary);
  App.recordActivityForDate(targetIso, 1, false);
  App.saveState();
  App.renderAll();
  const btn = document.getElementById('guidedCardioSaveBtn');
  if (btn) { btn.textContent = 'Saved ✓'; btn.disabled = true; }
  if (App.hapticTap) App.hapticTap();
};

App.captureGlidePointer = function (e) {
  e.preventDefault();
  try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {}
  App.guidedGlide.activePointerId = e.pointerId;
  App.guidedGlide.lastX = null;
  App.guidedGlide.dir = 0;
  App.handleGuidedGlide(e);
};

App.releaseGlidePointer = function (e) {
  try { if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId); } catch (err) {}
  if (App.guidedGlide.activePointerId === e.pointerId) {
    App.guidedGlide.activePointerId = null; App.guidedGlide.lastX = null; App.guidedGlide.dir = 0;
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

  const isSingleStep = App.guided.queue.length <= 1;

  // Overall progress bar
  const pct = Math.round(((App.guided.idx + (App.guided.phase === 'REST' ? 1 : 0)) / Math.max(1, App.guided.queue.length)) * 100);
  const bar = document.getElementById('guidedOverallProgressBar');
  if (bar) bar.style.width = `${pct}%`;

  const stepBadge = document.getElementById('guidedStepBadge');
  if (stepBadge) {
    stepBadge.classList.toggle('hidden', isSingleStep);
    stepBadge.textContent = `Step ${App.guided.idx + 1} of ${App.guided.queue.length}`;
  }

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
    App.guided.phase === 'READY' ? (isSingleStep ? 'Get Into Position' : `Get Into Position • Set ${step.setNum} of ${step.totalSets}`) :
    (isSingleStep ? App.formatShortDur(step.sec) : `Set ${step.setNum} of ${step.totalSets}`);

  document.getElementById('guidedExTitle').textContent = App.guided.phase === 'REST' ? 'Rest' : step.name;
  document.getElementById('guidedExCue').textContent = App.guided.phase === 'REST'
    ? 'Shake out your arms and legs, catch your breath, and get ready for the next set.' : step.cue;

  if (App.guided.phase === 'READY') {
    document.getElementById('guidedTimerDisplay').textContent = `00:0${App.guided.rem}`;
  } else {
    document.getElementById('guidedTimerDisplay').textContent = App.formatTime(App.guided.rem);
  }

  // Live hands-free rep counter (synced to gentle pace beeps)
  const repCounterEl = document.getElementById('guidedRepCounter');
  if (repCounterEl) {
    if (App.guided.phase === 'WORK' && step.repCount > 0 && step.repPaceSec > 0) {
      const curRep = Math.min(step.repCount, Math.floor(App.guided.elapsed / step.repPaceSec) + 1);
      repCounterEl.textContent = `Rep ${curRep} of ${step.repCount}`;
      repCounterEl.classList.remove('hidden');
    } else {
      repCounterEl.classList.add('hidden');
    }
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

  document.getElementById('guidedPauseBtn').textContent = App.guided.paused ? 'Resume ▶' : 'Pause ⏸';
  document.getElementById('guidedAddRestBtn')?.classList.toggle('hidden', App.guided.phase !== 'REST');
  document.getElementById('guidedNextMoveBtn')?.classList.add('hidden');
  App.renderGuidedFormBox();

  const skipBtn = document.getElementById('guidedSkipBtn');
  if (skipBtn) {
    skipBtn.classList.toggle('hidden', isSingleStep && App.guided.phase !== 'READY');
    skipBtn.textContent =
      App.guided.phase === 'REST' ? 'Next ⏭' :
      App.guided.phase === 'READY' ? 'Start ⏭' : 'Skip ⏭';
  }

  const prevBtn = document.getElementById('guidedPrevBtn');
  if (prevBtn) {
    prevBtn.classList.toggle('hidden', isSingleStep);
    const canRewind = App.guided.idx > 0 || App.guided.phase !== 'READY' || App.guided.elapsed > 0;
    prevBtn.disabled = !canRewind;
    prevBtn.classList.toggle('opacity-40', !canRewind);
    prevBtn.classList.toggle('cursor-not-allowed', !canRewind);
  }

  const nextPrev = document.getElementById('guidedNextPreview');
  if (nextPrev) {
    nextPrev.classList.toggle('hidden', isSingleStep);
    nextPrev.textContent = next
      ? `Up next: ${next.name} (Set ${next.setNum}/${next.totalSets})`
      : 'Final set!';
  }

  const showInteractive = App.guided.phase === 'WORK' || App.guided.phase === 'READY';
  const priv = App.isPrivateVisible();
  document.getElementById('guidedTapEmbed').classList.toggle('hidden', !(priv && showInteractive && step.tool === 'tapLab'));
  document.getElementById('guidedPacerEmbed').classList.toggle('hidden', !(App.guided.phase === 'WORK' && step.tool === 'pacer'));
  const gPad = document.getElementById('guidedGlidePad');
  if (gPad) gPad.classList.toggle('hidden', !(priv && step.pacerBpm >= 180));
  // Never show cardio score box mid-workout — only on Done! screen
  document.getElementById('guidedCardioEmbed')?.classList.add('hidden');

  if (priv && showInteractive && step.tool === 'tapLab') {
    document.getElementById('guidedTapCount').textContent = App.guided.tapCount;
    document.getElementById('guidedTapTps').textContent = App.guided.tapCount ? (App.guided.tapCount / Math.max(1, App.guided.elapsed)).toFixed(1) : '0.0';
    const isLeftActive = step.handLead === 'Left Hand';
    const isRightActive = step.handLead === 'Right Hand';
    const leftPad = document.getElementById('guidedPadLeft');
    const rightPad = document.getElementById('guidedPadRight');
    const baseCls = 'tap-pad py-7 rounded-xl border-2 text-sm font-bold uppercase tracking-wide active:scale-95 transition-transform';
    const activePadCls = 'bg-amber-500/15 border-amber-500 text-amber-800 dark:text-amber-200 shadow-sm';
    const restPadCls = 'bg-white dark:bg-stone-950 border-stone-200 dark:border-stone-800 text-stone-400 opacity-50';
    const neutralPadCls = 'bg-white dark:bg-stone-950 border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100';
    if (leftPad) leftPad.className = `${baseCls} ${isLeftActive ? activePadCls : isRightActive ? restPadCls : neutralPadCls}`;
    if (rightPad) rightPad.className = `${baseCls} ${isRightActive ? activePadCls : isLeftActive ? restPadCls : neutralPadCls}`;
  }
  if (App.guided.phase === 'WORK' && step.tool === 'pacer') {
    document.getElementById('guidedPacerText').textContent = `Pacer: ${App.guided.bpm} BPM${step.pacerRamp ? ' (+10 / 10s)' : ''}`;
  }
};

App.toggleGuidedPause = function () {
  if (App.guided.completed || App.guided.phase === 'DONE') return;
  App.guided.paused = !App.guided.paused;
  if (App.guided.paused) { App.stopGuidedIntervals(); App.stopSpeaking(); }
  else { App.getAudioCtx(); App.resumeGuidedTimers(); }
  App.renderGuidedUI();
};

App._uncheckGuidedStep = function (step) {
  if (!step || !step.exId || step.isReplay) return;
  const key = App.getSetKey(step.day, step.exId);
  if (Array.isArray(App.state.completedSets[key])) {
    const setIdx = step.setNum - 1;
    if (App.state.completedSets[key][setIdx]) {
      App.state.completedSets[key][setIdx] = false;
      if (App.unlogCompletedSetEntry) App.unlogCompletedSetEntry(step.day, step.exId);
      App.saveState();
      App.renderAll();
      if (App.syncNativeReminders) App.syncNativeReminders(false);
    }
  }
};

App.rewindGuidedStep = function () {
  App.stopGuidedIntervals();
  const curStep = App.guided.queue[App.guided.idx];

  if (App.guided.phase === 'REST' && curStep) {
    App._uncheckGuidedStep(curStep);
    App.prepGuidedStep(true);
    return;
  }
  if (App.guided.phase === 'WORK' && App.guided.elapsed >= 4) {
    App.prepGuidedStep(true);
    return;
  }
  if (App.guided.idx > 0) {
    App.guided.idx--;
    App._uncheckGuidedStep(App.guided.queue[App.guided.idx]);
  } else {
    App.guided.idx = 0;
  }
  App.prepGuidedStep(true);
};

App.skipGuidedStep = function () {
  App.stopGuidedIntervals();
  const step = App.guided.queue[App.guided.idx];
  if (App.guided.phase === 'READY') { App.beginGuidedWorkNow(); return; }
  if (App.guided.phase === 'WORK' && step) {
    if (step.exId) App.markNextIncompleteSet(step.exId, step.day, 'player');
    App.guided.idx++;
  } else {
    App.guided.idx++;
  }
  App.prepGuidedStep(true);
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
});
