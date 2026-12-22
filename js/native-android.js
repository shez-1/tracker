// Progressive-enhancement bridge for Capacitor Android APK (no-op in normal web browsers)
// Unlocks exact OS-level background AlarmManager notifications (works behind fullscreen YouTube & locked screen)
// and native Android Text-to-Speech inside the APK.
window.App = window.App || {};

App.NATIVE_ALERT_CHANNEL = 'fitness_timer_alerts';
App.NATIVE_ALERT_IDS = [101, 102, 103];
App._nativeNotifyGranted = false;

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

App.initNativeAndroid = async function () {
  if (!App.isNativeAndroid()) return;

  // Pixel hardware swipe-back: close any open modal, dropdown, or Workout Player before minimizing
  const capPlugin = App.getNativePlugin('App');
  if (capPlugin && capPlugin.addListener) {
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
    // High-importance heads-up channel with Pixel sound + vibration (Android 8+)
    if (LN.createChannel) {
      await LN.createChannel({
        id: App.NATIVE_ALERT_CHANNEL,
        name: 'Workout Timer Alerts',
        description: 'Halfway, 1-minute warning, and Time\'s Up alerts (works over YouTube)',
        importance: 5,
        visibility: 1,
        vibration: true
      });
    }
    const perm = await LN.checkPermissions();
    App._nativeNotifyGranted = perm && perm.display === 'granted';
    if (App.updateNotifyButtonUI) App.updateNotifyButtonUI();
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
          body: 'Halfway, 1 min left & Time\'s Up will now alert you even over fullscreen YouTube!',
          channelId: App.NATIVE_ALERT_CHANNEL,
          schedule: { at: new Date(Date.now() + 800), allowWhileIdle: true }
        }]
      });
      if (App.showToast) App.showToast('Native Android background alerts ON ✓');
    } else if (App.showToast) {
      App.showToast('Allow Notifications in Android App Settings for background alerts.');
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

// Native Android Text-to-Speech (crisper and more reliable than WebView speechSynthesis)
App.nativeSpeak = function (cleanText, volume = 1, interrupt = true) {
  const TTS = App.getNativePlugin('TextToSpeech');
  if (!TTS) return false;
  try {
    const runSpeak = () => {
      TTS.speak({
        text: cleanText,
        lang: 'en-US',
        rate: 1.03,
        pitch: 1.0,
        volume: Math.max(0.1, Math.min(1, volume)),
        category: 'playback'
      }).catch(() => {});
    };
    if (interrupt && TTS.stop) {
      TTS.stop().catch(() => {}).finally(runSpeak);
    } else {
      runSpeak();
    }
    return true;
  } catch (e) {
    return false;
  }
};

App.nativeStopSpeak = function () {
  const TTS = App.getNativePlugin('TextToSpeech');
  if (TTS && TTS.stop) {
    try { TTS.stop().catch(() => {}); } catch (e) {}
  }
};
