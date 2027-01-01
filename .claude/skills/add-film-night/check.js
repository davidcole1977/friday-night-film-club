// Checks that a new night is complete before it is added to the site.
// Run it with: node check.js <night.json> <photos folder> [--confirmed "<key>"]...
// "Missing" always stops it. "To confirm" stops it until the owner has agreed.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { photoSize } from './photos.js';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { confirmed: { type: 'string', multiple: true, default: [] } },
});
const [nightFile, photosFolder] = positionals;
if (!nightFile || !photosFolder) {
  console.error('Usage: node check.js <night.json> <photos folder> [--confirmed "<key>"]...');
  process.exit(1);
}

const root = join(import.meta.dirname, '../../..');
const existing = JSON.parse(readFileSync(join(root, 'nights.json'), 'utf8'));
const night = JSON.parse(readFileSync(nightFile, 'utf8'));

const FULL_WIDTH = 1280; // The least a main still should be.
const SMALLEST_SLOT = 500; // A 2/5 slot on a wide screen.
const MAX_ADDITIONAL = 7; // Any more are spares.

const missing = [];
const toConfirm = [];
const need = (ok, message) => ok || missing.push(message);
const confirm = (ok, key, message) => ok || values.confirmed.includes(key) || toConfirm.push(`[${key}] ${message}`);
const isTbc = value => typeof value === 'string' && /^(tbc|tba|unknown|\?+)$/i.test(value.trim());
const given = value => Boolean(value) && !isTbc(value);
const isNames = list => Array.isArray(list) && list.length > 0 && list.every(name => typeof name === 'string' && given(name.trim()));

const films = night.films ?? [];
need(/^[a-z0-9-]+$/.test(night.id ?? '') && night.id !== 'images', 'id: use lowercase letters, numbers and hyphens');
need(!existing.some(({ id }) => id === night.id), `id: "${night.id}" is already used by another night`);
need(films.length, 'films: there are none');

if (night.theme === null) {
  if (films.length > 1) need(false, 'theme: a night with more than one film must have one');
  else confirm(false, 'theme', 'the night has no theme');
} else {
  need(given(night.theme), 'theme');
  need(given(night.chosenBy), 'chosenBy: who chose the theme');
}

if (night.date === null) {
  confirm(false, 'date', 'the night has no date');
} else {
  const date = new Date(`${night.date}T00:00:00Z`);
  const valid = !isNaN(date) && date.toISOString().startsWith(night.date);
  need(valid, 'date: use the form 2026-12-11, or null if it isn\'t known');
  if (valid) confirm(date.getUTCDay() === 5, 'date', `${night.date} is not a Friday`);
}

const seen = new Set();
for (const film of films) {
  const name = film.title || 'A film';
  const key = what => `${name}: ${what}`;
  for (const field of ['title', 'country']) need(given(film[field]), key(field));
  for (const field of ['year', 'minutes']) need(Number.isInteger(film[field]) && film[field] > 0, key(`${field}, as a number`));

  need(film.chosenBy && (given(film.chosenBy) || film.chosenBy === 'TBC'), key('chosenBy'));
  confirm(film.chosenBy !== 'TBC', key('chosenBy'), 'who chose it will show as "TBC"');
  const ratings = film.ratings ?? [];
  need(Array.isArray(ratings) && ratings.every(entry => given(entry?.name) && [1, 2, 3, 4, 5].includes(entry.rating)), key('ratings: each needs a name and a whole number from 1 to 5'));
  confirm(ratings.length > 1, key('ratings'), ratings.length ? 'it has only one rating, so the page won\'t show it' : 'it has no ratings');
  const warnings = film.contentWarnings;
  need(warnings === undefined || isNames(warnings) && warnings.every(warning => warning === warning.trim().toLowerCase()) && new Set(warnings).size === warnings.length, key('contentWarnings: a list in lowercase, with no repeats, or left out if there are none'));
  confirm(warnings !== undefined, key('contentWarnings'), 'it has no content warnings');
  confirm(film.colour, key('colour'), 'it has no title colour, which is only right for a black-and-white film');
  need(!film.colour || /^#[0-9a-f]{6}$/i.test(film.colour), key('colour, in the form #e3202e'));
  confirm(!existing.some(({ films }) => films.some(({ title }) => title === film.title)), key('repeat'), 'a film with this title is already on the site');

  need(isNames(film.credits?.directors), key('directors'));
  for (const credit of ['actors', 'writers', 'cinematographers', 'editors', 'composers']) {
    const people = film.credits?.[credit];
    if (people?.length) need(isNames(people), key(`${credit}: every name must be filled in`));
    else confirm(false, key(credit), `it has no ${credit}`);
  }
  for (const { label, people } of film.customCredits ?? []) need(given(label) && isNames(people), key('a custom credit needs a label and names'));

  need(film.mainStill?.file, key('mainStill'));
  need(Array.isArray(film.additionalStills), key('additionalStills must be a list, though it can be empty'));
  const additional = Array.isArray(film.additionalStills) ? film.additionalStills : [];
  confirm(additional.length, key('one photo'), 'it has only one photo');

  const stills = [film.mainStill, ...additional].filter(still => still?.file);
  need(stills.length === additional.length + (film.mainStill?.file ? 1 : 0), key('every still needs a file'));
  console.log(`${name}: ${Math.min(stills.length, MAX_ADDITIONAL + 1)} photos shown, ${Math.max(additional.length - MAX_ADDITIONAL, 0)} spare`);
  for (const still of stills) {
    const { file } = still;
    const path = join(photosFolder, file);
    need(!seen.has(file), key(`${file} is listed more than once`));
    seen.add(file);
    need(/^[a-z0-9-]+\.(jpe?g|png|webp)$/.test(file), key(`${file} should be named like film-title-1.jpg`));
    need(!existsSync(join(root, 'images', file)), key(`images/${file} already exists, so use another name`));
    if (!existsSync(path)) {
      need(false, key(`${file} isn't in the photos folder`));
      continue;
    }
    const [width, height] = photoSize(path);
    need(width && height, key(`${file} can't be read as an image`));
    const isMain = still === film.mainStill;
    const isSpare = additional.indexOf(still) >= MAX_ADDITIONAL;
    console.log(`  ${file}: ${width} × ${height}${isMain ? ', main' : isSpare ? ', spare' : ''}`);
    const least = isMain ? FULL_WIDTH : SMALLEST_SLOT;
    if (width && !isSpare) confirm(width >= least, file, `it is only ${width}px wide, and should be at least ${least}px`);
  }
}

if (missing.length) console.error(`\nMissing or wrong:\n- ${missing.join('\n- ')}`);
if (toConfirm.length) console.error(`\nTo confirm with the owner:\n- ${toConfirm.join('\n- ')}`);
if (missing.length || toConfirm.length) {
  console.error('\nNot ready. Don\'t build yet.');
  process.exit(1);
}
console.log('\nThe night is ready to build.');
