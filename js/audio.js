// Web Audio API synthesizer and 4-6 calm breathing helpers
window.App = window.App || {};

App._audioCtx = null;

App.getAudioCtx = function () {
  if (!App._audioCtx) {
    App._audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (App._audioCtx.state === 'suspended') App._audioCtx.resume();
  return App._audioCtx;
};

App.playTone = function (freq = 660, dur = 0.14, type = 'sine', gainMult = 1) {
  if (App.state.muted || App.state.volume <= 0) return;
  try {
    const ctx = App.getAudioCtx();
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
  const el = document.getElementById('muteToggleText');
  if (el) el.textContent = App.state.muted ? '🔇' : '🔊';
  App.saveState();
};

App.toggleRestBreathPref = function (val) {
  App.state.restBreathEnabled = !!val;
  App.saveState();
  if (App.updateTimerUI) App.updateTimerUI();
};
