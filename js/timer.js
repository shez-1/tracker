// Shared Sub-Phase Helper for Guided Exercise Player
window.App = window.App || {};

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
