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

// Native AudioDuckPlugin (AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK so Spotify/YouTube Music dips during Voice Coach & chimes)
const javaPkgDir = path.join(androidResDir, 'java', 'com', 'shez', 'homefitnesstracker');
fs.mkdirSync(javaPkgDir, { recursive: true });

const audioDuckJava = `package com.shez.homefitnesstracker;

import android.content.Context;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "AudioDuck")
public class AudioDuckPlugin extends Plugin {
    private AudioManager audioManager;
    private AudioFocusRequest focusRequest;
    private final Handler handler = new Handler(Looper.getMainLooper());
    private Runnable autoReleaseRunnable;
    private final AudioManager.OnAudioFocusChangeListener focusChangeListener = focusChange -> {};

    private AudioManager getAudioManager() {
        if (audioManager == null && getContext() != null) {
            audioManager = (AudioManager) getContext().getSystemService(Context.AUDIO_SERVICE);
        }
        return audioManager;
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

    @PluginMethod
    public void duck(PluginCall call) {
        int durationMs = call.getInt("durationMs", 2500);
        if (durationMs < 200) durationMs = 200;
        if (durationMs > 12000) durationMs = 12000;

        AudioManager am = getAudioManager();
        if (am != null) {
            try {
                synchronized (this) {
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
                }
            } catch (Exception ignored) {}
        }
        call.resolve();
    }

    @PluginMethod
    public void unduck(PluginCall call) {
        abandonFocusInternal();
        call.resolve();
    }

    @Override
    protected void handleOnDestroy() {
        abandonFocusInternal();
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
