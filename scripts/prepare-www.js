// Copies only the zero-build web app assets into www/ for Capacitor Android packaging
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const outDir = path.join(root, 'www');

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

function copyRecursive(src, dest) {
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src)) {
      copyRecursive(path.join(src, entry), path.join(dest, entry));
    }
  } else {
    fs.copyFileSync(src, dest);
  }
}

for (const item of ['index.html', 'manifest.json', 'sw.js', 'icons', 'css', 'js']) {
  const srcPath = path.join(root, item);
  if (fs.existsSync(srcPath)) {
    copyRecursive(srcPath, path.join(outDir, item));
  }
}

console.log('Prepared Capacitor web bundle in www/');
