// Gives the header on the index a different set of four descriptions each time the page
// loads. It runs straight after the header, so the words don't flash from one set to
// another. If it can't run, the set written in templates/index.js stays.
// Each set has two serious pairs, then one of either kind, then an irreverent one. The
// slash marks where a pair splits into its small line and its bold one. Phones hide the
// third pair.
const HEADER_WORDS = [
  'Challenging / Cinema, Cult / Classics, Baffling / Nonsense, Slightly / Dodgy',
  'Art / House, Provocative / Topics, Dead / Filmmakers, Gratuitous / Boobies',
  'World / Cinema, Obscure / Themes, Possibly / Polish, Weird-Ass / Shit',
  'Black / And white, Thought / Provoking, Deeply / Unsettling, European / Trash',
  'Cinematic / Masterworks, Hidden / Gems, Wanky / Crap, Klaus / Kinski',
  'Auteur / Theory, Grainy / Celluloid, Kuleshov / Effect, Pretentious / Guff',
  'Creative / Visionaries, Classic / Drama, Questionable / Prosthetics, Argh! / My eyes!',
  'Bold / Visions, Indie / Darlings, Mildly / Problematic, Animatronic / Gophers',
  'Classic / Hollywood, Niche / Subgenres, Double / Feature, Arbitrary / Ratings',
  'Experimental / Cinema, Dutch / Angles, Trashy / B movies, Grim / AF',
];

const pairs = nextInTurn('header-words', HEADER_WORDS).split(', ');

// Willem Dafoe keeps turning up on film nights, so he takes the last place on every 15th
// load, counted separately in each browser.
const loads = (Number(localStorage.getItem('header-loads')) + 1) % 15;
localStorage.setItem('header-loads', loads);
if (loads === 0) pairs[3] = 'Willem / Dafoe';

document.querySelectorAll('.masthead li').forEach((item, i) => {
  const [small, bold] = pairs[i].split(' / ');
  item.querySelector('small').textContent = small;
  item.lastChild.textContent = bold;
});
