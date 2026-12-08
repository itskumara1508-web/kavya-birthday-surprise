import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const dist = path.join(root, 'dist');

function copyDir(src, dest) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDir(s, d);
    } else {
      fs.copyFileSync(s, d);
    }
  }
}

copyDir(path.join(root, 'media', 'web'), path.join(dist, 'media', 'web'));
copyDir(path.join(root, 'media', 'hero'), path.join(dist, 'media', 'hero'));
fs.copyFileSync(path.join(root, 'media', 'manifest.json'), path.join(dist, 'media', 'manifest.json'));
copyDir(path.join(root, 'assets', 'fonts'), path.join(dist, 'assets', 'fonts'));
console.log('Copied static media and 3D fonts into dist/ for standalone & GitHub Pages deployment.');
