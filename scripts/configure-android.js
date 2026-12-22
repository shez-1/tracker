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
