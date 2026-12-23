// Titles over this many characters run over two lines.
const MAX_ONE_LINE = 20;

// Break at the space that gives the most even lines. If even the best break is
// lopsided (one line under half the other), keep one line: a single short word
// stretched to full width would dwarf the rest of the title.
function splitTitle(text) {
  if (text.length <= MAX_ONE_LINE) return null;
  const words = text.split(/\s+/);
  let best = null;
  for (let i = 1; i < words.length; i++) {
    const lines = [words.slice(0, i).join(' '), words.slice(i).join(' ')];
    const [short, long] = lines.map(line => line.length).sort((a, b) => a - b);
    if (!best || short / long > best.balance) best = { lines, balance: short / long };
  }
  return best && best.balance >= 0.5 ? best.lines : null;
}

document.querySelectorAll('.fit').forEach(title => {
  const lines = splitTitle(title.textContent.trim());
  if (!lines) return;
  title.classList.remove('fit');
  title.replaceChildren(...lines.flatMap((line, i) => {
    const span = document.createElement('span');
    span.className = 'fit';
    span.textContent = line;
    return i ? [' ', span] : [span];
  }));
});

// Scale each .fit line so its visible letters exactly fill the container.
// Letters have blank space built into their sides, so measuring the text box
// would leave big titles slightly inset. Measure the drawn letters instead, and
// shift each line left to cancel the space before its first letter.
const ruler = document.createElement('canvas').getContext('2d');

function fit() {
  document.querySelectorAll('.fit').forEach(el => {
    ruler.font = `100px ${getComputedStyle(el).fontFamily}`;
    const ink = ruler.measureText(el.textContent.trim().toUpperCase()); // Titles are uppercase in the CSS.
    const scale = el.parentElement.getBoundingClientRect().width / (ink.actualBoundingBoxLeft + ink.actualBoundingBoxRight);
    el.style.fontSize = `${100 * scale}px`;
    el.style.marginLeft = `${ink.actualBoundingBoxLeft * scale}px`;
  });
}
document.fonts.ready.then(fit);
addEventListener('resize', fit);
