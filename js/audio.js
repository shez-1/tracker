// Web Audio API synthesizer, Boxing Bell/Clapper, Web Speech Voice Coach, and 4-6 calm breathing helpers
window.App = window.App || {};

App._audioCtx = null;

App.getAudioCtx = function () {
  try {
    if (!App._audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      App._audioCtx = new Ctx();
    }
    if (App._audioCtx.state === 'suspended') App._audioCtx.resume().catch(() => {});
    return App._audioCtx;
  } catch (e) {
    return null;
  }
};

App.playTone = function (freq = 660, dur = 0.14, type = 'sine', gainMult = 1) {
  if (App.state.muted || App.state.volume <= 0) return;
  try {
    const ctx = App.getAudioCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    const vol = (App.state.volume / 100) * 0.25 * gainMult;
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  } catch (e) {}
};

App.vibrate = function (pattern = 180) {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern);
    }
  } catch (e) {}
};

// Call synchronously inside user tap handlers (Start / Play) to unlock iOS Safari & Android Chrome audio + speech
App.unlockMobileAudio = function () {
  try {
    const ctx = App.getAudioCtx();
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      g.gain.value = 0.0001;
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.01);
    }
  } catch (e) {}
  try {
    if ('speechSynthesis' in window) window.speechSynthesis.resume();
  } catch (e) {}
};

App.keepMobileAudioAlive = function () {
  try {
    if (App._audioCtx && App._audioCtx.state === 'suspended') {
      App._audioCtx.resume().catch(() => {});
    }
  } catch (e) {}
};

App.playChime = function () {
  App.playTone(587.33, 0.14, 'sine', 1.1);
  setTimeout(() => App.playTone(880, 0.24, 'sine', 1.1), 115);
};

// Loud, unmistakable 3-note completion fanfare + phone vibration
App.playFinishFanfare = function () {
  App.vibrate([220, 100, 220, 100, 380]);
  App.playTone(587.33, 0.16, 'triangle', 1.25);
  setTimeout(() => App.playTone(783.99, 0.16, 'triangle', 1.25), 160);
  setTimeout(() => App.playTone(1046.5, 0.42, 'sine', 1.3), 320);
};

// Android / Pixel Background Notification Alerts (works over fullscreen YouTube when granted)
App.updateNotifyButtonUI = function () {
  const btn = document.getElementById('notifyToggleBtn');
  if (!btn) return;
  if (App.isNativeAndroid && App.isNativeAndroid()) {
    if (App._nativeNotifyGranted) {
      btn.textContent = '🔔 Alerts ON';
      btn.className = 'px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 transition shrink-0';
    } else {
      btn.textContent = '🔔 Alerts';
      btn.className = 'px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-amber-500/15 hover:bg-amber-500/25 text-amber-800 dark:text-amber-300 border border-amber-500/30 transition shrink-0';
    }
    return;
  }
  if (!('Notification' in window)) {
    btn.classList.add('hidden');
    return;
  }
  const perm = Notification.permission;
  if (perm === 'granted') {
    btn.textContent = '🔔 Alerts ON';
    btn.className = 'px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 transition shrink-0';
  } else if (perm === 'denied') {
    btn.textContent = '🔕 Blocked';
    btn.className = 'px-2.5 py-1 rounded-lg text-[11px] font-medium bg-stone-100 dark:bg-stone-800 text-stone-400 transition shrink-0';
  } else {
    btn.textContent = '🔔 Alerts';
    btn.className = 'px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-amber-500/15 hover:bg-amber-500/25 text-amber-800 dark:text-amber-300 border border-amber-500/30 transition shrink-0';
  }
};

App.requestNotifyPermission = async function () {
  if (App.isNativeAndroid && App.isNativeAndroid() && App.nativeRequestNotifyPermission) {
    await App.nativeRequestNotifyPermission();
    return;
  }
  if (!('Notification' in window)) {
    if (App.showToast) App.showToast('Notifications not supported in this browser.');
    return;
  }
  if (Notification.permission === 'granted') {
    App.sendBgNotification('Fitness Alerts Ready ✓', 'You will get Pixel pings for Halfway, 1 min left & Time\'s Up when in another app.', false, true);
    if (App.showToast) App.showToast('Background alerts are ON ✓');
    return;
  }
  try {
    const res = await Notification.requestPermission();
    App.updateNotifyButtonUI();
    if (res === 'granted') {
      App.sendBgNotification('Fitness Alerts Enabled ✓', 'Halfway, 1 min left & Time\'s Up will ping you even over YouTube!', false, true);
      if (App.showToast) App.showToast('Pixel background alerts enabled ✓');
    } else {
      if (App.showToast) App.showToast('Notifications blocked — enable in Chrome Site Settings.');
    }
  } catch (e) {}
};

App.sendBgNotification = function (title, body, isFinal = false, forceEvenVisible = false) {
  try {
    // Native Android APK already schedules exact OS AlarmManager LocalNotifications
    if (App.isNativeAndroid && App.isNativeAndroid()) return;
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    if (!forceEvenVisible && !document.hidden) return;
    const opts = {
      body,
      tag: 'fitness-tracker-timer',
      renotify: true,
      silent: false,
      vibrate: isFinal ? [250, 120, 250, 120, 400] : [180, 80, 180]
    };
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.ready.then(reg => {
        if (reg && reg.showNotification) reg.showNotification(title, opts);
      }).catch(() => {});
    } else {
      new Notification(title, opts);
    }
  } catch (e) {}
};

App.playPing = function () {
  App.playTone(740, 0.08, 'triangle', 0.7);
};

// Boxing 10-second warning double-clapper
App.playClapper = function () {
  App.playTone(980, 0.05, 'square', 0.55);
  setTimeout(() => App.playTone(980, 0.05, 'square', 0.55), 110);
  setTimeout(() => App.playTone(1180, 0.06, 'square', 0.6), 220);
};

// Boxing round bell (triple ring)
App.playBell = function () {
  App.playTone(840, 0.28, 'triangle', 0.9);
  setTimeout(() => App.playTone(840, 0.28, 'triangle', 0.85), 220);
  setTimeout(() => App.playTone(1046, 0.42, 'sine', 0.9), 440);
};

App._speakTimer = null;
App._lastUtterance = null;

// Spoken Voice Coach via Web Speech API (plays alongside Spotify on desktop & Android)
App.speak = function (text, interrupt = true) {
  if (!App.state.voiceEnabled || App.state.muted || App.state.volume <= 0 || !text) return;
  try {
    // Strip emojis & expand shorthand units ("10m" -> "10 minutes", "30s" -> "30 seconds") so TTS never says "metres"
    const clean = String(text)
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
      .replace(/\b(\d+)\s*m\b/gi, (_, n) => `${n} ${n === '1' ? 'minute' : 'minutes'}`)
      .replace(/\b(\d+)\s*min\b/gi, (_, n) => `${n} ${n === '1' ? 'minute' : 'minutes'}`)
      .replace(/\b(\d+)\s*s\b/gi, (_, n) => `${n} ${n === '1' ? 'second' : 'seconds'}`)
      .replace(/\bkm\/h\b/gi, 'kilometres per hour')
      .replace(/\s+/g, ' ')
      .trim();
    if (!clean) return;
    const vol = Math.max(0.1, Math.min(1, App.state.volume / 100));
    // Prefer native Android TTS when running inside the Capacitor APK
    if (App.isNativeAndroid && App.isNativeAndroid() && App.nativeSpeak && App.nativeSpeak(clean, vol, interrupt)) {
      return;
    }
    if (!('speechSynthesis' in window)) return;
    const utter = new SpeechSynthesisUtterance(clean);
    utter.rate = 1.03;
    utter.pitch = 1.0;
    utter.volume = vol;
    App._lastUtterance = utter;

    if (interrupt) {
      clearTimeout(App._speakTimer);
      const wasBusy = window.speechSynthesis.speaking || window.speechSynthesis.pending;
      if (wasBusy) {
        window.speechSynthesis.cancel();
        // Small defer prevents iOS Safari & Chrome from silently dropping speak() right after cancel()
        App._speakTimer = setTimeout(() => {
          try {
            window.speechSynthesis.resume();
            window.speechSynthesis.speak(utter);
          } catch (e) {}
        }, 45);
        return;
      }
    }
    window.speechSynthesis.resume();
    window.speechSynthesis.speak(utter);
  } catch (e) {}
};

App.stopSpeaking = function () {
  clearTimeout(App._speakTimer);
  if (App.isNativeAndroid && App.isNativeAndroid() && App.nativeStopSpeak) App.nativeStopSpeak();
  try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (e) {}
};

App.toggleVoicePref = function (enabled) {
  App.state.voiceEnabled = !!enabled;
  if (!App.state.voiceEnabled) App.stopSpeaking();
  App.saveState();
  if (App.syncAudioControlsUI) App.syncAudioControlsUI();
};

App.testVoice = function () {
  const prev = App.state.voiceEnabled;
  App.state.voiceEnabled = true;
  App.speak('Voice coach ready. 10 seconds left. Great pace!', true);
  App.state.voiceEnabled = prev;
};

App.getBreathPhase = function (elapsedMs) {
  const t = (elapsedMs % App.BREATH_CYCLE_MS) / 1000;
  if (t < 4) return { label: 'Inhale', count: Math.floor(t) + 1, scale: 1 + (t / 4) * 0.16 };
  return { label: 'Exhale', count: Math.floor(t - 4) + 1, scale: 1.16 - ((t - 4) / 6) * 0.16 };
};

App.updateBreathElement = function (el, elapsedMs, show) {
  if (!el) return;
  if (!show) { el.classList.add('hidden'); return; }
  const phase = App.getBreathPhase(elapsedMs);
  el.classList.remove('hidden');
  el.textContent = `${phase.label} ${phase.count}`;
  el.style.transform = `scale(${phase.scale.toFixed(2)})`;
};

App.updateVolume = function (v) {
  App.state.volume = Number(v);
  const el = document.getElementById('volumePercentText');
  if (el) el.textContent = `${App.state.volume}%`;
  App.saveState();
};

App.toggleMute = function () {
  App.state.muted = !App.state.muted;
  if (App.state.muted) App.stopSpeaking();
  const el = document.getElementById('muteToggleText');
  if (el) el.textContent = App.state.muted ? '🔇' : '🔊';
  App.saveState();
};

App.toggleRestBreathPref = function (val) {
  App.state.restBreathEnabled = !!val;
  App.saveState();
  if (App.updateTimerUI) App.updateTimerUI();
};
