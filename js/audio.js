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

// Loud, crisp sustained tone with optional 2nd harmonic so beeps cut cleanly through music
App.playTone = function (freq = 820, dur = 0.14, type = 'triangle', gainMult = 1, addHarmonic = true) {
  if (App.state.muted || App.state.volume <= 0) return;
  try {
    const ctx = App.getAudioCtx();
    if (!ctx) return;
    const t0 = ctx.currentTime;
    const holdEnd = t0 + Math.max(0.02, dur * 0.72);
    const tEnd = t0 + dur;
    const vol = Math.min(1.0, (App.state.volume / 100) * gainMult);

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.setValueAtTime(vol, holdEnd);
    gain.gain.exponentialRampToValueAtTime(0.001, tEnd);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(tEnd);

    if (addHarmonic && freq < 1600) {
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.value = freq * 2;
      const hVol = Math.min(0.45, vol * 0.35);
      gain2.gain.setValueAtTime(hVol, t0);
      gain2.gain.setValueAtTime(hVol, holdEnd);
      gain2.gain.exponentialRampToValueAtTime(0.001, tEnd);
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.start(t0);
      osc2.stop(tEnd);
    }
  } catch (e) {}
};

App.vibrate = function (pattern = 180) {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern);
    }
  } catch (e) {}
};

// Subtle Pixel-style haptic tap for UI buttons (silent out loud; respects phone vibration settings)
App.hapticTap = function (strong = false) {
  App.vibrate(strong ? [18, 45, 28] : 18);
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
  if (!App.state.muted && App.state.volume > 0 && App.nativeDuckAudio) App.nativeDuckAudio(650);
  App.playTone(783.99, 0.14, 'triangle', 1.0);
  setTimeout(() => App.playTone(1174.66, 0.26, 'triangle', 1.05), 115);
};

// Loud, unmistakable 3-note completion fanfare + phone vibration
App.playFinishFanfare = function () {
  if (!App.state.muted && App.state.volume > 0 && App.nativeDuckAudio) App.nativeDuckAudio(1300);
  App.vibrate([220, 100, 220, 100, 380]);
  App.playTone(587.33, 0.16, 'triangle', 1.15);
  setTimeout(() => App.playTone(880, 0.18, 'triangle', 1.15), 160);
  setTimeout(() => App.playTone(1174.66, 0.44, 'triangle', 1.2), 320);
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
  App.playTone(880, 0.09, 'triangle', 0.9);
};

// Boxing 10-second warning double-clapper
App.playClapper = function () {
  if (!App.state.muted && App.state.volume > 0 && App.nativeDuckAudio) App.nativeDuckAudio(550);
  App.playTone(1046.5, 0.06, 'square', 0.85);
  setTimeout(() => App.playTone(1046.5, 0.06, 'square', 0.85), 110);
  setTimeout(() => App.playTone(1318.5, 0.08, 'square', 0.9), 220);
};

// Boxing round bell (triple ring)
App.playBell = function () {
  if (!App.state.muted && App.state.volume > 0 && App.nativeDuckAudio) App.nativeDuckAudio(1100);
  App.playTone(932.33, 0.28, 'triangle', 1.1);
  setTimeout(() => App.playTone(932.33, 0.28, 'triangle', 1.05), 220);
  setTimeout(() => App.playTone(1174.66, 0.44, 'triangle', 1.15), 440);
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
      App._speakTimer = null;
      const wasBusy = window.speechSynthesis.speaking || window.speechSynthesis.pending;
      if (wasBusy) {
        window.speechSynthesis.cancel();
        // Small defer prevents iOS Safari & Chrome from silently dropping speak() right after cancel()
        App._speakTimer = setTimeout(() => {
          App._speakTimer = null;
          try {
            window.speechSynthesis.resume();
            window.speechSynthesis.speak(utter);
          } catch (e) {}
        }, 45);
        return;
      }
    } else if (App._speakTimer) {
      // Queue cleanly after a pending interrupt defer so order is preserved
      setTimeout(() => {
        try {
          window.speechSynthesis.resume();
          window.speechSynthesis.speak(utter);
        } catch (e) {}
      }, 60);
      return;
    }
    window.speechSynthesis.resume();
    window.speechSynthesis.speak(utter);
  } catch (e) {}
};

App.stopSpeaking = function () {
  clearTimeout(App._speakTimer);
  App._speakTimer = null;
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
  if (App.state.muted || App.state.volume <= 0) {
    if (App.showToast) App.showToast('Sound is muted — tap 🔊 to unmute first!');
    return;
  }
  App.playChime();
  const prev = App.state.voiceEnabled;
  App.state.voiceEnabled = true;
  setTimeout(() => {
    App.speak('Voice coach ready. 10 seconds left. Great pace!', true);
    App.state.voiceEnabled = prev;
  }, 340);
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
  if (App.syncAudioControlsUI) App.syncAudioControlsUI();
  App.saveState();
};
