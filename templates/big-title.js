// The big titles. Each line is sized to fill the width of the photos. That is worked
// out here from the measurements of the font, Anton, so that titles are the right size
// from the start and the page doesn't jump.
import { readFileSync } from 'node:fs';
import { html } from './html.js';

// In thousandths of the font size. For each letter: its width, and the blank space
// built into its left and right sides. Kerning is the adjustment between some pairs.
// They were measured in a browser. If the font changes, measure them again.
const { glyphs, kerning } = JSON.parse(readFileSync(new URL('./anton.json', import.meta.url), 'utf8'));

const letters = text => [...text.toUpperCase()]; // Titles are uppercase in the CSS.
export const unknownLetters = text => letters(text).filter(letter => !glyphs[letter]);

// How big titles break into lines. Lengths are in characters.
const MAX_ONE_LINE = 20;  // Longer titles run over two lines or more…
const LINE_LENGTH = 25;   // …adding a line for roughly every 25 characters,
const LINE_LENGTH_SMALL = 18; // or every 18 on small screens.

// Every way of dividing the words into this many lines.
function* divide(words, count) {
  if (count === 1) return yield [words.join(' ')];
  for (let i = 1; i <= words.length - count + 1; i++) {
    for (const rest of divide(words.slice(i), count - 1)) yield [words.slice(0, i).join(' '), ...rest];
  }
}

// "Killers, or Pardon": the first word belongs to the phrase on the line above.
const startsWithLeftover = line => /^\S+[,:;.!?] /.test(line);

// Choose the breaks that give the most even lines without splitting off the last
// word of a phrase. If even the best is lopsided (one line under half another),
// use fewer lines: a short word stretched to full width would dwarf the rest.
function splitTitle(text, lineLength) {
  if (text.length <= MAX_ONE_LINE) return [text];
  const words = text.split(/\s+/);
  const target = Math.max(2, Math.ceil(text.length / lineLength));
  for (let count = Math.min(target, words.length); count > 1; count--) {
    let best = null;
    for (const lines of divide(words, count)) {
      if (lines.slice(1).some(startsWithLeftover)) continue;
      const lengths = lines.map(line => line.length);
      const balance = Math.min(...lengths) / Math.max(...lengths);
      if (!best || balance > best.balance) best = { lines, balance };
    }
    if (best && best.balance >= 0.5) return best.lines;
  }
  return [text];
}

// --size makes the visible letters exactly fill the width, as a percentage of it.
// The CSS centres each line, and --shift corrects that for any difference between the
// blank space before the first letter and after the last.
function line(text) {
  const all = letters(text);
  const width = all.reduce((sum, letter, i) => sum + glyphs[letter][0] + (kerning[all[i - 1] + letter] ?? 0), 0);
  const before = glyphs[all[0]][1];
  const after = glyphs[all.at(-1)][2];
  const size = (100_000 / (width - before - after)).toFixed(4);
  const shift = ((after - before) / 1000).toFixed(4);
  return html`<span class="fit" style="--size:${size};--shift:${shift}">${text}</span> `;
}

// A title that breaks differently on small screens is written twice, and the CSS shows
// one or the other.
export default (tag, text) => {
  const large = splitTitle(text, LINE_LENGTH);
  const small = splitTitle(text, LINE_LENGTH_SMALL);
  const lines = large.join('\n') === small.join('\n')
    ? html`<span class="lines">${large.map(line)}</span>`
    : html`<span class="lines large">${large.map(line)}</span><span class="lines small">${small.map(line)}</span>`;
  return html`<div class="fit-box"><${tag}>${lines}</${tag}></div>`;
};
