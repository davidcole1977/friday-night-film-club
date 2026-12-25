// The index: every night, newest first, then those without a date. Only the first
// night's stills load straight away, as the page is very long.
import { html } from './html.js';
import base from './base.js';
import bigTitle from './big-title.js';
import rows from './rows.js';

// The strapline on a first visit. Its line breaks are set by hand. The others are in
// site/strapline-words.js.
const STRAPLINE = ['Two friends watch the films', 'they don’t quite get around', 'to seeing on their own'];

export default ({ nights, ...page }) => base({
  ...page,
  title: 'Friday Night Film Club',
  head: html`
<script src="${page.root}next-in-turn.js"></script>
<script src="${page.root}title-colour.js"></script>`,
  top: html`<header class="masthead col">
<ul class="cast"><li><small>Challenging</small>Cinema</li><li><small>Cult</small>Classics</li><li><small>Baffling</small>Nonsense</li><li><small>Slightly</small>Dodgy</li></ul>
<script src="${page.root}header-words.js"></script>
</header>`,
  main: html`<div class="theme col">
${bigTitle('h1', 'Friday Night Film Club')}
<p class="strapline lines">${STRAPLINE.map(line => html`<span class="fit">${line}</span> `)}</p>
<script src="${page.root}strapline-words.js"></script>
<script src="${page.root}strapline.js"></script>
</div>
<ul class="col">
${nights.map((night, i) => html`<li class="night"${night.colour && html` style="--c:${night.colour}"`}>
${rows(night.rows, page.root, { href: `${night.id}/`, lazy: i > 0 })}
${night.theme && html`<a href="${night.id}/">${night.filmTitles}</a>`} <b><a href="${night.id}/">${night.name}</a></b>
</li>
`)}</ul>`,
});
