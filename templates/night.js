// A film night, or a single film without a theme. That has no theme heading, so the
// film title is the page's main heading instead.
import { html, listParts } from './html.js';
import base from './base.js';
import bigTitle from './big-title.js';
import rows from './rows.js';

const plural = (people, one, many) => people.length > 1 ? many : one;

// Credit labels run over two lines, as even in length as possible.
const twoLines = label => {
  const words = label.split(' ');
  if (words.length === 1) return label;
  const breaks = words.slice(1).map((_, i) => [words.slice(0, i + 1).join(' '), words.slice(i + 1).join(' ')]);
  const unevenness = ([a, b]) => Math.abs(a.length - b.length);
  const [first, second] = breaks.reduce((best, next) => unevenness(next) <= unevenness(best) ? next : best);
  return html`${first}<br>${second}`;
};

// Credits have a <wbr> between names, not a space: the CSS sets the gap.
const credit = (label, people = []) => people.map((name, i) =>
  html`<wbr><span>${i === 0 && html`<i>${twoLines(label)}</i>`}${name}</span>`);

const credits = ({ title, credits: c, customCredits = [] }) => html`<p class="bill"><span class="group">${
  listParts(c.directors).map((name, i) => html`<span>${i === 0 && html`<i>${twoLines('A film by')}</i>`}${name}</span> `)
}“${title}”</span>${[
  credit('With', c.actors),
  credit('Screenplay by', c.writers),
  customCredits.map(({ label, people }) => credit(label, people)),
  credit(plural(c.cinematographers ?? [], 'Director of photography', 'Directors of photography'), c.cinematographers),
  credit('Edited by', c.editors),
  credit('Music by', c.composers),
  credit('Directed by', c.directors),
]}</p>`;

const directorNames = directors => directors.length === 1
  ? directors[0]
  : listParts(directors).map((name, i) => html`${i > 0 && ' '}<span>${name}</span>`);

const star = html`<svg viewBox="0 0 24 24"><path d="M12 1.15L14.96 9.07L23.41 9.44L16.79 14.71L19.05 22.86L12 18.19L4.95 22.86L7.21 14.71L.59 9.44L9.04 9.07z"/></svg>`;

// Ratings only show when there are at least two and every one is complete.
const ratings = list => list?.length > 1 && list.every(({ name, rating }) => name && rating) && html`<ul class="ratings">
${list.map(({ name, rating }) => html`<li><span class="stars" role="img" aria-label="${rating} out of 5">${Array(rating).fill(star)}</span>${name.split(' ')[0]}</li>
`)}</ul>
`;

const film = (film, root, heading) => html`<article class="film col"${film.colour && html` style="--c:${film.colour}"`}>
<ul class="cast"><li><small>${plural(film.credits.directors, 'Director', 'Directors')}</small>${directorNames(film.credits.directors)}</li><li><small>Year</small>${film.year}</li><li><small>Country</small>${film.country}</li><li class="length"><small>Length</small>${film.minutes} min</li></ul>
${rows(film.rows, root)}
${ratings(film.ratings)}<p class="over">Selected by <b>${film.chosenBy}</b></p>
${bigTitle(heading, film.title)}
${credits(film)}
</article>
`;

// Every second film sits in a lighter box, to tell it apart from the one before.
const band = (content, i) => i % 2 ? html`<div class="band">
${content}</div>
` : content;

export default ({ night, previous, ...page }) => base({
  ...page,
  title: `${night.name} – Friday Night Film Club`,
  top: html`<nav class="back col"><a href="${page.root}"><span aria-hidden="true">←</span> All themes/films</a></nav>`,
  main: html`${night.theme && html`<div class="theme col">
${bigTitle('h1', night.theme)}
${night.date && html`<p class="date"><time datetime="${night.date}">${night.shortDate}</time></p>`}
</div>
`}${night.films.map((item, i) => band(film(item, page.root, night.theme ? 'h2' : 'h1'), i))}`,
  previous: previous && html`<nav class="col"><p class="night"${previous.colour && html` style="--c:${previous.colour}"`}><a href="${page.root}${previous.id}/">Previous ${previous.theme ? 'theme' : 'film'}</a> <b><a href="${page.root}${previous.id}/">${previous.name}</a></b></p></nav>`,
});
