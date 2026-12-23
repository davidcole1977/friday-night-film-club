// One still. They count as decoration, so their alt text is empty. With `lazy`,
// the browser waits to download it until it is about to be scrolled into view.
import { html } from './html.js';

export default ({ file, focus }, root, lazy) =>
  html`<img src="${root}images/${file}" alt=""${lazy && html` loading="lazy"`}${focus && html` style="--focus:${focus}"`}>`;
