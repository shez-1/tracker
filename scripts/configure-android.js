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
