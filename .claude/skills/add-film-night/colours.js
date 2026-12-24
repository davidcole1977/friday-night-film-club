// Suggests title colours for a film by reading the pixels of its photos. It prints
// only colour codes, so it also works for photos that Claude doesn't open.
// Run it with: node colours.js <photo> <photo> ...
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const photos = process.argv.slice(2);
if (!photos.length) {
  console.error('Usage: node colours.js <photo> <photo> ...');
  process.exit(1);
}

const HUES = 18; // Groups of similar hues.
const LEAST_COLOUR = 0.3; // Saturation, from 0 to 1. Anything lower looks grey.
const LEAST_CONTRAST = 4; // Against the black page.
const LEAST_SHARE = 0.01; // Of a photo, for the colour to count as being in it.

// Shrinks a photo and returns its pixels as [red, green, blue].
function pixels(photo, temp) {
  const small = join(temp, 'small.bmp');
  execFileSync('sips', ['-s', 'format', 'bmp', '-Z', '120', photo, '--out', small], { stdio: 'pipe' });
  const bmp = readFileSync(small);
  const start = bmp.readUInt32LE(10);
  const width = bmp.readInt32LE(18);
  const height = Math.abs(bmp.readInt32LE(22));
  const bytes = bmp.readUInt16LE(28) / 8;
  if (bytes < 3) throw new Error(`Can't read the colours of ${photo}`);
  const rowLength = Math.ceil(width * bytes / 4) * 4;
  return Array.from({ length: width * height }, (_, i) => {
    const at = start + Math.floor(i / width) * rowLength + (i % width) * bytes;
    return [bmp[at + 2], bmp[at + 1], bmp[at]];
  });
}

function describe([r, g, b]) {
  const max = Math.max(r, g, b);
  const range = max - Math.min(r, g, b);
  const hue = !range ? 0 : max === r ? ((g - b) / range + 6) % 6 : max === g ? (b - r) / range + 2 : (r - g) / range + 4;
  const [lr, lg, lb] = [r, g, b].map(c => (c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return {
    hue: Math.round(hue / 6 * HUES) % HUES,
    saturation: max ? range / max : 0,
    vividness: range / 255,
    contrast: (0.2126 * lr + 0.7152 * lg + 0.0722 * lb + 0.05) / 0.05,
  };
}

// Skin and wood are in most films, so they often come first without being distinctive.
const looksLikeSkin = ([r, g, b]) => {
  const hue = (g - b) / (r - b) * 60;
  return r > g && g > b && hue >= 8 && hue <= 38 && (r - b) / r < 0.7;
};

const groups = Array.from({ length: HUES }, () => ({ photos: 0, share: 0, found: [] }));
const temp = mkdtempSync(join(tmpdir(), 'colours-'));
for (const photo of photos) {
  const all = pixels(photo, temp);
  const inPhoto = Array.from({ length: HUES }, () => []);
  for (const rgb of all) {
    const { hue, saturation, vividness, contrast } = describe(rgb);
    if (saturation >= LEAST_COLOUR && contrast >= LEAST_CONTRAST) inPhoto[hue].push({ rgb, vividness });
  }
  inPhoto.forEach((found, hue) => {
    const share = found.length / all.length;
    if (share < LEAST_SHARE) return;
    groups[hue].photos++;
    groups[hue].share += share / photos.length;
    groups[hue].found.push(...found);
  });
}
rmSync(temp, { recursive: true });

// Colours in the most photos come first, then those that fill the most space.
const best = groups.filter(group => group.photos).sort((a, b) => b.photos - a.photos || b.share - a.share).slice(0, 6);
if (!best.length) {
  console.log('No clear colour, so the photos are probably black and white.');
}
for (const { photos: count, share, found } of best) {
  // A real pixel, from among the more vivid ones but not the most extreme.
  found.sort((a, b) => b.vividness - a.vividness);
  const { rgb } = found[Math.floor(found.length * 0.15)];
  const code = `#${rgb.map(c => c.toString(16).padStart(2, '0')).join('')}`;
  console.log(`${code}  in ${count} of ${photos.length} photos, filling ${(share * 100).toFixed(1)}% overall${looksLikeSkin(rgb) ? ' (may be skin or wood)' : ''}`);
}
