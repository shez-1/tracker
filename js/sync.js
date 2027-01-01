// Phone Share Sheet Backup (Google Drive / Files), JSON Export/Import & Private GitHub Gist Auto-Backup
window.App = window.App || {};

App._syncDebounce = null;
App._syncDirty = false;
App._lastSyncFailed = false;
App._lastAutoPullMs = 0;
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
  const muted = !!App.state.muted;
  const icon = muted ? '🔇' : '🔊';
  const mute = document.getElementById('muteToggleText');
  if (mute) mute.textContent = icon;
  const gMute = document.getElementById('guidedMuteBtn');
  if (gMute) {
    gMute.textContent = icon;
    gMute.className = `px-2 py-1 rounded-lg text-xs font-semibold transition ${
      muted ? 'bg-rose-500/15 text-rose-500 border border-rose-500/30' : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-200'
    }`;
  }
  const hMute = document.getElementById('headerMuteBtn');
  if (hMute) {
    hMute.textContent = icon;
    hMute.className = `flex items-center justify-center border px-2.5 py-1.5 rounded-xl text-xs font-semibold transition shadow-sm ${
      muted
        ? 'bg-rose-500/15 border-rose-500/35 text-rose-600 dark:text-rose-400'
        : 'bg-white dark:bg-stone-900 hover:bg-stone-50 dark:hover:bg-stone-800 border-stone-200 dark:border-stone-800 text-stone-700 dark:text-stone-200'
    }`;
  }
  const voice = document.getElementById('voiceCoachToggle');
  if (voice) voice.checked = App.state.voiceEnabled !== false;
  if (App.updateNotifyButtonUI) App.updateNotifyButtonUI();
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
  const filename = `fitness-tracker-backup-${App.getIsoDate()}.json`;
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
        App.setSyncFeedback('Backup shared to your device / Drive ✓');
        if (App.showToast) App.showToast('Backup saved ✓');
        if (App.hapticTap) App.hapticTap(true);
        return;
      }
    }
  } catch (err) {
    if (err && err.name === 'AbortError') return; // User closed share sheet
  }
  // Android WebView blocks blob downloads — copy JSON cleanly to clipboard as honest fallback
  if (App.isNativeAndroid && App.isNativeAndroid()) {
    try {
      const jsonStr = JSON.stringify(App.getExportableState(), null, 2);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(jsonStr);
        App.markBackedUpNow();
        App.setSyncFeedback('Backup JSON copied to clipboard (or use GitHub Gist auto-backup below) ✓');
        if (App.showToast) App.showToast('Backup JSON copied to clipboard ✓');
        if (App.hapticTap) App.hapticTap(true);
        return;
      }
    } catch (e) {}
    App.setSyncFeedback('Use GitHub Gist auto-backup below for automatic Android backups.', true);
    return;
  }
  // Desktop / standard browser fallback: direct .json download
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
      App.syncWeekStartIfClean();
      if (App.performNewDayRolloverIfNeeded) App.performNewDayRolloverIfNeeded();
      App.saveState();
      App.applyTheme();
      App.syncAudioControlsUI();
      App.renderAll();
      if (App.syncNativeReminders) App.syncNativeReminders(false);
      App.renderLastBackupLabel();
      if (App.hapticTap) App.hapticTap(true);
      App.setSyncFeedback('Backup restored successfully!');
      if (App.showToast) App.showToast('Backup restored ✓');
    } catch (err) {
      App.setSyncFeedback(`Restore failed: ${err.message}`, true);
    } finally {
      e.target.value = '';
    }
  };
  reader.readAsText(file);
};

App.hasCloudSync = function () {
  return !!(App.state.gistToken && App.state.gistId);
};

App.hasUnsyncedLocalChanges = function () {
  if (!App.hasCloudSync()) return false;
  if (App._syncDirty) return true;
  const upd = Number(App.state.updatedAt) || 0;
  const bak = Number(App.state.lastBackupAt) || 0;
  return upd > 0 && upd > bak;
};

App.renderOfflineSyncBanner = function () {
  const banner = document.getElementById('offlineSyncBanner');
  if (!banner) return;
  const txt = document.getElementById('offlineSyncText');
  const retryBtn = document.getElementById('offlineSyncRetryBtn');
  const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
  if (isOffline) {
    if (txt) txt.textContent = '📴 Offline — saved locally, will sync when online';
    retryBtn?.classList.add('hidden');
    banner.classList.remove('hidden');
  } else if (App._lastSyncFailed && App.hasUnsyncedLocalChanges()) {
    if (txt) txt.textContent = '⚠️ Sync paused — saved locally';
    retryBtn?.classList.remove('hidden');
    banner.classList.remove('hidden');
  } else {
    banner.classList.add('hidden');
  }
};

App.updateSyncBadge = function (isSyncing = false) {
  const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
  const unsynced = App.hasUnsyncedLocalChanges();
  const dot = document.getElementById('syncStatusDot');
  if (dot) {
    dot.className = (!isOffline && App.hasCloudSync() && !App._lastSyncFailed && !unsynced)
      ? `w-2 h-2 rounded-full bg-emerald-400${isSyncing ? ' animate-pulse' : ''}`
      : 'w-2 h-2 rounded-full bg-amber-400';
  }
  const menuSync = document.getElementById('menuSyncStatus');
  if (menuSync) {
    if (isOffline) {
      menuSync.textContent = 'Offline';
    } else if (isSyncing) {
      menuSync.textContent = 'Syncing…';
    } else if (App.hasCloudSync() && App.state.lastBackupAt) {
      const t = new Date(App.state.lastBackupAt);
      const hhmm = `${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}`;
      menuSync.textContent = `Synced ${hhmm}`;
    } else {
      menuSync.textContent = '';
    }
  }
  App.renderOfflineSyncBanner();
};

App.openSyncModal = function () {
  const gt = document.getElementById('gistTokenInput');
  if (gt) gt.value = App.state.gistToken || '';
  const gi = document.getElementById('gistIdInput');
  if (gi) gi.value = App.state.gistId || '';
  App.renderLastBackupLabel();
  App.setSyncFeedback('');
  App.openModal('syncModal');
};

// ---------------- GITHUB GIST AUTO-BACKUP (Free, Private, Zero Server) ----------------
App.readGistFileContent = async function (file) {
  if (!file) return null;
  if (file.truncated && file.raw_url) {
    const rawRes = await fetch(file.raw_url, { cache: 'no-store' });
    if (rawRes.ok) return await rawRes.text();
  }
  return file.content || null;
};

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
      const nowTs = Date.now();
      App.state.updatedAt = nowTs;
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
              content: JSON.stringify({ version: 2, updatedAt: nowTs, state: App.getExportableState() })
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
      if (App.hapticTap) App.hapticTap(true);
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

    const gistContent = await App.readGistFileContent(file);
    if (gistContent) {
      const remote = JSON.parse(gistContent);
      const remoteState = remote.state || remote;
      const localTs = Number(App.state.updatedAt || 0);
      const remoteTs = Number(remote.updatedAt || remoteState.updatedAt || 0);
      const localEmpty = !App.hasMeaningfulLocalData();

      if (localEmpty || (remoteTs && remoteTs >= localTs)) {
        const clean = App.sanitizeImportedState(remoteState);
        App.state = {
          ...clean,
          activeDay: App.getTodayDayName(),
          readiness: clean.readiness === 'tired' ? 'tired' : 'fresh',
          gistToken: token,
          gistId: gistId,
          updatedAt: remoteTs || Date.now(),
          lastBackupAt: Date.now()
        };
        App.syncWeekStartIfClean();
        if (App.performNewDayRolloverIfNeeded) App.performNewDayRolloverIfNeeded();
        localStorage.setItem(App.STORAGE_KEY, JSON.stringify(App.state));
        App.applyTheme();
        App.syncAudioControlsUI();
        App.updateSyncBadge();
        App.renderAll();
        if (App.syncNativeReminders) App.syncNativeReminders(false);
        App.renderLastBackupLabel();
        if (App.hapticTap) App.hapticTap(true);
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
  App._syncDirty = true;
  clearTimeout(App._syncDebounce);
  App._syncDebounce = setTimeout(() => {
    if (App.state.gistToken && App.state.gistId) App.pushGistSyncNow(false);
  }, 1400);
};

// Immediately flush any pending cloud edit when closing or leaving the app (phone -> laptop seamless handoff)
App.flushCloudSyncIfDirty = function () {
  if (!App._syncDirty || !App.hasCloudSync()) return;
  clearTimeout(App._syncDebounce);
  App._syncDebounce = null;
  App.pushGistSyncNow(true);
};

App.pushGistSyncNow = async function (useKeepalive = false) {
  if (!App.state.gistToken || !App.state.gistId) return;
  App._syncDirty = false;
  clearTimeout(App._syncDebounce);
  App._syncDebounce = null;
  App.updateSyncBadge(true);
  try {
    const bodyStr = JSON.stringify({
      files: {
        [App.GIST_FILENAME]: {
          content: JSON.stringify({ version: 2, updatedAt: App.state.updatedAt || Date.now(), state: App.getExportableState() })
        }
      }
    });
    const safeKeepalive = !!useKeepalive && bodyStr.length < 60000;
    const res = await fetch(`https://api.github.com/gists/${encodeURIComponent(App.state.gistId)}`, {
      method: 'PATCH',
      keepalive: safeKeepalive,
      headers: {
        Authorization: `Bearer ${App.state.gistToken}`,
        Accept: 'application/vnd.github+json',
        'Content-Type': 'application/json'
      },
      body: bodyStr
    });
    if (!res.ok) throw new Error(`GitHub HTTP ${res.status}`);
    App._lastSyncFailed = false;
    App.markBackedUpNow();
    App.setSyncFeedback(`Auto-saved to private Gist (${new Date().toLocaleTimeString()}).`);
  } catch (e) {
    App._syncDirty = true;
    App._lastSyncFailed = true;
    App.setSyncFeedback(`Gist save failed: ${e.message}`, true);
  } finally {
    App.updateSyncBadge(false);
  }
};

// Auto-pull latest cloud state when switching back to a tab/app (5s cooldown avoids duplicate rapid fetches)
App.autoPullGistOnFocus = function () {
  if (!App.hasCloudSync()) return;
  if (Date.now() - App._lastAutoPullMs < 5000) return;
  if (App._syncDirty) {
    App.pushGistSyncNow(false);
    return;
  }
  App.pullGistSyncNow(true);
};

window.addEventListener('pagehide', () => {
  App.flushCloudSyncIfDirty();
});

window.addEventListener('offline', () => {
  App.updateSyncBadge(false);
});

window.addEventListener('online', async () => {
  App.updateSyncBadge(false);
  if (App.hasUnsyncedLocalChanges()) {
    await App.pushGistSyncNow(false);
    if (!App._lastSyncFailed && App.showToast) App.showToast('☁️ Synced offline changes ✓');
  } else if (App.hasCloudSync()) {
    App.pullGistSyncNow(true);
  }
});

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
  App._lastAutoPullMs = Date.now();
  App.updateSyncBadge(true);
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
    const gistContent = await App.readGistFileContent(file);
    if (!gistContent) throw new Error('Backup file missing in Gist');
    const remote = JSON.parse(gistContent);
    const remoteState = remote.state || remote;
    const localTs = Number(App.state.updatedAt || 0);
    const remoteTs = Number(remote.updatedAt || remoteState.updatedAt || 0);
    const localEmpty = !App.hasMeaningfulLocalData();

    // On automatic reload/focus pull, skip if remote is not strictly newer — and push local offline edits if newer than Gist!
    if (isAutoPull && localTs && remoteTs && remoteTs <= localTs) {
      if (App.hasUnsyncedLocalChanges() && localTs > remoteTs) {
        await App.pushGistSyncNow(false);
        if (!App._lastSyncFailed && App.showToast) App.showToast('☁️ Synced offline changes ✓');
      }
      return;
    }
    if (!isAutoPull && !localEmpty && localTs && remoteTs && remoteTs < localTs) {
      App.setSyncFeedback('Local progress is newer; kept local data.');
      return;
    }

    const clean = App.sanitizeImportedState(remoteState);
    App.state = {
      ...clean,
      activeDay: App.getTodayDayName(),
      readiness: clean.readiness === 'tired' ? 'tired' : 'fresh',
      gistToken: token,
      gistId: gistId,
      updatedAt: remoteTs || Date.now(),
      lastBackupAt: Date.now()
    };
    App.syncWeekStartIfClean();
    if (App.performNewDayRolloverIfNeeded) App.performNewDayRolloverIfNeeded();
    localStorage.setItem(App.STORAGE_KEY, JSON.stringify(App.state));
    App.applyTheme();
    App.syncAudioControlsUI();
    App.updateSyncBadge(false);
    App.renderAll();
    if (App.syncNativeReminders) App.syncNativeReminders(false);
    App.renderLastBackupLabel();
    if (isAutoPull) {
      if (App.showToast) App.showToast('☁️ Synced latest changes');
    } else {
      App.setSyncFeedback(`Restored latest progress from Gist (${new Date().toLocaleTimeString()})!`);
    }
  } catch (e) {
    if (!isAutoPull) App.setSyncFeedback(`Gist restore failed: ${e.message}`, true);
  } finally {
    App.updateSyncBadge(false);
  }
};
