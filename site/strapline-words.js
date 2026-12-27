// Gives the index a different strapline each time the page loads. It runs straight after
// the strapline and before strapline.js sizes it, so the words don't flash from one to
// another. They are shown in this order, after the original, which is written in
// templates/index.js. If this can't run, the original stays.
// The line breaks are set by hand, marked by slashes. Each strapline must have three lines,
// and the closer they are in length, the bigger and more even the text.
const NEW_STRAPLINES = [
  'The first rule of Friday Night / Film Club is nobody else cares / about Friday Night Film Club',
  'That’s two more people who / never, ever need to see / another film by Pasolini',
  'In any film there’s a non-zero / chance that Willem Dafoe will / turn up to change a light bulb',
  'Five films is sufficient to / constitute a subgenre if enough / people post about it on Reddit',
  'If you can’t stop thinking about / a film the next day, it probably / wasn’t as shit as you thought',
  'We don’t regret many things / in life, but choosing the theme / Utter Debauchery is one of them',
  'If a filmmaker is competent enough, / it’s possible to make incredible art / based on cleaning public toilets',
  'We’re also not sure where / George Lucas went wrong / after his directorial debut',
  'If Buster Keaton made great movies / with hand-cranked cameras and no / sound, what’s Michael Bay’s excuse?',
  'The cast and crew dying because / the location had to be just right / – that’s dedication to your art',
];

const straplineLines = [...document.querySelectorAll('.strapline .fit')];
const original = straplineLines.map(line => line.textContent).join(' / ');
const strapline = nextInTurn('straplines', [original, ...NEW_STRAPLINES]).split(' / ');
straplineLines.forEach((line, i) => { line.textContent = strapline[i]; });
