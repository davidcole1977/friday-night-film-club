// The index: every night, newest first.
import { html } from './html.js';
import base from './base.js';
import still from './still.js';

export default ({ nights, ...page }) => base({
  ...page,
  title: 'Friday Night Film Club',
  main: html`<div class="theme col">
<div class="fit-box"><h1 class="fit">Friday Night Film Club</h1></div>
</div>
<ul class="col">
${nights.map(night => html`<li><a class="night" href="${night.id}/">${still(night.still, page.root)}${night.filmTitles} <b>${night.theme}</b></a></li>
`)}</ul>`,
});
