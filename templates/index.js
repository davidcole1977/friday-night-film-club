// The index: every night, newest first, then those without a date. Only the first
// night's stills load straight away, as the page is very long.
import { html } from './html.js';
import base from './base.js';
import rows from './rows.js';

export default ({ nights, ...page }) => base({
  ...page,
  title: 'Friday Night Film Club',
  head: html`
<script src="${page.root}title-colour.js"></script>`,
  top: html`<header class="masthead col">
<ul class="cast"><li><small>Curator</small>David Cole</li><li class="frequency"><small>Frequency</small>Fortnightly</li><li><small>Curator</small>Scott Campbell</li></ul>
</header>`,
  main: html`<div class="theme col">
<div class="fit-box"><h1 class="fit">Friday Night Film Club</h1></div>
<p class="strapline" data-lines="5 5 5" data-lines-small="3 4 4 4">Two eejits watching the films they don’t quite get around to seeing on their own.</p>
</div>
<ul class="col">
${nights.map((night, i) => html`<li class="night">
${rows(night.rows, page.root, { href: `${night.id}/`, lazy: i > 0 })}
${night.theme && night.filmTitles} <b><a href="${night.id}/">${night.name}</a></b>
</li>
`)}</ul>`,
});
