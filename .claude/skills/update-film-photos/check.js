// Checks changes to the photos of films already on the site, against main. Build first.
// Run it with: node check.js "<film title>" "<film title>" ...
// "Wrong" must be fixed. The other lists are to tell the owner about.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { isDeepStrictEqual } from 'node:util';

const titles = process.argv.slice(2);
if (!titles.length) {
  console.error('Usage: node check.js "<film title>" "<film title>" ...');
  process.exit(1);
}

const LEAST_WIDTH = { full: 1280, wide: 750, narrow: 500 };
const SLOT_NAMES = { full: 'full width', wide: '3/5', narrow: '2/5' };
const SLOTS = { full: ['full'], 'two-three': ['narrow', 'wide'], 'three-two': ['wide', 'narrow'] };

const root = join(import.meta.dirname, '../../..');
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 1e8 });
const lines = text => text.split('\n').filter(Boolean);

// Where this branch left main, so that later changes to main don't count.
const base = git('merge-base', 'main', 'HEAD').trim();
const before = JSON.parse(git('show', `${base}:nights.json`));
const after = JSON.parse(readFileSync(join(root, 'nights.json'), 'utf8'));

const wrong = [];
const small = [];
const stillsOf = film => [film.mainStill, ...film.additionalStills].map(({ file }) => file);
// A night without the parts that may change: the photos and title colours of the films given.
const fixedParts = night => ({
  ...night,
  films: night.films.map(film => {
    if (!titles.includes(film.title)) return film;
    const { mainStill, additionalStills, colour, ...rest } = film;
    return rest;
  }),
});
// How many earlier films on the night show the same number of photos. The build uses
// this to choose between layouts A and B.
const shownCount = film => Math.min(stillsOf(film).length, 8);
const turnOf = (films, i) => films.slice(0, i).filter(film => shownCount(film) === shownCount(films[i])).length;

if (!isDeepStrictEqual(before.map(({ id }) => id), after.map(({ id }) => id))) {
  wrong.push('nights have been added, removed, renamed or moved');
}
for (const night of after) {
  const old = before.find(({ id }) => id === night.id);
  if (old && !isDeepStrictEqual(fixedParts(old), fixedParts(night))) {
    wrong.push(`${night.id}: something other than the photos and title colours of the films given has changed`);
  }
}

// The slot each photo is in, read from the built page.
function slotsOf(id) {
  const page = join(root, 'dist', id, 'index.html');
  if (!existsSync(page)) return [];
  return readFileSync(page, 'utf8').split('<article').slice(1).map(article => {
    const rows = article.split('<div class="row ').slice(1);
    return new Map(rows.flatMap(row => {
      const layout = row.slice(0, row.indexOf('"'));
      return [...row.matchAll(/<img src="\.\.\/images\/([^"]+)"/g)].map((match, i) => [match[1], SLOTS[layout][i]]);
    }));
  });
}

const rearranged = [];
for (const title of titles) {
  if (!after.some(({ films }) => films.some(film => film.title === title))) wrong.push(`${title}: there is no film with this title on the site`);
}
for (const night of after.filter(({ films }) => films.some(({ title }) => titles.includes(title)))) {
  const old = before.find(({ id }) => id === night.id) ?? { films: [] };
  const slots = slotsOf(night.id);
  night.films.forEach((film, i) => {
    // Another film on the night only matters if its photos have moved to different slots.
    if (!titles.includes(film.title)) {
      const layouts = shownCount(film) >= 3 && shownCount(film) <= 7 ? 2 : 1; // Only these have a B.
      if (!old.films[i] || turnOf(old.films, i) % layouts === turnOf(night.films, i) % layouts) return;
      rearranged.push(film.title);
    }
    const files = stillsOf(film);
    const shown = slots[i] ?? new Map();
    const oldFilm = old.films.find(({ title }) => title === film.title);
    const oldFiles = oldFilm ? stillsOf(oldFilm) : [];
    // The first 8 are shown, and the build must match nights.json.
    if (!isDeepStrictEqual(new Set(files.slice(0, 8)), new Set(shown.keys()))) {
      wrong.push(`${film.title}: the built page doesn't match nights.json, so run build.js`);
    }
    const colour = film.colour === oldFilm?.colour ? '' : `, title colour ${oldFilm?.colour ?? 'none'} → ${film.colour ?? 'none'}`;
    console.log(`${film.title}: ${shown.size} photos shown, ${files.length - shown.size} spare${colour}`);
    for (const file of [...shown.keys(), ...files.filter(file => !shown.has(file))]) {
      const path = join(root, 'images', file);
      if (!existsSync(path)) {
        wrong.push(`${film.title}: images/${file} doesn't exist`);
        continue;
      }
      const size = execFileSync('sips', ['-g', 'pixelWidth', '-g', 'pixelHeight', path], { encoding: 'utf8' });
      const [width, height] = [...size.matchAll(/pixel\w+: (\d+)/g)].map(match => Number(match[1]));
      if (!width || !height) wrong.push(`${film.title}: ${file} can't be read as an image`);
      const slot = shown.get(file);
      const isMain = file === film.mainStill.file;
      const notes = [slot ? SLOT_NAMES[slot] : 'spare', isMain && 'main', !oldFiles.includes(file) && 'new'].filter(Boolean);
      console.log(`  ${file}: ${width} × ${height}, ${notes.join(', ')}`);
      const least = isMain ? LEAST_WIDTH.full : LEAST_WIDTH[slot];
      if (width < least) small.push(`${film.title}: ${file} is ${width}px wide, and should be at least ${least}px (${notes.join(', ')})`);
    }
    for (const file of oldFiles.filter(file => !files.includes(file))) console.log(`  ${file}: no longer listed`);
  });
}

// Changes to the files themselves, including ones not committed yet.
const listed = new Set(after.flatMap(night => night.films).flatMap(stillsOf));
const changes = lines(git('diff', '--name-status', '--no-renames', base, '--', 'images')).map(line => line.split('\t'));
const untracked = lines(git('ls-files', '--others', '--exclude-standard', '--', 'images')).map(path => ['A', path]);
const deleted = [];
for (const [status, path] of [...changes, ...untracked]) {
  const file = path.replace('images/', '');
  if (status === 'D') deleted.push(path);
  else if (status !== 'A') wrong.push(`${path} has been replaced under the same name, so browsers may show the old one. Give the new one a new number`);
  else {
    if (!/^[a-z0-9-]+-\d+\.(jpe?g|png|webp)$/.test(file)) wrong.push(`${path} should be named like film-title-1.jpg`);
    if (!listed.has(file)) wrong.push(`${path} is new, but nights.json doesn't use it, so remove it`);
  }
}

const report = (heading, list) => list.length && console.log(`\n${heading}:\n- ${list.join('\n- ')}`);
report('Small for their slot', small);
report('Also rearranged', rearranged);
report('Deleted', deleted);
report('Wrong', wrong);
if (wrong.length) process.exit(1);
console.log('\nNothing is wrong.');
