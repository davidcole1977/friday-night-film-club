// How big titles break into lines. Lengths are in characters.
const MAX_ONE_LINE = 20;  // Longer titles run over two lines or more…
const LINE_LENGTH = 25;   // …adding a line for roughly every 25 characters,
const LINE_LENGTH_SMALL = 18; // or every 18 on small screens.
const smallScreen = matchMedia('(max-width: 760px)'); // Same breakpoint as style.css.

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
function splitTitle(text) {
  if (text.length <= MAX_ONE_LINE) return [text];
  const words = text.split(/\s+/);
  const target = Math.max(2, Math.ceil(text.length / (smallScreen.matches ? LINE_LENGTH_SMALL : LINE_LENGTH)));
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

// The strapline on the index has its own breaks: how many words go on each line.
function splitByCount(text, counts) {
  const words = text.split(/\s+/);
  return counts.split(' ').map(count => words.splice(0, count).join(' '));
}

const titles = [...document.querySelectorAll('.fit, [data-lines]')].map(el => ({ el, text: el.textContent.trim() }));

function breakLines() {
  titles.forEach(({ el, text }) => {
    const counts = el.dataset.lines;
    const lines = counts ? splitByCount(text, counts) : splitTitle(text);
    el.removeAttribute('style');
    el.classList.toggle('fit', lines.length === 1);
    if (lines.length === 1) return el.replaceChildren(text);
    el.replaceChildren(...lines.flatMap((line, i) => {
      const span = document.createElement('span');
      span.className = 'fit';
      span.textContent = line;
      return i ? [' ', span] : [span];
    }));
  });
}
breakLines();

// Scale each .fit line so its visible letters exactly fill the container.
// Letters have blank space built into their sides, so measuring the text box
// would leave big titles slightly inset. Measure the drawn letters instead, and
// shift each line left to cancel the space before its first letter.
const ruler = document.createElement('canvas').getContext('2d');

function fit() {
  const lines = [...document.querySelectorAll('.fit')].map(el => {
    const { fontFamily, fontWeight } = getComputedStyle(el);
    const text = el.textContent.trim().toUpperCase(); // All of these lines are uppercase in the CSS.
    ruler.font = `${fontWeight} 100px ${fontFamily}`;
    const { actualBoundingBoxLeft: left, actualBoundingBoxRight: right } = ruler.measureText(text);
    const width = el.parentElement.getBoundingClientRect().width;
    return { el, text, left, ink: left + right, width, scale: width / (left + right) };
  });
  // The strapline's lines are all the same size, set by the longest. The others fill
  // the width with extra space between their letters.
  const strapline = lines.filter(({ el }) => el.closest('.strapline'));
  const smallest = Math.min(...strapline.map(line => line.scale));
  strapline.forEach(line => { line.scale = smallest; });

  lines.forEach(({ el, text, left, ink, width, scale }) => {
    el.style.fontSize = `${100 * scale}px`;
    el.style.marginLeft = `${left * scale}px`;
    el.style.letterSpacing = `${(width - ink * scale) / (text.length - 1)}px`; // 0 for titles
  });
}
document.fonts.ready.then(fit);
smallScreen.addEventListener('change', () => { breakLines(); fit(); });
addEventListener('resize', fit);
