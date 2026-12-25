// Sizes the strapline on the index. Its lines are all the same size, set by the longest,
// and the others fill the width with extra space between their letters.
// Unlike the big titles, this can't be worked out when the site is built, as the font
// depends on the device. It runs straight after the strapline, so the page doesn't jump.
const lines = [...document.querySelectorAll('.strapline .fit')];
const ruler = document.createElement('canvas').getContext('2d');

function fitStrapline() {
  const { fontFamily, fontWeight } = getComputedStyle(lines[0]);
  ruler.font = `${fontWeight} 100px ${fontFamily}`;
  // Measure the drawn letters, without the blank space built into their sides.
  const measured = lines.map(el => {
    const text = el.textContent.trim().toUpperCase(); // The strapline is uppercase in the CSS.
    const { actualBoundingBoxLeft: left, actualBoundingBoxRight: right } = ruler.measureText(text);
    return { el, gaps: text.length - 1, left, ink: left + right };
  });
  const longest = Math.max(...measured.map(({ ink }) => ink));
  // All in cqw, a percentage of the strapline's width, so it scales with the window.
  measured.forEach(({ el, gaps, left, ink }) => {
    el.style.fontSize = `${100 * 100 / longest}cqw`;
    el.style.marginLeft = `${100 * left / longest}cqw`;
    el.style.letterSpacing = `${100 * (1 - ink / longest) / gaps}cqw`;
    el.style.justifySelf = 'start'; // It was centred until now.
  });
}
fitStrapline();
// Devices without Helvetica Neue download a font instead, so measure again once it arrives.
document.fonts.addEventListener('loadingdone', fitStrapline);
