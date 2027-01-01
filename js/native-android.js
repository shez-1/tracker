// Progressive-enhancement bridge for Capacitor Android APK (no-op in normal web browsers)
// Unlocks exact OS-level background AlarmManager notifications (works behind fullscreen YouTube & locked screen),
// native Android Text-to-Speech, Pixel swipe-back, daily workout reminders, and water reminders with snooze actions.
window.App = window.App || {};

App.NATIVE_ALERT_CHANNEL = 'fitness_timer_alerts';
App.NATIVE_WORKOUT_CHANNEL = 'fitness_workout_reminders';
App.NATIVE_WATER_CHANNEL = 'fitness_water_reminders_v2';
App.NATIVE_ALERT_IDS = [101, 102, 103];
App.WORKOUT_REMINDER_IDS = Array.from({ length: 20 }, (_, i) => 200 + i);
App.WORKOUT_SNOOZE_ID = 220;
App.WATER_REMINDER_IDS = Array.from({ length: 60 }, (_, i) => 300 + i);
App.WATER_SNOOZE_ID = 360;
App._nativeNotifyGranted = false;
App._nativeListenersBound = false;

App.isNativeAndroid = function () {
  try {
    return !!(window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform());
  } catch (e) {
    return false;
  }
};

App.getNativePlugin = function (name) {
  try {
    return (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins[name]) || null;
  } catch (e) {
    return null;
  }
};

App.parseHHMM = function (str) {
  if (typeof str !== 'string') return null;
  const m = str.match(/^([01]\d|2[0-3]):([0-5]\d)$/);
  if (!m) return null;
  return { hour: parseInt(m[1], 10), minute: parseInt(m[2], 10) };
};

App.registerNativeActionTypes = async function () {
  if (!App.isNativeAndroid()) return;
  const LN = App.getNativePlugin('LocalNotifications');
  if (!LN || !LN.registerActionTypes) return;
  const cupMl = (App.state && App.state.waterCupMl) || 200;
  try {
    await LN.registerActionTypes({
      types: [
        {
          id: 'WORKOUT_REMINDER',
          actions: [
            { id: 'workout_snooze_30', title: 'In 30m' },
            { id: 'workout_snooze_60', title: 'In 1h' },
            { id: 'workout_snooze_120', title: 'In 2h' }
          ]
        },
        {
          id: 'WATER_REMINDER',
          actions: [
            { id: 'water_log_cup', title: `+${cupMl}ml` },
            { id: 'water_snooze_30', title: 'In 30m' }
          ]
        }
      ]
    });
  } catch (e) {}
};

App.initNativeAndroid = async function () {
  if (!App.isNativeAndroid()) return;

  // Pixel hardware swipe-back: close any open modal, dropdown, or Workout Player before minimizing
  const capPlugin = App.getNativePlugin('App');
  if (capPlugin && capPlugin.addListener && !App._nativeListenersBound) {
    try {
      capPlugin.addListener('backButton', () => {
        if (App.closeTopOpenOverlay && App.closeTopOpenOverlay()) return;
        if (capPlugin.minimizeApp) capPlugin.minimizeApp();
        else if (capPlugin.exitApp) capPlugin.exitApp();
      });
    } catch (e) {}
  }

  const LN = App.getNativePlugin('LocalNotifications');
  if (!LN) return;
  try {
    // Register notification action listener FIRST so cold-start taps (+200ml / In 30m) are never missed
    if (LN.addListener && !App._nativeListenersBound) {
      App._nativeListenersBound = true;
      LN.addListener('localNotificationActionPerformed', ev => {
        const actionId = ev && ev.actionId;
        const notif = (ev && ev.notification) || {};
        const extra = notif.extra || {};
        const nid = Number(notif.id) || 0;

        if (actionId === 'workout_snooze_30') {
          App.snoozeWorkoutReminder(30);
        } else if (actionId === 'workout_snooze_60') {
          App.snoozeWorkoutReminder(60);
        } else if (actionId === 'workout_snooze_120') {
          App.snoozeWorkoutReminder(120);
        } else if (actionId === 'water_log_cup') {
          if (App.addWaterCup) App.addWaterCup(true);
        } else if (actionId === 'water_snooze_30') {
          App.snoozeWaterReminder(30);
        } else if (actionId === 'tap') {
          if (extra.kind === 'workout' || (nid >= 200 && nid <= 220)) {
            if (App.showReminderSnoozeBanner) App.showReminderSnoozeBanner();
          }
        }
      });
    }

    if (LN.createChannel) {
      await LN.createChannel({
        id: App.NATIVE_ALERT_CHANNEL,
        name: 'Workout Timer Alerts',
        description: 'Halfway, 1-minute warning, and Time\'s Up alerts (works over YouTube)',
        importance: 5,
        visibility: 1,
        vibration: true
      });
      await LN.createChannel({
        id: App.NATIVE_WORKOUT_CHANNEL,
        name: 'Daily Workout Reminders',
        description: 'Scheduled daily workout nudges with quick snooze buttons',
        importance: 4,
        visibility: 1,
        vibration: true
      });
      await LN.createChannel({
        id: App.NATIVE_WATER_CHANNEL,
        name: 'Water Reminders',
        description: 'Heads-up hydration reminders during your active hours',
        importance: 4,
        visibility: 1,
        vibration: true
      });
    }

    await App.registerNativeActionTypes();

    const perm = await LN.checkPermissions();
    App._nativeNotifyGranted = perm && perm.display === 'granted';
    if (App.updateNotifyButtonUI) App.updateNotifyButtonUI();
    if (App._nativeNotifyGranted) {
      await App.syncNativeReminders(false);
    }
  } catch (e) {}
};

App.nativeRequestNotifyPermission = async function () {
  const LN = App.getNativePlugin('LocalNotifications');
  if (!LN) return false;
  try {
    const res = await LN.requestPermissions();
    App._nativeNotifyGranted = res && res.display === 'granted';
    if (App.updateNotifyButtonUI) App.updateNotifyButtonUI();
    if (App._nativeNotifyGranted) {
      await LN.schedule({
        notifications: [{
          id: 109,
          title: 'Workout Alerts Ready ✓',
          body: 'Timer alerts, daily workout reminders & water pings are ready!',
          channelId: App.NATIVE_ALERT_CHANNEL,
          schedule: { at: new Date(Date.now() + 800), allowWhileIdle: true }
        }]
      });
      await App.syncNativeReminders(false);
      if (App.showToast) App.showToast('Native Android background alerts ON ✓');
    } else if (App.showToast) {
      App.showToast('Allow Notifications in Android App Settings for reminders.');
    }
    return App._nativeNotifyGranted;
  } catch (e) {
    return false;
  }
};

App.cancelNativeTimerAlerts = async function () {
  if (!App.isNativeAndroid()) return;
  const LN = App.getNativePlugin('LocalNotifications');
  if (!LN) return;
  try {
    await LN.cancel({ notifications: App.NATIVE_ALERT_IDS.map(id => ({ id })) });
  } catch (e) {}
};

// Schedules exact Android AlarmManager notifications for Halfway, 1 Minute Left, and Time's Up
App.scheduleNativeTimerAlerts = async function (label, remSec, includeHalfway = true) {
  if (!App.isNativeAndroid()) return;
  const LN = App.getNativePlugin('LocalNotifications');
  if (!LN) return;
  await App.cancelNativeTimerAlerts();

  const sec = Math.floor(Number(remSec) || 0);
  if (sec < 5) return;

  try {
    let perm = await LN.checkPermissions();
    if (!perm || perm.display !== 'granted') {
      perm = await LN.requestPermissions();
    }
    App._nativeNotifyGranted = !!(perm && perm.display === 'granted');
    if (App.updateNotifyButtonUI) App.updateNotifyButtonUI();
    if (!App._nativeNotifyGranted) return;

    const now = Date.now();
    const cleanLabel = String(label || 'Workout Timer').replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '').trim();
    const batch = [];

    // 1. Halfway alert (for blocks >= 2 min)
    if (includeHalfway && sec >= 120) {
      const halfSec = Math.floor(sec / 2);
      const halfMinLeft = Math.round((sec - halfSec) / 60);
      batch.push({
        id: 101,
        title: 'Halfway There!',
        body: `${cleanLabel} • ${halfMinLeft >= 2 ? `${halfMinLeft} min left` : 'Halfway done!'}`,
        channelId: App.NATIVE_ALERT_CHANNEL,
        schedule: { at: new Date(now + halfSec * 1000), allowWhileIdle: true }
      });
    }

    // 2. 1-Minute Left alert (for blocks >= 90s)
    if (sec >= 90) {
      batch.push({
        id: 102,
        title: '1 Minute Left!',
        body: `${cleanLabel} — final minute, finish strong!`,
        channelId: App.NATIVE_ALERT_CHANNEL,
        schedule: { at: new Date(now + (sec - 60) * 1000), allowWhileIdle: true }
      });
    }

    // 3. Time's Up! alert
    batch.push({
      id: 103,
      title: "Time's Up! 🎉",
      body: `${cleanLabel} complete — great work!`,
      channelId: App.NATIVE_ALERT_CHANNEL,
      schedule: { at: new Date(now + sec * 1000), allowWhileIdle: true }
    });

    await LN.schedule({ notifications: batch });
  } catch (e) {}
};

// Schedules 7-day Workout Reminders (with smart skip & per-day overrides) and Today+Tomorrow Water Reminders
App.syncNativeReminders = async function (requestPermIfMissing = false) {
  if (!App.isNativeAndroid() || !App.state || !App.state.reminders) return;
  const LN = App.getNativePlugin('LocalNotifications');
  if (!LN) return;

  const rem = App.state.reminders;
  const todayIso = App.getIsoDate();
  const todayName = App.getTodayDayName();
  const hasTodayBoost = Array.isArray(App.state.setHistory) && App.state.setHistory.some(s => s && !s.isPrivate && s.date === todayIso);
  const todayStarted = hasTodayBoost || (App.getDayCompletion ? App.getDayCompletion(todayName).anySetDone : false);
  const snoozedToday = rem.workoutSnoozedDate === todayIso;
  const todayOff = !!(App.getDayStatusForDate && App.getDayStatusForDate(todayIso));
  const goalMl = App.state.waterGoalMl || 1000;
  const todayMl = App.getTodayWaterMl ? App.getTodayWaterMl() : 0;

  const cancelIds = [...App.WORKOUT_REMINDER_IDS, ...App.WATER_REMINDER_IDS];
  if (!rem.workoutEnabled || todayStarted || snoozedToday || todayOff) cancelIds.push(App.WORKOUT_SNOOZE_ID);
  if (!rem.waterEnabled || todayMl >= goalMl) cancelIds.push(App.WATER_SNOOZE_ID);

  try {
    await LN.cancel({ notifications: cancelIds.map(id => ({ id })) });
  } catch (e) {}

  if (!rem.workoutEnabled && !rem.waterEnabled) return;

  try {
    let perm = await LN.checkPermissions();
    if ((!perm || perm.display !== 'granted') && requestPermIfMissing) {
      perm = await LN.requestPermissions();
    }
    App._nativeNotifyGranted = !!(perm && perm.display === 'granted');
    if (App.updateNotifyButtonUI) App.updateNotifyButtonUI();
    if (!App._nativeNotifyGranted) return;

    await App.registerNativeActionTypes();

    const now = Date.now();
    const todayDate = new Date();
    const dayMap = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const batch = [];

    // Active window helper: Work mode starts at 10:00 Mon-Fri and 13:00 Sat-Sun; Holiday mode starts at 13:00 every day
    const getActiveWindowForDay = dayName => {
      const isWeekend = dayName === 'Sat' || dayName === 'Sun';
      const useHolidayStart = rem.scheduleMode === 'holiday' || isWeekend;
      const startStr = useHolidayStart ? (rem.holidayStartTime || '13:00') : (rem.workStartTime || '10:00');
      const endStr = rem.endTime || '21:00';
      const sp = App.parseHHMM(startStr) || { hour: useHolidayStart ? 13 : 10, minute: 0 };
      const ep = App.parseHHMM(endStr) || { hour: 21, minute: 0 };
      const startMins = sp.hour * 60 + sp.minute;
      const endMins = Math.max(startMins, ep.hour * 60 + ep.minute);
      return { startMins, endMins };
    };

    // 1. Daily Workout Reminders (next 7 days, up to 2 times per day, smart skip if started, snoozed, or marked Sick/Rest)
    if (rem.workoutEnabled) {
      for (let offset = 0; offset < 7; offset++) {
        if (offset === 0 && (todayStarted || snoozedToday || todayOff)) continue; // Smart skip: already worked out, snoozed, or marked Sick/Rest today!

        const targetDate = new Date(todayDate.getFullYear(), todayDate.getMonth(), todayDate.getDate() + offset);
        const targetIso = App.getIsoDate(targetDate);
        if (offset > 0 && App.getDayStatusForDate && App.getDayStatusForDate(targetIso)) continue; // Skip pre-marked Sick/Rest days too!
        const dayName = dayMap[targetDate.getDay()];
        const override = rem.perDayTimes && rem.perDayTimes[dayName];
        if (override === 'off') continue;

        const { startMins } = getActiveWindowForDay(dayName);
        const slots = [];
        const mainStr = override || rem.defaultTime1 || '13:00';
        const mainParsed = App.parseHHMM(mainStr);
        if (mainParsed) {
          // Respect active start hour unless user explicitly set a per-day override
          const mainMins = mainParsed.hour * 60 + mainParsed.minute;
          const effMins = (!override && mainMins < startMins) ? startMins : mainMins;
          slots.push({ hour: Math.floor(effMins / 60), minute: effMins % 60 });
        }

        if (rem.defaultTime2) {
          const bkParsed = App.parseHHMM(rem.defaultTime2);
          if (bkParsed) {
            const bkMins = bkParsed.hour * 60 + bkParsed.minute;
            if (bkMins >= startMins && (!slots[0] || bkParsed.hour !== slots[0].hour || bkParsed.minute !== slots[0].minute)) {
              slots.push(bkParsed);
            }
          }
        }

        // Privacy-safe focus label (never expose private focus name on lock screen)
        const cfg = App.getDayConfig ? App.getDayConfig(dayName) : null;
        const isPrivFocus = cfg && cfg.focus && cfg.focus.privateModule;
        const estMin = App.estimateDayMinutes ? App.estimateDayMinutes(dayName) : 15;
        const focusBody = (cfg && !isPrivFocus)
          ? `${dayName} • ${cfg.focus.name} (~${estMin} min)`
          : `${dayName} • Time for your home workout!`;

        slots.forEach((slot, sIdx) => {
          const fireAt = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate(), slot.hour, slot.minute, 0);
          if (fireAt.getTime() <= now + 5000) return;
          batch.push({
            id: 200 + offset * 2 + sIdx,
            title: sIdx === 0 ? 'Time to Move 💪' : 'Quick Evening Check-In 💪',
            body: sIdx === 0 ? focusBody : `Still time for ${focusBody} — or tap In 30m / 1h to snooze.`,
            channelId: App.NATIVE_WORKOUT_CHANNEL,
            actionTypeId: 'WORKOUT_REMINDER',
            extra: { kind: 'workout', day: dayName },
            schedule: { at: fireAt, allowWhileIdle: true }
          });
        });
      }
    }

    // 2. Water Reminders (next 5 days inside Work/Holiday active hours; smart stop once daily goal is hit)
    if (rem.waterEnabled) {
      const stepMins = Math.max(60, Number(rem.waterIntervalMin) || 120);
      const cupMl = App.state.waterCupMl || 200;

      let wIdx = 0;
      for (let offset = 0; offset < 5 && wIdx < 58; offset++) {
        if (offset === 0 && todayMl >= goalMl) continue; // Smart stop: daily water goal already reached!
        const targetDate = new Date(todayDate.getFullYear(), todayDate.getMonth(), todayDate.getDate() + offset);
        const dayName = dayMap[targetDate.getDay()];
        const { startMins, endMins } = getActiveWindowForDay(dayName);
        for (let m = startMins; m <= endMins && wIdx < 58; m += stepMins) {
          const fireAt = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate(), Math.floor(m / 60), m % 60, 0);
          if (fireAt.getTime() <= now + 5000) continue;
          const bodyTxt = offset === 0
            ? (todayMl > 0 ? `${todayMl} / ${goalMl} ml so far — grab ${cupMl} ml!` : `0 / ${goalMl} ml so far — start with ${cupMl} ml!`)
            : `Take ~10 sips (${cupMl} ml) toward your ${goalMl} ml goal!`;
          batch.push({
            id: 300 + wIdx,
            title: 'Drink Some Water 💧',
            body: bodyTxt,
            channelId: App.NATIVE_WATER_CHANNEL,
            actionTypeId: 'WATER_REMINDER',
            extra: { kind: 'water' },
            schedule: { at: fireAt, allowWhileIdle: true }
          });
          wIdx++;
        }
      }
    }

    if (batch.length) {
      await LN.schedule({ notifications: batch });
    }
  } catch (e) {}
};

// Snooze workout reminder for X minutes, 'tonight' (8:00 PM), or 'tomorrow'
App.snoozeWorkoutReminder = async function (option) {
  if (!App.isNativeAndroid()) {
    if (App.hideReminderSnoozeBanner) App.hideReminderSnoozeBanner();
    if (App.showToast) App.showToast('Reminder snooze works in the Android app.');
    return;
  }
  if (option === 'tomorrow') {
    if (App.state && App.state.reminders) {
      App.state.reminders.workoutSnoozedDate = App.getIsoDate();
      App.saveState();
    }
    await App.syncNativeReminders(false);
    if (App.hideReminderSnoozeBanner) App.hideReminderSnoozeBanner();
    if (App.showToast) App.showToast('Skipped for today — next reminder tomorrow ✓');
    return;
  }

  let fireAt = null;
  let label = '';
  if (option === 'tonight') {
    const d = new Date();
    d.setHours(20, 0, 0, 0);
    if (d.getTime() <= Date.now() + 15 * 60000) {
      fireAt = new Date(Date.now() + 30 * 60000);
      label = 'in 30 min';
    } else {
      fireAt = d;
      label = 'at 8:00 PM';
    }
  } else {
    const mins = Math.max(5, Number(option) || 30);
    fireAt = new Date(Date.now() + mins * 60000);
    label = mins >= 60 ? `in ${mins / 60}h` : `in ${mins} min`;
  }

  if (App.isNativeAndroid()) {
    const LN = App.getNativePlugin('LocalNotifications');
    if (LN) {
      try {
        let perm = await LN.checkPermissions();
        if (!perm || perm.display !== 'granted') perm = await LN.requestPermissions();
        if (perm && perm.display === 'granted') {
          await App.registerNativeActionTypes();
          await LN.cancel({ notifications: [{ id: App.WORKOUT_SNOOZE_ID }] });
          await LN.schedule({
            notifications: [{
              id: App.WORKOUT_SNOOZE_ID,
              title: 'Workout Reminder 💪',
              body: 'Ready to knock out a quick move now?',
              channelId: App.NATIVE_WORKOUT_CHANNEL,
              actionTypeId: 'WORKOUT_REMINDER',
              extra: { kind: 'workout' },
              schedule: { at: fireAt, allowWhileIdle: true }
            }]
          });
        }
      } catch (e) {}
    }
  }

  if (App.hideReminderSnoozeBanner) App.hideReminderSnoozeBanner();
  if (App.showToast) App.showToast(`Snoozed — I'll remind you ${label} ✓`);
};

App.snoozeWaterReminder = async function (mins = 30) {
  const m = Math.max(5, Number(mins) || 30);
  const fireAt = new Date(Date.now() + m * 60000);
  const cupMl = (App.state && App.state.waterCupMl) || 200;
  if (App.isNativeAndroid()) {
    const LN = App.getNativePlugin('LocalNotifications');
    if (LN) {
      try {
        await App.registerNativeActionTypes();
        await LN.cancel({ notifications: [{ id: App.WATER_SNOOZE_ID }] });
        await LN.schedule({
          notifications: [{
            id: App.WATER_SNOOZE_ID,
            title: 'Water Reminder 💧',
            body: `Quick reminder to drink ${cupMl} ml!`,
            channelId: App.NATIVE_WATER_CHANNEL,
            actionTypeId: 'WATER_REMINDER',
            extra: { kind: 'water' },
            schedule: { at: fireAt, allowWhileIdle: true }
          }]
        });
      } catch (e) {}
    }
  }
  if (App.showToast) App.showToast(`Water reminder snoozed ${m} min 💧`);
};

// Native Android Music Ducking (AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK via AudioDuckPlugin)
// Gently dips Spotify / YouTube Music during voice cues & chimes, then restores volume automatically
App._unduckTimer = null;

App.nativeDuckAudio = function (durationMs = 2500) {
  if (!App.isNativeAndroid()) return;
  const AD = App.getNativePlugin('AudioDuck');
  if (!AD || !AD.duck) return;
  clearTimeout(App._unduckTimer);
  App._unduckTimer = null;
  try {
    AD.duck({ durationMs: Math.max(200, Math.min(12000, Math.round(durationMs))) }).catch(() => {});
  } catch (e) {}
};

App.nativeUnduckAudio = function (delayMs = 0) {
  if (!App.isNativeAndroid()) return;
  const AD = App.getNativePlugin('AudioDuck');
  if (!AD || !AD.unduck) return;
  clearTimeout(App._unduckTimer);
  const run = () => {
    App._unduckTimer = null;
    try { AD.unduck().catch(() => {}); } catch (e) {}
  };
  if (delayMs > 0) App._unduckTimer = setTimeout(run, delayMs);
  else run();
};

// Native Android Text-to-Speech (prefers AudioDuck.speak with +9 dB LoudnessEnhancer tied to Volume Slider, with seamless fallback)
App._nativeSpeakSeq = 0;

App.nativeSpeak = function (cleanText, volume = 1, interrupt = true) {
  const AD = App.getNativePlugin('AudioDuck');
  const TTS = App.getNativePlugin('TextToSpeech');
  if (!AD && !TTS) return false;
  try {
    const seq = ++App._nativeSpeakSeq;
    const volPct = Math.max(0, Math.min(100, Math.round(volume * 100)));
    // 0-70% -> normal volume (0.08..1.0, +0 dB); 71-100% -> 1.0 + smooth +0..+9 dB LoudnessEnhancer boost
    const playerVol = volPct <= 70 ? Math.max(0.08, volPct / 70) : 1.0;
    const boostMb = volPct > 70 ? Math.round(((volPct - 70) / 30) * 900) : 0;
    const estMs = Math.max(1600, Math.min(10000, String(cleanText || '').length * 85 + 800));

    const runFallbackTts = () => {
      if (seq !== App._nativeSpeakSeq || !TTS) return;
      const runSpeak = () => {
        if (seq !== App._nativeSpeakSeq) return;
        App.nativeDuckAudio(estMs);
        TTS.speak({
          text: cleanText,
          lang: 'en-US',
          rate: 1.03,
          pitch: 1.0,
          volume: Math.max(0.1, Math.min(1, volume)),
          category: 'playback',
          queueStrategy: interrupt ? 0 : 1
        }).catch(() => {}).finally(() => {
          if (seq === App._nativeSpeakSeq) App.nativeUnduckAudio(120);
        });
      };
      if (interrupt && TTS.stop) TTS.stop().catch(() => {}).finally(runSpeak);
      else runSpeak();
    };

    if (AD && typeof AD.speak === 'function') {
      AD.speak({
        text: cleanText,
        rate: 1.03,
        volume: playerVol,
        boostMb,
        interrupt: !!interrupt
      }).then(res => {
        if (!res || res.ok === false) runFallbackTts();
      }).catch(() => {
        runFallbackTts();
      });
      return true;
    }

    runFallbackTts();
    return true;
  } catch (e) {
    return false;
  }
};

App.nativeStopSpeak = function () {
  App._nativeSpeakSeq++;
  const AD = App.getNativePlugin('AudioDuck');
  if (AD && typeof AD.stopSpeak === 'function') {
    try { AD.stopSpeak().catch(() => {}); } catch (e) {}
  }
  const TTS = App.getNativePlugin('TextToSpeech');
  if (TTS && TTS.stop) {
    try { TTS.stop().catch(() => {}); } catch (e) {}
  }
  App.nativeUnduckAudio(0);
};
