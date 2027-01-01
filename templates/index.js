// The index: every night, newest first, then those without a date. Only the first
// night's stills load straight away, as the page is very long.
import { html } from './html.js';
import base from './base.js';
import bigTitle from './big-title.js';
import rows from './rows.js';

// The strapline on a first visit, also used in link previews and search results. Its line
// breaks are set by hand. The others are in site/strapline-words.js.
const STRAPLINE = ['Two friends get together to watch', 'the films they don’t quite get', 'round to seeing on their own'];

// Each warning is in a span, so that it is never split across two lines.
const contentWarning = warnings => warnings.length > 0 && html`
<p class="warning"><strong>Mature content warning:</strong>${warnings.map((warning, i) => html` <span>${warning}${i < warnings.length - 1 && ','}</span>`)}</p>`;

export default ({ nights, ...page }) => base({
  ...page,
  title: 'Friday Night Film Club',
  description: `${STRAPLINE.join(' ')}.`,
  head: html`
<script src="${page.root}next-in-turn.js"></script>
<script src="${page.root}title-colour.js"></script>`,
  top: html`<header class="masthead col">
<ul class="cast"><li><small>Challenging</small>Cinema</li><li><small>Obscure</small>Themes</li><li><small>Double</small>Feature</li><li><small>Every 2nd</small>Friday</li></ul>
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
${night.theme && html`<a href="${night.id}/">${night.filmTitles}</a>`} <b><a href="${night.id}/">${night.name}</a></b>${contentWarning(night.contentWarnings)}
</li>
`)}</ul>`,
});
