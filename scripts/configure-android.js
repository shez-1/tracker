// Injects required Android 13+/14+/15+ permissions & dark Pixel status/navigation bar styling
const fs = require('fs');
const path = require('path');

const androidResDir = path.resolve(__dirname, '..', 'android', 'app', 'src', 'main');
const manifestPath = path.join(androidResDir, 'AndroidManifest.xml');
if (!fs.existsSync(manifestPath)) {
  console.error('AndroidManifest.xml not found at', manifestPath);
  process.exit(1);
}

let xml = fs.readFileSync(manifestPath, 'utf8');

const permissions = [
  'android.permission.POST_NOTIFICATIONS',
  'android.permission.SCHEDULE_EXACT_ALARM',
  'android.permission.USE_EXACT_ALARM',
  'android.permission.VIBRATE',
  'android.permission.WAKE_LOCK'
];

const toInsert = permissions
  .filter(p => !xml.includes(p))
  .map(p => `    <uses-permission android:name="${p}" />`)
  .join('\n');

if (toInsert) {
  xml = xml.replace('<application', `${toInsert}\n\n    <application`);
  fs.writeFileSync(manifestPath, xml, 'utf8');
  console.log('Added Android permissions to AndroidManifest.xml');
} else {
  console.log('Android permissions already present.');
}

// Style the Pixel top status bar & bottom gesture bar to match the app's #131514 dark surface
const stylesPath = path.join(androidResDir, 'res', 'values', 'styles.xml');
if (fs.existsSync(stylesPath)) {
  let styles = fs.readFileSync(stylesPath, 'utf8');
  if (!styles.includes('android:statusBarColor')) {
    styles = styles.replace(
      /(<style name="AppTheme\.NoActionBar"[^>]*>)/,
      `$1\n        <item name="android:statusBarColor">#131514</item>\n        <item name="android:navigationBarColor">#131514</item>\n        <item name="android:windowLightStatusBar">false</item>\n        <item name="android:windowBackground">#131514</item>`
    );
    fs.writeFileSync(stylesPath, styles, 'utf8');
    console.log('Configured dark status/navigation bar colors in styles.xml');
  }
}

// Custom dark #131514 + sage-green lightning bolt Android Adaptive Launcher Icon (API 26+)
// Uses unique resource names so Capacitor's default drawable-v24/ic_launcher_foreground.xml never overrides it
const resDir = path.join(androidResDir, 'res');
const valuesDir = path.join(resDir, 'values');
const drawableDir = path.join(resDir, 'drawable');
const anydpiDir = path.join(resDir, 'mipmap-anydpi-v26');
[valuesDir, drawableDir, anydpiDir].forEach(d => fs.mkdirSync(d, { recursive: true }));

const bgColorXml = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="ic_homefitness_bg">#131514</color>
</resources>
`;
fs.writeFileSync(path.join(valuesDir, 'ic_homefitness_colors.xml'), bgColorXml, 'utf8');

// VectorDrawable 108dp canvas with bolt safely centered inside the 66dp adaptive safe zone
const fgVectorXml = `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="#6F8E76"
        android:pathData="M57.5,24 L31,58.5 L51.5,58.5 L46.5,84 L77,47.5 L56.5,47.5 Z" />
</vector>
`;
fs.writeFileSync(path.join(drawableDir, 'ic_homefitness_fg.xml'), fgVectorXml, 'utf8');

const adaptiveIconXml = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_homefitness_bg" />
    <foreground android:drawable="@drawable/ic_homefitness_fg" />
    <monochrome android:drawable="@drawable/ic_homefitness_fg" />
</adaptive-icon>
`;
fs.writeFileSync(path.join(anydpiDir, 'ic_launcher.xml'), adaptiveIconXml, 'utf8');
fs.writeFileSync(path.join(anydpiDir, 'ic_launcher_round.xml'), adaptiveIconXml, 'utf8');
console.log('Generated custom dark + sage lightning adaptive Android launcher icon');

// Pure-white 24dp lightning bolt status-bar & notification smallIcon (tinted sage-green by Android)
const notifIconXml = `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="24dp"
    android:height="24dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#FFFFFF"
        android:pathData="M13,2 L4,14 H11 L9.5,22 L20,10 H13 Z" />
</vector>
`;
fs.writeFileSync(path.join(drawableDir, 'ic_stat_fitness.xml'), notifIconXml, 'utf8');
console.log('Generated custom lightning bolt notification smallIcon (ic_stat_fitness.xml)');

// Native AudioDuckPlugin: Music Ducking (AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK) + Boosted Voice Coach (+9 dB LoudnessEnhancer)
const javaPkgDir = path.join(androidResDir, 'java', 'com', 'shez', 'homefitnesstracker');
fs.mkdirSync(javaPkgDir, { recursive: true });

const audioDuckJava = `package com.shez.homefitnesstracker;

import android.content.Context;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.media.audiofx.LoudnessEnhancer;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.File;
import java.util.Locale;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

@CapacitorPlugin(name = "AudioDuck")
public class AudioDuckPlugin extends Plugin {
    private AudioManager audioManager;
    private AudioFocusRequest focusRequest;
    private final Handler handler = new Handler(Looper.getMainLooper());
    private Runnable autoReleaseRunnable;
    private final AudioManager.OnAudioFocusChangeListener focusChangeListener = focusChange -> {};

    private TextToSpeech tts;
    private volatile boolean ttsReady = false;
    private MediaPlayer activePlayer;
    private LoudnessEnhancer activeEnhancer;
    private File activeFile;
    private final AtomicInteger seqGen = new AtomicInteger(0);
    private volatile int latestSpeakSeq = 0;

    private static class PendingSpeak {
        final int seq;
        final File file;
        final float volume;
        final int boostMb;
        final PluginCall call;

        PendingSpeak(int seq, File file, float volume, int boostMb, PluginCall call) {
            this.seq = seq;
            this.file = file;
            this.volume = volume;
            this.boostMb = boostMb;
            this.call = call;
        }
    }

    private final ConcurrentHashMap<String, PendingSpeak> pendingMap = new ConcurrentHashMap<>();

    @Override
    public void load() {
        super.load();
        initTts();
    }

    private void initTts() {
        Context ctx = getContext();
        if (ctx == null || tts != null) return;
        try {
            tts = new TextToSpeech(ctx.getApplicationContext(), status -> {
                if (status == TextToSpeech.SUCCESS && tts != null) {
                    int r = tts.setLanguage(Locale.US);
                    if (r == TextToSpeech.LANG_MISSING_DATA || r == TextToSpeech.LANG_NOT_SUPPORTED) {
                        tts.setLanguage(Locale.getDefault());
                    }
                    tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                        @Override
                        public void onStart(String utteranceId) {}

                        @Override
                        public void onDone(String utteranceId) {
                            PendingSpeak p = pendingMap.remove(utteranceId);
                            if (p == null) return;
                            handler.post(() -> playSynthesizedFile(p));
                        }

                        @Override
                        public void onError(String utteranceId) {
                            PendingSpeak p = pendingMap.remove(utteranceId);
                            if (p == null) return;
                            safeDelete(p.file);
                            resolveSpeak(p.call, false);
                        }
                    });
                    ttsReady = true;
                }
            });
        } catch (Exception ignored) {}
    }

    private void resolveSpeak(PluginCall call, boolean ok) {
        if (call == null) return;
        try {
            JSObject out = new JSObject();
            out.put("ok", ok);
            call.resolve(out);
        } catch (Exception ignored) {}
    }

    private void safeDelete(File f) {
        if (f != null) {
            try { f.delete(); } catch (Exception ignored) {}
        }
    }

    private AudioManager getAudioManager() {
        if (audioManager == null && getContext() != null) {
            audioManager = (AudioManager) getContext().getSystemService(Context.AUDIO_SERVICE);
        }
        return audioManager;
    }

    private synchronized void requestDuckInternal(int durationMs) {
        AudioManager am = getAudioManager();
        if (am == null) return;
        if (durationMs < 200) durationMs = 200;
        if (durationMs > 12000) durationMs = 12000;
        try {
            if (autoReleaseRunnable != null) {
                handler.removeCallbacks(autoReleaseRunnable);
            }
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                if (focusRequest == null) {
                    AudioAttributes attrs = new AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_ASSISTANCE_NAVIGATION_GUIDANCE)
                        .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                        .build();
                    focusRequest = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK)
                        .setAudioAttributes(attrs)
                        .setAcceptsDelayedFocusGain(false)
                        .setWillPauseWhenDucked(false)
                        .setOnAudioFocusChangeListener(focusChangeListener)
                        .build();
                }
                am.requestAudioFocus(focusRequest);
            } else {
                am.requestAudioFocus(
                    focusChangeListener,
                    AudioManager.STREAM_MUSIC,
                    AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK
                );
            }
            autoReleaseRunnable = this::abandonFocusInternal;
            handler.postDelayed(autoReleaseRunnable, durationMs);
        } catch (Exception ignored) {}
    }

    private synchronized void abandonFocusInternal() {
        if (autoReleaseRunnable != null) {
            handler.removeCallbacks(autoReleaseRunnable);
            autoReleaseRunnable = null;
        }
        AudioManager am = getAudioManager();
        if (am == null) return;
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && focusRequest != null) {
                am.abandonAudioFocusRequest(focusRequest);
                focusRequest = null;
            } else {
                am.abandonAudioFocus(focusChangeListener);
            }
        } catch (Exception ignored) {}
    }

    private synchronized void releasePlayerInternal() {
        if (activeEnhancer != null) {
            try { activeEnhancer.setEnabled(false); activeEnhancer.release(); } catch (Exception ignored) {}
            activeEnhancer = null;
        }
        if (activePlayer != null) {
            try { activePlayer.stop(); } catch (Exception ignored) {}
            try { activePlayer.release(); } catch (Exception ignored) {}
            activePlayer = null;
        }
        if (activeFile != null) {
            safeDelete(activeFile);
            activeFile = null;
        }
    }

    private synchronized void playSynthesizedFile(PendingSpeak p) {
        if (p.seq != latestSpeakSeq) {
            safeDelete(p.file);
            resolveSpeak(p.call, true);
            return;
        }
        releasePlayerInternal();
        try {
            MediaPlayer mp = new MediaPlayer();
            AudioAttributes attrs = new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_ASSISTANCE_NAVIGATION_GUIDANCE)
                .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                .build();
            mp.setAudioAttributes(attrs);
            mp.setDataSource(p.file.getAbsolutePath());
            mp.prepare();
            int durMs = Math.max(800, Math.min(11000, mp.getDuration() + 350));
            requestDuckInternal(durMs);
            mp.setVolume(p.volume, p.volume);

            if (p.boostMb > 0) {
                try {
                    LoudnessEnhancer enh = new LoudnessEnhancer(mp.getAudioSessionId());
                    enh.setTargetGain(Math.min(1000, p.boostMb));
                    enh.setEnabled(true);
                    activeEnhancer = enh;
                } catch (Exception ignored) {}
            }

            activePlayer = mp;
            activeFile = p.file;
            mp.setOnCompletionListener(finishedMp -> {
                synchronized (AudioDuckPlugin.this) {
                    if (activePlayer == finishedMp) {
                        releasePlayerInternal();
                        handler.postDelayed(AudioDuckPlugin.this::abandonFocusInternal, 120);
                    }
                }
            });
            mp.setOnErrorListener((errMp, what, extra) -> {
                synchronized (AudioDuckPlugin.this) {
                    if (activePlayer == errMp) {
                        releasePlayerInternal();
                        abandonFocusInternal();
                    }
                }
                return true;
            });
            mp.start();
            resolveSpeak(p.call, true);
        } catch (Exception e) {
            releasePlayerInternal();
            safeDelete(p.file);
            resolveSpeak(p.call, false);
        }
    }

    @PluginMethod
    public void speak(PluginCall call) {
        String text = call.getString("text", "");
        if (text == null || text.trim().isEmpty()) {
            resolveSpeak(call, true);
            return;
        }
        if (tts == null) initTts();
        if (!ttsReady || tts == null || getContext() == null) {
            resolveSpeak(call, false);
            return;
        }
        Float rateObj = call.getFloat("rate", 1.03f);
        Float volObj = call.getFloat("volume", 1.0f);
        Integer boostObj = call.getInt("boostMb", 0);
        Boolean intrObj = call.getBoolean("interrupt", true);

        float rate = rateObj != null ? Math.max(0.5f, Math.min(2.0f, rateObj)) : 1.03f;
        float volume = volObj != null ? Math.max(0.05f, Math.min(1.0f, volObj)) : 1.0f;
        int boostMb = boostObj != null ? Math.max(0, Math.min(1000, boostObj)) : 0;
        boolean interrupt = intrObj == null || intrObj;

        int seq = seqGen.incrementAndGet();
        latestSpeakSeq = seq;
        if (interrupt) {
            handler.post(this::releasePlayerInternal);
        }

        try {
            File outFile = new File(getContext().getCacheDir(), "hf_tts_" + seq + ".wav");
            String uid = "hf_" + seq;
            pendingMap.put(uid, new PendingSpeak(seq, outFile, volume, boostMb, call));
            tts.setSpeechRate(rate);
            int status = tts.synthesizeToFile(text.trim(), new Bundle(), outFile, uid);
            if (status != TextToSpeech.SUCCESS) {
                pendingMap.remove(uid);
                safeDelete(outFile);
                resolveSpeak(call, false);
            }
        } catch (Exception e) {
            resolveSpeak(call, false);
        }
    }

    @PluginMethod
    public void stopSpeak(PluginCall call) {
        latestSpeakSeq = seqGen.incrementAndGet();
        for (PendingSpeak p : pendingMap.values()) {
            safeDelete(p.file);
        }
        pendingMap.clear();
        handler.post(() -> {
            releasePlayerInternal();
            abandonFocusInternal();
        });
        call.resolve();
    }

    @PluginMethod
    public void duck(PluginCall call) {
        Integer rawDur = call.getInt("durationMs", 2500);
        int durationMs = rawDur != null ? rawDur : 2500;
        requestDuckInternal(durationMs);
        call.resolve();
    }

    @PluginMethod
    public void unduck(PluginCall call) {
        abandonFocusInternal();
        call.resolve();
    }

    @Override
    protected void handleOnDestroy() {
        for (PendingSpeak p : pendingMap.values()) {
            safeDelete(p.file);
        }
        pendingMap.clear();
        releasePlayerInternal();
        abandonFocusInternal();
        if (tts != null) {
            try { tts.stop(); tts.shutdown(); } catch (Exception ignored) {}
            tts = null;
        }
        super.handleOnDestroy();
    }
}
`;
fs.writeFileSync(path.join(javaPkgDir, 'AudioDuckPlugin.java'), audioDuckJava, 'utf8');

const mainActivityJava = `package com.shez.homefitnesstracker;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(AudioDuckPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
`;
fs.writeFileSync(path.join(javaPkgDir, 'MainActivity.java'), mainActivityJava, 'utf8');
console.log('Injected AudioDuckPlugin & registered in MainActivity.java');
