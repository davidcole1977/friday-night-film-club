// The index: every night, newest first.
import { html } from './html.js';
import base from './base.js';
import rows from './rows.js';

export default ({ nights, ...page }) => base({
  ...page,
  title: 'Friday Night Film Club',
  main: html`<div class="theme col">
<div class="fit-box"><h1 class="fit">Friday Night Film Club</h1></div>
</div>
<ul class="col">
${nights.map(night => html`<li class="night">
${rows(night.rows, page.root, `${night.id}/`)}
<a href="${night.id}/">${night.filmTitles}</a> <b><a href="${night.id}/">${night.theme}</a></b>
<p class="date"><time datetime="${night.date}">${night.shortDate}</time></p>
</li>
`)}</ul>`,
});
