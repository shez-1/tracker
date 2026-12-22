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

App.playChime = function () {
  App.playTone(587.33, 0.12);
  setTimeout(() => App.playTone(880, 0.22), 110);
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
    if (!('speechSynthesis' in window)) return;
    // Strip emojis so TTS reads cleanly
    const clean = String(text).replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '').replace(/\s+/g, ' ').trim();
    if (!clean) return;
    const utter = new SpeechSynthesisUtterance(clean);
    utter.rate = 1.03;
    utter.pitch = 1.0;
    utter.volume = Math.max(0.1, Math.min(1, App.state.volume / 100));
    App._lastUtterance = utter;

    if (interrupt) {
      clearTimeout(App._speakTimer);
      const wasBusy = window.speechSynthesis.speaking || window.speechSynthesis.pending;
      if (wasBusy) {
        window.speechSynthesis.cancel();
        // Small defer prevents iOS Safari & Chrome from silently dropping speak() right after cancel()
        App._speakTimer = setTimeout(() => {
          try { window.speechSynthesis.speak(utter); } catch (e) {}
        }, 45);
        return;
      }
    }
    window.speechSynthesis.speak(utter);
  } catch (e) {}
};

App.stopSpeaking = function () {
  clearTimeout(App._speakTimer);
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
