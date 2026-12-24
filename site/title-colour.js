// Gives the title and strapline on the index a different bright colour each time the page loads.
// It runs before the page is drawn, so the title doesn't flash from one to another.
// All but the orange come from films on the site. Two are brightened, as the
// strapline's thin letters were hard to read in the originals.
const COLOURS = [
  '#f0338a', // pink, Bad Education
  '#55d83e', // green, Star Trek: First Contact
  '#f9da02', // yellow, Child of Peach
  '#b56cf5', // purple, The Thing, brightened
  '#e8b5c6', // pale pink, The Breakfast Club
  '#72dbdc', // aqua, Tron: Legacy
  '#ff6a3a', // orange, the poster for Oppenheimer
  '#5b84ff', // blue, Three Colours: Blue, brightened
];

// Never the same colour twice in a row. If the browser blocks storage, this stops
// here and they keep the usual text colour.
const last = localStorage.getItem('title-colour');
const choices = COLOURS.filter(colour => colour !== last);
const colour = choices[Math.floor(Math.random() * choices.length)];
localStorage.setItem('title-colour', colour);
document.documentElement.style.setProperty('--title', colour);
