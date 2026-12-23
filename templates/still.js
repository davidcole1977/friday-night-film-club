// One still. They count as decoration, so their alt text is empty.
import { html } from './html.js';

export default ({ file, focus }, root) =>
  html`<img src="${root}images/${file}" alt=""${focus && html` style="--focus:${focus}"`}>`;
