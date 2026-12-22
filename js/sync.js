// Backup JSON Export/Import, Zero-Setup STAM1: Sync Codes (credentials stripped), and Optional Cloud Worker Endpoint
window.App = window.App || {};

App._syncDebounce = null;

App.getExportableState = function () {
  const copy = { ...App.state };
  // Never leak Bearer tokens or cloud endpoint secrets into portable exports/sync codes
  delete copy.syncToken;
  delete copy.syncWorkerUrl;
  delete copy.syncCode;
  return copy;
};

App.syncAudioControlsUI = function () {
  const slider = document.getElementById('volumeSlider');
  if (slider) slider.value = App.state.volume;
  const pct = document.getElementById('volumePercentText');
  if (pct) pct.textContent = `${App.state.volume}%`;
  const mute = document.getElementById('muteToggleText');
  if (mute) mute.textContent = App.state.muted ? '🔇' : '🔊';
  const breath = document.getElementById('restBreathToggle');
  if (breath) breath.checked = App.state.restBreathEnabled !== false;
};

App.setBackupFeedback = function (msg, isError = false) {
  const el = document.getElementById('backupFeedback');
  if (!el) return;
  el.textContent = msg;
  el.className = `text-[11px] font-medium ${isError ? 'text-rose-500' : 'text-sage-500'}`;
  el.classList.remove('hidden');
};

App.exportBackupJSON = function () {
  const blob = new Blob([JSON.stringify(App.getExportableState(), null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `fitness-tracker-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  App.setBackupFeedback('Exported backup JSON file (sync credentials excluded).');
};

App.importBackupJSON = function (e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      const clean = App.sanitizeImportedState(parsed);
      App.state = {
        ...clean,
        syncWorkerUrl: clean.syncWorkerUrl || App.state.syncWorkerUrl,
        syncCode: clean.syncCode || App.state.syncCode,
        syncToken: clean.syncToken || App.state.syncToken
      };
      App.saveState();
      App.applyTheme();
      App.syncAudioControlsUI();
      App.updatePresetsForLevel();
      App.renderAll();
      App.playChime();
      App.setBackupFeedback('Backup imported successfully!');
    } catch (err) {
      App.setBackupFeedback(`Import failed: ${err.message}`, true);
    } finally {
      e.target.value = '';
    }
  };
  reader.readAsText(file);
};

App.setSyncFeedback = function (msg, isError = false) {
  const el = document.getElementById('syncModalFeedback');
  if (!el) return;
  el.textContent = msg;
  el.className = `text-xs font-medium ${isError ? 'text-rose-500' : 'text-sage-500'}`;
};

App.encodeSyncSnapshot = function () {
  const payload = { v: 2, updatedAt: Date.now(), state: App.getExportableState() };
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  bytes.forEach(b => { bin += String.fromCharCode(b); });
  return 'STAM1:' + btoa(bin);
};

App.decodeSyncSnapshot = function (codeStr) {
  const raw = (codeStr || '').trim();
  if (!raw.startsWith('STAM1:')) throw new Error('Code must start with STAM1:');
  const bin = atob(raw.slice(6));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const parsed = JSON.parse(new TextDecoder().decode(bytes));
  if (!parsed || !parsed.state) throw new Error('Invalid snapshot data');
  return parsed;
};

App.copySyncSnapshotCode = async function () {
  try {
    const code = App.encodeSyncSnapshot();
    await navigator.clipboard.writeText(code);
    App.setSyncFeedback('Copied sync code to clipboard! Paste it on your other device.');
    App.playPing();
  } catch (e) {
    const box = document.getElementById('snapshotCodeInput');
    if (box) { box.value = App.encodeSyncSnapshot(); box.select(); }
    App.setSyncFeedback('Code placed in box below—copy and paste it on your other device.');
  }
};

App.applySyncSnapshotCode = function () {
  try {
    const raw = document.getElementById('snapshotCodeInput')?.value || '';
    const parsed = App.decodeSyncSnapshot(raw);
    const clean = App.sanitizeImportedState(parsed.state);
    App.state = {
      ...clean,
      syncWorkerUrl: App.state.syncWorkerUrl,
      syncCode: App.state.syncCode,
      syncToken: App.state.syncToken,
      updatedAt: parsed.updatedAt || Date.now()
    };
    localStorage.setItem(App.STORAGE_KEY, JSON.stringify(App.state));
    App.applyTheme();
    App.syncAudioControlsUI();
    App.updatePresetsForLevel();
    App.renderAll();
    App.playChime();
    App.setSyncFeedback('Applied progress from sync code!');
  } catch (err) {
    App.setSyncFeedback(`Could not apply code: ${err.message}`, true);
  }
};

App.getCustomSyncUrl = function () {
  const base = (App.state.syncWorkerUrl || '').trim().replace(/\/+$/, '');
  const key = (App.state.syncCode || '').trim();
  if (!base || !key) return null;
  return `${base}/sync/${encodeURIComponent(key)}`;
};

App.updateSyncBadge = function () {
  const dot = document.getElementById('syncStatusDot');
  const lbl = document.getElementById('syncStatusLabel');
  if (!dot || !lbl) return;
  if (App.state.syncWorkerUrl && App.state.syncCode) {
    dot.className = 'w-2 h-2 rounded-full bg-emerald-400';
    lbl.textContent = 'Synced';
  } else {
    dot.className = 'w-2 h-2 rounded-full bg-amber-400';
    lbl.textContent = 'Sync';
  }
};

App.openSyncModal = function () {
  document.getElementById('snapshotCodeInput').value = '';
  document.getElementById('syncWorkerUrlInput').value = App.state.syncWorkerUrl || '';
  document.getElementById('syncCodeInput').value = App.state.syncCode || '';
  document.getElementById('syncTokenInput').value = App.state.syncToken || '';
  App.setSyncFeedback('');
  App.openModal('syncModal');
};

App.generateRandomSyncCode = function () {
  document.getElementById('syncCodeInput').value = `FIT-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
};

App.saveAndConnectSync = async function () {
  const url = (document.getElementById('syncWorkerUrlInput').value || '').trim().replace(/\/+$/, '');
  const code = (document.getElementById('syncCodeInput').value || '').trim().toUpperCase();
  const token = (document.getElementById('syncTokenInput').value || '').trim();
  if (!url || !code) {
    App.setSyncFeedback('Enter both a Worker URL and Sync Key (or use Instant Sync Code above).', true);
    return;
  }
  App.state.syncWorkerUrl = url;
  App.state.syncCode = code;
  App.state.syncToken = token;
  App.saveState();
  App.updateSyncBadge();
  await App.pushCloudSyncNow();
};

App.disconnectCloudSync = function () {
  App.state.syncWorkerUrl = '';
  App.state.syncCode = '';
  App.state.syncToken = '';
  App.saveState();
  App.updateSyncBadge();
  App.setSyncFeedback('Cleared cloud endpoint settings.');
};

App.pushCloudSyncDebounced = function () {
  clearTimeout(App._syncDebounce);
  App._syncDebounce = setTimeout(App.pushCloudSyncNow, 1200);
};

App.pushCloudSyncNow = async function () {
  const url = App.getCustomSyncUrl();
  if (!url) return;
  try {
    const res = await fetch(url, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...(App.state.syncToken ? { Authorization: `Bearer ${App.state.syncToken}` } : {})
      },
      body: JSON.stringify({ version: 2, updatedAt: App.state.updatedAt || Date.now(), state: App.getExportableState() })
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    App.setSyncFeedback(`Pushed to cloud (${new Date().toLocaleTimeString()}).`);
  } catch (e) {
    App.setSyncFeedback(`Push failed: ${e.message}`, true);
  }
};

App.pullCloudSyncNow = async function () {
  const url = App.getCustomSyncUrl();
  if (!url) {
    App.setSyncFeedback('Configure a Worker URL & Sync Key first, or use Instant Sync Code above.', true);
    return;
  }
  try {
    const res = await fetch(url, {
      method: 'GET',
      cache: 'no-store',
      headers: App.state.syncToken ? { Authorization: `Bearer ${App.state.syncToken}` } : {}
    });
    if (res.status === 404) { App.setSyncFeedback('No cloud snapshot found for that key yet.', true); return; }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const remote = await res.json();
    const remoteState = remote.state || remote;
    const localTs = Number(App.state.updatedAt || 0);
    const remoteTs = Number(remote.updatedAt || remoteState.updatedAt || 0);
    if (localTs && remoteTs && remoteTs < localTs) {
      App.setSyncFeedback('Local progress is newer; kept local data.');
      return;
    }
    const clean = App.sanitizeImportedState(remoteState);
    App.state = {
      ...clean,
      syncWorkerUrl: App.state.syncWorkerUrl,
      syncCode: App.state.syncCode,
      syncToken: App.state.syncToken,
      updatedAt: remoteTs || Date.now()
    };
    localStorage.setItem(App.STORAGE_KEY, JSON.stringify(App.state));
    App.applyTheme();
    App.syncAudioControlsUI();
    App.updatePresetsForLevel();
    App.updateSyncBadge();
    App.renderAll();
    App.setSyncFeedback(`Pulled latest progress (${new Date().toLocaleTimeString()})!`);
  } catch (e) {
    App.setSyncFeedback(`Pull failed: ${e.message}`, true);
  }
};
