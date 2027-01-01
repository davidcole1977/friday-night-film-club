// Builds the website: reads nights.json, fills in the templates and writes the
// finished pages to dist/. Run it with: node build.js
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { unknownLetters } from './templates/big-title.js';
import { listParts } from './templates/html.js';
import indexPage from './templates/index.js';
import nightPage from './templates/night.js';

// Link previews need full addresses, so the site has to know its own.
const SITE_URL = 'https://fridaynightfilmclub.com/';
const here = import.meta.dirname;
const dist = join(here, 'dist');

// How a film's stills are laid out, by how many are shown. Most numbers have an A
// and a B layout, designed in mockups-poster/image-grids.html.
const LAYOUTS = {
  1: [['full']],
  2: [['full', 'full']],
  3: [['full', 'two-three'], ['three-two', 'full']],
  4: [['full', 'three-two', 'full'], ['full', 'two-three', 'full']],
  5: [['full', 'two-three', 'three-two'], ['two-three', 'three-two', 'full']],
  6: [['two-three', 'three-two', 'two-three'], ['three-two', 'two-three', 'three-two']],
  7: [['three-two', 'two-three', 'three-two', 'full'], ['full', 'two-three', 'three-two', 'two-three']],
  8: [['two-three', 'three-two', 'two-three', 'three-two']],
};
// A film can list more stills than this, as spares. They are left off the site.
const MAX_STILLS = Math.max(...Object.keys(LAYOUTS));

function arrangeRows(stills, layouts) {
  let next = 0;
  return layouts.map(layout => ({
    layout,
    stills: stills.slice(next, next += layout === 'full' ? 1 : 2),
  }));
}

// Where a film's main still goes: at full width if the layout has a full-width row, or
// else in the wide slot of the first row. If there are two full-width rows, layout A
// uses the first and B the last, so that the two look different.
function mainPosition(layouts, isB) {
  const row = isB ? layouts.lastIndexOf('full') : layouts.indexOf('full');
  if (row === -1) return layouts[0] === 'two-three' ? 1 : 0;
  return layouts.slice(0, row).reduce((slots, layout) => slots + (layout === 'full' ? 1 : 2), 0);
}

// Films use layout A. When several on the same night show the same number of stills,
// they take turns: A, B, A.
function arrangeFilms(films) {
  const used = {};
  return films.map(film => {
    const stills = film.additionalStills.slice(0, MAX_STILLS - 1);
    const count = stills.length + 1;
    const turn = used[count] ?? 0;
    used[count] = turn + 1;
    const index = turn % LAYOUTS[count].length;
    const layouts = LAYOUTS[count][index];
    stills.splice(mainPosition(layouts, index === 1), 0, film.mainStill);
    return { ...film, stills, rows: arrangeRows(stills, layouts) };
  });
}

// On the index, a night has one still per film: in pairs, with any odd one out at
// full width.
function indexLayouts(count) {
  const pairs = Array.from({ length: Math.floor(count / 2) }, (_, i) => i % 2 ? 'two-three' : 'half');
  return count % 2 ? [...pairs, 'full'] : pairs;
}

const CREDITS = ['directors', 'actors', 'writers', 'cinematographers', 'editors', 'composers'];

function findProblems(nights) {
  const problems = [];
  const ids = new Set();
  const isNames = list => Array.isArray(list) && list.every(name => typeof name === 'string' && name);
  nights.forEach((night, i) => {
    const where = night.id || `Night ${i + 1}`;
    const check = (ok, message) => ok || problems.push(`${where}: ${message}`);
    check(/^[a-z0-9-]+$/.test(night.id ?? ''), 'the id must be lowercase letters, numbers and hyphens');
    check(night.id !== 'images', '"images" can\'t be used as an id');
    check(!ids.has(night.id), 'another night has the same id');
    ids.add(night.id);
    if (night.theme === null) {
      check(night.films?.length === 1, 'without a theme, there must be exactly one film');
    } else {
      for (const key of ['theme', 'chosenBy']) check(night[key], `${key} is missing`);
    }
    if (night.date !== null) {
      const date = new Date(`${night.date}T00:00:00Z`);
      check(!isNaN(date) && date.toISOString().startsWith(night.date), `"${night.date}" is not a date like 2026-12-11, or null if it isn't known`);
    }
    const checkLetters = title => {
      const unknown = unknownLetters(title ?? '');
      check(!unknown.length, `"${title}" can't be sized, as templates/anton.json has no measurements for ${unknown.join(' ')}`);
    };
    checkLetters(night.theme);
    check(night.films?.length, 'there are no films');
    for (const film of night.films ?? []) {
      const checkFilm = (ok, message) => check(ok, `${film.title ?? 'a film'}: ${message}`);
      for (const key of ['title', 'year', 'country', 'minutes', 'chosenBy']) checkFilm(film[key], `${key} is missing`);
      checkLetters(film.title);
      checkFilm(film.credits?.directors?.length, 'directors are missing');
      // A rating can be incomplete, as the page then leaves the ratings out. A wrong one is a mistake.
      checkFilm(Array.isArray(film.ratings ?? []), 'ratings must be a list');
      for (const { rating } of [film.ratings ?? []].flat()) {
        checkFilm(!rating && rating !== 0 || [1, 2, 3, 4, 5].includes(rating), `the rating ${JSON.stringify(rating)} must be a whole number from 1 to 5`);
      }
      checkFilm(film.contentWarnings === undefined || isNames(film.contentWarnings) && film.contentWarnings.length, 'contentWarnings must be a list of words or phrases, or left out if there are none');
      for (const [key, people] of Object.entries(film.credits ?? {})) {
        checkFilm(CREDITS.includes(key), `"${key}" is not a standard credit`);
        checkFilm(isNames(people), `${key} must be a list of names`);
      }
      for (const { label, people } of film.customCredits ?? []) {
        checkFilm(label && isNames(people) && people.length, 'a custom credit needs a label and a list of people');
      }
      checkFilm(film.mainStill, 'mainStill is missing');
      checkFilm(Array.isArray(film.additionalStills), 'additionalStills must be a list, though it can be empty');
      const files = [film.mainStill ?? [], film.additionalStills ?? []].flat().map(({ file }) => file);
      for (const file of files) {
        checkFilm(file && existsSync(join(here, 'images', file)), `images/${file} doesn't exist`);
      }
      for (const file of new Set(files.filter((file, i) => files.indexOf(file) !== i))) {
        checkFilm(false, `${file} is listed more than once`);
      }
    }
  });
  return problems;
}

const data = JSON.parse(readFileSync(join(here, 'nights.json'), 'utf8'));
const problems = findProblems(data);
if (problems.length) {
  console.error(`The site wasn't built. Problems in nights.json:\n- ${problems.join('\n- ')}`);
  process.exit(1);
}

// Newest first. Nights without a date come last, in the order they appear in the file.
const sorted = [
  ...data.filter(night => night.date).toSorted((a, b) => b.date.localeCompare(a.date)),
  ...data.filter(night => !night.date),
];

// Add everything that can be worked out from the data.
const nights = sorted
  .map(night => ({
    ...night,
    name: night.theme ?? night.films[0].title, // A film without a theme has a page of its own.
    shortDate: night.date?.slice(2).split('-').reverse().join('.'),
    filmTitles: listParts(night.films.map(film => film.title)).join(' '),
    contentWarnings: [...new Set(night.films.flatMap(film => film.contentWarnings ?? []))], // Each one once, for the index.
    still: night.films[0].mainStill, // For link previews.
    colour: night.films.find(film => film.colour)?.colour, // For the title in links to the night, on hover.
    rows: arrangeRows(night.films.map(film => film.mainStill), indexLayouts(night.films.length)),
    films: arrangeFilms(night.films),
  }));

// For link previews and search results. A film on its own names its director too.
function describe({ films }) {
  const list = listParts(films.map(film => `${film.title} (${film.year})`)).join(' ');
  const director = films.length > 1 ? '' : `, by ${listParts(films[0].credits.directors).join(' ')}`;
  return `This evening’s ${films.length > 1 ? 'films' : 'film'}: ${list}${director}`;
}

const imageUrl = night => `${SITE_URL}images/${night.still.file}`;

function writePage(folder, page) {
  mkdirSync(join(dist, folder), { recursive: true });
  writeFileSync(join(dist, folder, 'index.html'), String(page));
}

rmSync(dist, { recursive: true, force: true });
cpSync(join(here, 'site'), dist, { recursive: true });
for (const { file } of nights.flatMap(night => night.films).flatMap(film => film.stills)) {
  cpSync(join(here, 'images', file), join(dist, 'images', file));
}

writePage('', indexPage({
  nights,
  root: './',
  url: SITE_URL,
  image: imageUrl(nights[0]),
}));
nights.forEach((night, i) => writePage(night.id, nightPage({
  night,
  previous: nights[i + 1],
  root: '../',
  url: `${SITE_URL}${night.id}/`,
  description: describe(night),
  image: imageUrl(night),
})));

console.log(`Built the index and ${nights.length} nights in dist/`);
