// Reads and converts photos for the other scripts. Macs do this with sips, which is
// built in. Claude's cloud sessions have no sips, so they use Python's Pillow instead.
// It can also be run by itself:
//   node photos.js size <photo> <photo> ...
//   node photos.js jpeg <photo> <copy.jpg>
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

const SIPS = '/usr/bin/sips';
const hasSips = existsSync(SIPS);

const PILLOW_SIZE = `
import sys
from PIL import Image
with Image.open(sys.argv[1]) as photo:
    print(*photo.size)
`;
const PILLOW_CONVERT = `
import sys
from PIL import Image
source, copy, kind, longest = sys.argv[1:]
with Image.open(source) as photo:
    small = photo.convert('RGB')
if int(longest):
    small.thumbnail((int(longest), int(longest)), Image.LANCZOS)
small.save(copy, kind, **({'quality': 95} if kind == 'jpeg' else {}))
`;

function run(command, args) {
  try {
    return execFileSync(command, args, { encoding: 'utf8', stdio: 'pipe' });
  } catch (error) {
    if (error.code === 'ENOENT' || /No module named/.test(error.stderr)) {
      throw new Error('Reading photos needs sips (on a Mac) or Python with Pillow (pip install pillow)');
    }
    throw error;
  }
}

const pillow = (code, ...args) => run('python3', ['-I', '-c', code, ...args]);

// Returns [width, height], or an empty list if the file can't be read as an image.
export function photoSize(photo) {
  if (hasSips) {
    const size = run(SIPS, ['-g', 'pixelWidth', '-g', 'pixelHeight', photo]);
    return [...size.matchAll(/pixel\w+: (\d+)/g)].map(match => Number(match[1]));
  }
  try {
    return pillow(PILLOW_SIZE, photo).trim().split(' ').map(Number);
  } catch (error) {
    if (/UnidentifiedImageError/.test(error.stderr)) return [];
    throw error;
  }
}

// Saves a copy as a 'jpeg' or 'bmp', with its longest side at most `longest` pixels
// if that is given.
export function convertPhoto(photo, copy, kind, longest) {
  if (hasSips) run(SIPS, ['-s', 'format', kind, ...(longest ? ['-Z', String(longest)] : []), photo, '--out', copy]);
  else pillow(PILLOW_CONVERT, photo, copy, kind, String(longest ?? 0));
}

if (process.argv[1] && resolve(process.argv[1]) === import.meta.filename) {
  const [action, ...files] = process.argv.slice(2);
  if (action === 'size' && files.length) {
    for (const file of files) console.log(`${file}: ${photoSize(file).join(' × ') || "can't be read as an image"}`);
  } else if (action === 'jpeg' && files.length === 2) {
    convertPhoto(files[0], files[1], 'jpeg');
  } else {
    console.error('Usage: node photos.js size <photo> <photo> ...\n       node photos.js jpeg <photo> <copy.jpg>');
    process.exit(1);
  }
}
