// Gives the index a different strapline each time the page loads. It runs straight after
// the strapline and before strapline.js sizes it, so the words don't flash from one to
// another. The original, written in templates/index.js, always comes first. If this can't
// run, it stays.
// The line breaks are set by hand, marked by slashes. Each strapline must have three lines,
// and the closer they are in length, the bigger and more even the text.
const NEW_STRAPLINES = [
  'The first rule of Friday Night / Film Club is nobody else cares / about Friday Night Film Club',
  'That’s two more people who / never ever need to see / another Pasolini film',
  'Quantum theory dictates it’s / impossible to know if Willem Dafoe / is in a film until you watch it',
  'Five films is sufficient to / constitute a subgenre if enough / people post about it on Reddit',
  'If you can’t stop thinking about / a film the next day, it probably / wasn’t as shit as you thought',
  'We don’t regret many things / in life, but choosing the theme / Utter Debauchery is one of them',
  'It turns out it is possible / to make a captivating film / about cleaning public toilets',
  'We’re also not sure where / George Lucas went wrong / after his directorial debut',
];

const straplineLines = [...document.querySelectorAll('.strapline .fit')];
const original = straplineLines.map(line => line.textContent).join(' / ');
const strapline = nextInTurn('straplines', [original, ...NEW_STRAPLINES], original).split(' / ');
straplineLines.forEach((line, i) => { line.textContent = strapline[i]; });
