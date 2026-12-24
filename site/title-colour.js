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
  '#53b3f0', // sky blue, Tron
  '#e5a831', // amber, The Great Hip Hop Hoax
  '#af62aa', // plum, The Abominable Dr. Phibes
  '#5cae77', // jade, Caddyshack
  '#c98b55', // tan, Annie Hall
  '#679aa6', // slate teal, Rear Window
  '#f3cfa0', // cream, Three Colours: White
  '#9fb56a', // olive, Columbus
];

// Each browser shuffles the colours once, then goes through them in that same order for
// good. The saved list starts with the next colour to show, which then moves to the end.
// It is shuffled again only if it's missing or the colours above have changed. If the
// browser blocks storage, this stops here and the title keeps the usual text colour.
let order = JSON.parse(localStorage.getItem('title-colours')) || [];
if (order.length !== COLOURS.length || !COLOURS.every(colour => order.includes(colour))) {
  order = [...COLOURS];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
}
const colour = order.shift();
localStorage.setItem('title-colours', JSON.stringify([...order, colour]));
document.documentElement.style.setProperty('--title', colour);
