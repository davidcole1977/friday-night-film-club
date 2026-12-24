// Makes one HTML page of numbered photos in two columns, so the owner can choose between them.
// Run it with: node contact-sheet.js <sheet.html> <photo> <photo> ...
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';

const [sheet, ...photos] = process.argv.slice(2);
if (!sheet?.endsWith('.html') || !photos.length) {
  console.error('Usage: node contact-sheet.js <sheet.html> <photo> <photo> ...');
  process.exit(1);
}

const safe = text => text.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const temp = mkdtempSync(join(tmpdir(), 'contact-sheet-'));
const figures = photos.map((photo, i) => {
  const small = join(temp, `${i}.jpg`);
  execFileSync('sips', ['-s', 'format', 'jpeg', '-Z', '1600', photo, '--out', small], { stdio: 'pipe' });
  const size = execFileSync('sips', ['-g', 'pixelWidth', '-g', 'pixelHeight', photo], { encoding: 'utf8' });
  const [width, height] = [...size.matchAll(/pixel\w+: (\d+)/g)].map(match => match[1]);
  return `<figure><img src="data:image/jpeg;base64,${readFileSync(small, 'base64')}" alt="">
<figcaption><b>${i + 1}</b> ${safe(basename(photo))}, ${width} × ${height}</figcaption></figure>`;
});
rmSync(temp, { recursive: true });

writeFileSync(sheet, `<!DOCTYPE html>
<html lang="en-GB"><meta charset="utf-8"><title>Photos to choose from</title>
<style>
body { margin: 24px; background: #000; color: #fff; font: 14px system-ui, sans-serif; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 40px 24px; align-items: start; }
figure { margin: 0; }
img { width: 100%; display: block; }
b { font-size: 28px; margin-right: 6px; }
</style>
${figures.join('\n')}
</html>
`);
console.log(`Made ${sheet} with ${photos.length} photos`);
