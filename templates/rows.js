// Rows of stills. With an `href`, each still links there. Those links are hidden
// from keyboards and screen readers, which get the text link beside them instead.
import { html } from './html.js';
import still from './still.js';

export default (rows, root, { href, lazy } = {}) => html`<div class="stills">
${rows.map(({ layout, stills }) => html`  <div class="row ${layout}">
${stills.map(image => html`    ${href
  ? html`<a href="${href}" tabindex="-1" aria-hidden="true">${still(image, root, lazy)}</a>`
  : still(image, root, lazy)}
`)}  </div>
`)}</div>`;
