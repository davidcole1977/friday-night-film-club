// Gives the header on the index a different set of word pairs each time the page loads. It
// runs straight after the header, so the words don't flash from one set to another.
// Only the first two pairs change. The other two are written in templates/index.js.
// Everyone sees the sets in this order, starting with the first, which is also written in
// templates/index.js. If the browser blocks storage, this stops and that set stays.
// The slash marks where a pair splits into its small line and its bold one.
const HEADER_WORDS = [
  'Challenging / Cinema, Obscure / Themes',
  'Cult / Classics, Provocative / Topics',
  'World / Cinema, European / Trash',
  'Cinematic / Masterworks, Grainy / Celluloid',
  'Trashy / B movies, Gratuitous / Boobies',
  'Creative / Visionaries, Indie / Darlings',
  'Willem / Dafoe, Klaus / Kinski',
  'Questionable / Prosthetics, Animatronic / Gophers',
  'Classic / Hollywood, Hidden / Gems',
  'Experimental / Cinema, Dutch / Angles',
  'Bold / Visions, Niche / Subgenres',
];

const headerItems = document.querySelectorAll('.masthead li');
nextInTurn('header-set', HEADER_WORDS).split(', ').forEach((pair, i) => {
  const [small, bold] = pair.split(' / ');
  headerItems[i].querySelector('small').textContent = small;
  headerItems[i].lastChild.textContent = bold;
});
