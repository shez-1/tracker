// Phone Share Sheet Backup (Google Drive / Files), JSON Export/Import, Zero-Setup STAM1: Codes & Private GitHub Gist Auto-Backup
window.App = window.App || {};

App._syncDebounce = null;
App.GIST_FILENAME = 'home-fitness-tracker-state.json';

App.getExportableState = function () {
  const copy = { ...App.state };
  // Never leak tokens into portable exports or sync codes
  delete copy.gistToken;
  delete copy.gistId;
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
  const voice = document.getElementById('voiceCoachToggle');
  if (voice) voice.checked = App.state.voiceEnabled !== false;
  const wu = document.getElementById('includeWarmupToggle');
  if (wu) wu.checked = !!App.state.includeWarmup;
  if (App.updateNotifyButtonUI) App.updateNotifyButtonUI();
};

App.setBackupFeedback = function (msg, isError = false) {
  const el = document.getElementById('backupFeedback');
  if (!el) return;
  el.textContent = msg;
  el.className = `text-[11px] font-medium ${isError ? 'text-rose-500' : 'text-sage-500'}`;
  el.classList.remove('hidden');
};

App.setSyncFeedback = function (msg, isError = false) {
  const el = document.getElementById('syncModalFeedback');
  if (!el) return;
  el.textContent = msg;
  el.className = `text-xs font-medium ${isError ? 'text-rose-500' : 'text-sage-500'}`;
};

App.markBackedUpNow = function () {
  App.state.lastBackupAt = Date.now();
  try { localStorage.setItem(App.STORAGE_KEY, JSON.stringify(App.state)); } catch (e) {}
  App.renderLastBackupLabel();
  if (App.renderBanners) App.renderBanners();
};

App.renderLastBackupLabel = function () {
  const el = document.getElementById('lastBackupLabel');
  if (!el) return;
  if (App.hasCloudSync()) {
    const ts = App.state.lastBackupAt ? new Date(App.state.lastBackupAt).toLocaleString() : 'Active';
    el.textContent = `Auto-backup via Private GitHub Gist (${ts})`;
    return;
  }
  if (!App.state.lastBackupAt) {
    el.textContent = 'Not backed up yet — save to Google Drive / Files or turn on GitHub Gist below.';
    return;
  }
  const days = Math.floor((Date.now() - App.state.lastBackupAt) / 86400000);
  const when = days === 0 ? 'today' : days === 1 ? 'yesterday' : `${days} days ago`;
  el.textContent = `Last manual backup: ${when} (${new Date(App.state.lastBackupAt).toLocaleDateString()})`;
};

App.buildBackupBlobAndFilename = function () {
  const filename = `fitness-tracker-backup-${new Date().toISOString().slice(0, 10)}.json`;
  const jsonStr = JSON.stringify(App.getExportableState(), null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json' });
  return { filename, blob };
};

// Phone-first: opens native iOS / Android Share Sheet (Google Drive, Files, iCloud, Email); falls back to file download on desktop
App.shareBackupToDrive = async function () {
  const { filename, blob } = App.buildBackupBlobAndFilename();
  try {
    if (typeof File !== 'undefined' && navigator.share && navigator.canShare) {
      const file = new File([blob], filename, { type: 'application/json' });
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: 'Home Fitness Tracker Backup',
          text: 'Save to Google Drive or Files to back up your workout logs.'
        });
        App.markBackedUpNow();
        App.setBackupFeedback('Backup shared! Save it to Google Drive or Files.');
        App.setSyncFeedback('Backup shared to your device / Drive ✓');
        if (App.showToast) App.showToast('Backup saved ✓');
        App.playPing();
        return;
      }
    }
  } catch (err) {
    if (err && err.name === 'AbortError') return; // User closed share sheet
  }
  // Desktop / unsupported browser fallback: direct .json download
  App.exportBackupJSON();
};

App.exportBackupJSON = function () {
  const { filename, blob } = App.buildBackupBlobAndFilename();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  App.markBackedUpNow();
  App.setBackupFeedback(`Downloaded ${filename} — save it to Google Drive or Files.`);
  App.setSyncFeedback(`Downloaded ${filename} ✓`);
  if (App.showToast) App.showToast('Backup file downloaded ✓');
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
        gistToken: App.state.gistToken,
        gistId: App.state.gistId
      };
      App.saveState();
      App.applyTheme();
      App.syncAudioControlsUI();
      App.updatePresetsForLevel();
      App.renderAll();
      App.renderLastBackupLabel();
      App.playChime();
      App.setBackupFeedback('Backup restored successfully!');
      App.setSyncFeedback('Backup restored successfully!');
      if (App.showToast) App.showToast('Backup restored ✓');
    } catch (err) {
      App.setBackupFeedback(`Restore failed: ${err.message}`, true);
      App.setSyncFeedback(`Restore failed: ${err.message}`, true);
    } finally {
      e.target.value = '';
    }
  };
  reader.readAsText(file);
};

// ---------------- INSTANT SYNC CODE (STAM1:) ----------------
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
      gistToken: App.state.gistToken,
      gistId: App.state.gistId,
      updatedAt: parsed.updatedAt || Date.now()
    };
    App.syncWeekStartIfClean();
    App.saveState();
    App.applyTheme();
    App.syncAudioControlsUI();
    App.updatePresetsForLevel();
    App.renderAll();
    App.renderLastBackupLabel();
    App.playChime();
    App.setSyncFeedback('Applied progress from sync code!');
  } catch (err) {
    App.setSyncFeedback(`Could not apply code: ${err.message}`, true);
  }
};

App.hasCloudSync = function () {
  return !!(App.state.gistToken && App.state.gistId);
};

App.updateSyncBadge = function () {
  const dot = document.getElementById('syncStatusDot');
  const lbl = document.getElementById('syncStatusLabel');
  if (!dot || !lbl) return;
  if (App.hasCloudSync()) {
    dot.className = 'w-2 h-2 rounded-full bg-emerald-400';
    lbl.textContent = 'Synced';
  } else {
    dot.className = 'w-2 h-2 rounded-full bg-amber-400';
    lbl.textContent = 'Menu';
  }
};

App.openSyncModal = function () {
  const sc = document.getElementById('snapshotCodeInput');
  if (sc) sc.value = '';
  const gt = document.getElementById('gistTokenInput');
  if (gt) gt.value = App.state.gistToken || '';
  const gi = document.getElementById('gistIdInput');
  if (gi) gi.value = App.state.gistId || '';
  App.renderLastBackupLabel();
  App.setSyncFeedback('');
  App.openModal('syncModal');
};

// ---------------- GITHUB GIST AUTO-BACKUP (Free, Private, Zero Server) ----------------
App.saveAndConnectGist = async function () {
  const token = (document.getElementById('gistTokenInput')?.value || '').trim();
  const gistId = (document.getElementById('gistIdInput')?.value || '').trim();
  if (!token) {
    App.setSyncFeedback('Paste a GitHub Personal Access Token with "gist" scope first.', true);
    return;
  }

  // Case 1: No Gist ID provided -> create a brand-new private ("secret") Gist
  if (!gistId) {
    try {
      const res = await fetch('https://api.github.com/gists', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/vnd.github+json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          description: 'Home Fitness & Stamina Tracker Backup',
          public: false,
          files: {
            [App.GIST_FILENAME]: {
              content: JSON.stringify({ version: 2, updatedAt: Date.now(), state: App.getExportableState() })
            }
          }
        })
      });
      if (!res.ok) throw new Error(`GitHub HTTP ${res.status}`);
      const created = await res.json();
      App.state.gistToken = token;
      App.state.gistId = created.id;
      const gi = document.getElementById('gistIdInput');
      if (gi) gi.value = created.id;
      App.markBackedUpNow();
      App.updateSyncBadge();
      App.setSyncFeedback(`Connected! Private Gist created (${created.id}). Save this ID & token if you ever switch phones.`);
      App.playChime();
      return;
    } catch (e) {
      App.setSyncFeedback(`Gist setup failed: ${e.message}`, true);
      return;
    }
  }

  // Case 2: Existing Gist ID provided -> fetch remote FIRST so a new/empty phone NEVER overwrites an existing backup!
  try {
    const res = await fetch(`https://api.github.com/gists/${encodeURIComponent(gistId)}`, {
      method: 'GET',
      cache: 'no-store',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json'
      }
    });
    if (!res.ok) throw new Error(`GitHub HTTP ${res.status} — check Token & Gist ID`);
    const gist = await res.json();
    const file = gist.files && gist.files[App.GIST_FILENAME];

    App.state.gistToken = token;
    App.state.gistId = gistId;

    if (file && file.content) {
      const remote = JSON.parse(file.content);
      const remoteState = remote.state || remote;
      const localTs = Number(App.state.updatedAt || 0);
      const remoteTs = Number(remote.updatedAt || remoteState.updatedAt || 0);
      const localEmpty = !App.hasMeaningfulLocalData();

      if (localEmpty || (remoteTs && remoteTs >= localTs)) {
        const clean = App.sanitizeImportedState(remoteState);
        App.state = {
          ...clean,
          gistToken: token,
          gistId: gistId,
          updatedAt: remoteTs || Date.now(),
          lastBackupAt: Date.now()
        };
        App.syncWeekStartIfClean();
        localStorage.setItem(App.STORAGE_KEY, JSON.stringify(App.state));
        App.applyTheme();
        App.syncAudioControlsUI();
        App.updatePresetsForLevel();
        App.updateSyncBadge();
        App.renderAll();
        App.renderLastBackupLabel();
        App.playChime();
        App.setSyncFeedback(`Connected & restored your backup from Gist (${new Date().toLocaleTimeString()})!`);
        return;
      }
    }

    // Local has newer real progress than remote (or Gist file didn't exist yet) -> push local safely
    localStorage.setItem(App.STORAGE_KEY, JSON.stringify(App.state));
    App.updateSyncBadge();
    await App.pushGistSyncNow();
  } catch (e) {
    App.setSyncFeedback(`Gist connection failed: ${e.message}`, true);
  }
};

App.disconnectGistSync = function () {
  App.state.gistToken = '';
  App.state.gistId = '';
  App.saveState();
  App.updateSyncBadge();
  App.renderLastBackupLabel();
  if (App.renderBanners) App.renderBanners();
  const gt = document.getElementById('gistTokenInput');
  if (gt) gt.value = '';
  const gi = document.getElementById('gistIdInput');
  if (gi) gi.value = '';
  App.setSyncFeedback('Disconnected GitHub Gist auto-backup.');
};

App.pushCloudSyncDebounced = function () {
  if (!App.hasCloudSync()) return;
  clearTimeout(App._syncDebounce);
  App._syncDebounce = setTimeout(() => {
    if (App.state.gistToken && App.state.gistId) App.pushGistSyncNow();
  }, 1400);
};

App.pushGistSyncNow = async function () {
  if (!App.state.gistToken || !App.state.gistId) return;
  try {
    const res = await fetch(`https://api.github.com/gists/${encodeURIComponent(App.state.gistId)}`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${App.state.gistToken}`,
        Accept: 'application/vnd.github+json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        files: {
          [App.GIST_FILENAME]: {
            content: JSON.stringify({ version: 2, updatedAt: App.state.updatedAt || Date.now(), state: App.getExportableState() })
          }
        }
      })
    });
    if (!res.ok) throw new Error(`GitHub HTTP ${res.status}`);
    App.markBackedUpNow();
    App.setSyncFeedback(`Auto-saved to private Gist (${new Date().toLocaleTimeString()}).`);
  } catch (e) {
    App.setSyncFeedback(`Gist save failed: ${e.message}`, true);
  }
};

App.pullGistSyncNow = async function (isAutoPull = false) {
  const token = isAutoPull
    ? (App.state.gistToken || '')
    : ((document.getElementById('gistTokenInput')?.value || '').trim() || App.state.gistToken || '');
  const gistId = isAutoPull
    ? (App.state.gistId || '')
    : ((document.getElementById('gistIdInput')?.value || '').trim() || App.state.gistId || '');
  if (!token || !gistId) {
    if (!isAutoPull) App.setSyncFeedback('Enter your GitHub Token & Gist ID first.', true);
    return;
  }
  try {
    const res = await fetch(`https://api.github.com/gists/${encodeURIComponent(gistId)}`, {
      method: 'GET',
      cache: 'no-store',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json'
      }
    });
    if (!res.ok) throw new Error(`GitHub HTTP ${res.status}`);
    const gist = await res.json();
    const file = gist.files && gist.files[App.GIST_FILENAME];
    if (!file || !file.content) throw new Error('Backup file missing in Gist');
    const remote = JSON.parse(file.content);
    const remoteState = remote.state || remote;
    const localTs = Number(App.state.updatedAt || 0);
    const remoteTs = Number(remote.updatedAt || remoteState.updatedAt || 0);
    const localEmpty = !App.hasMeaningfulLocalData();

    // On automatic reload pull, skip if remote is not strictly newer (avoids wiping notes or disrupting UI)
    if (isAutoPull && localTs && remoteTs && remoteTs <= localTs) return;
    if (!isAutoPull && !localEmpty && localTs && remoteTs && remoteTs < localTs) {
      App.setSyncFeedback('Local progress is newer; kept local data.');
      return;
    }

    const clean = App.sanitizeImportedState(remoteState);
    App.state = {
      ...clean,
      gistToken: token,
      gistId: gistId,
      updatedAt: remoteTs || Date.now(),
      lastBackupAt: Date.now()
    };
    App.syncWeekStartIfClean();
    localStorage.setItem(App.STORAGE_KEY, JSON.stringify(App.state));
    App.applyTheme();
    App.syncAudioControlsUI();
    App.updatePresetsForLevel();
    App.updateSyncBadge();
    App.renderAll();
    App.renderLastBackupLabel();
    if (!isAutoPull) App.setSyncFeedback(`Restored latest progress from Gist (${new Date().toLocaleTimeString()})!`);
  } catch (e) {
    if (!isAutoPull) App.setSyncFeedback(`Gist restore failed: ${e.message}`, true);
  }
};
