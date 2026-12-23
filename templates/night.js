// A film night.
import { html, listParts } from './html.js';
import base from './base.js';
import still from './still.js';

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

const film = (film, root) => html`<article class="film col"${film.colour && html` style="--c:${film.colour}"`}>
<ul class="cast"><li><small>${plural(film.credits.directors, 'Director', 'Directors')}</small>${directorNames(film.credits.directors)}</li><li><small>Year</small>${film.year}</li><li><small>Country</small>${film.country}</li><li class="length"><small>Length</small>${film.minutes} min</li></ul>
<div class="stills">
${film.rows.map(({ layout, stills }) => html`  <div class="row ${layout}">
${stills.map(image => html`    ${still(image, root)}
`)}  </div>
`)}</div>
<p class="over">Chosen by <b>${film.chosenBy}</b></p>
<div class="fit-box"><h2 class="fit">${film.title}</h2></div>
${credits(film)}
</article>
`;

export default ({ night, previous, ...page }) => base({
  ...page,
  title: `${night.theme} – Friday Night Film Club`,
  nav: html`<nav class="back col"><a href="${page.root}"><span aria-hidden="true">←</span> All the nights</a></nav>`,
  main: html`<div class="theme col">
<div class="fit-box"><h1 class="fit">${night.theme}</h1></div>
<p class="date"><time datetime="${night.date}">${night.shortDate}</time></p>
</div>
${night.films.map(item => film(item, page.root))}`,
  previous: previous && html`<a class="night" href="${page.root}${previous.id}/">Previous night <b>${previous.theme}</b></a>`,
});
