// Gives the title on the index a different bright colour each time the page loads.
// It runs before the page is drawn, so the title doesn't flash from one to another.
// All but the orange come from films on the site. Two are
// brightened, from when the thin strapline shared the colour.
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
// here and the title keeps the usual text colour.
const last = localStorage.getItem('title-colour');
const choices = COLOURS.filter(colour => colour !== last);
const colour = choices[Math.floor(Math.random() * choices.length)];
localStorage.setItem('title-colour', colour);
document.documentElement.style.setProperty('--title', colour);
