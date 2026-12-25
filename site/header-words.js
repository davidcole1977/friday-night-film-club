// Gives the header on the index a different set of four descriptions each time the page
// loads. It runs straight after the header, so the words don't flash from one set to
// another. If it can't run, the set written in templates/index.js stays.
// Each set has two serious pairs, then two irreverent ones. The slash marks where a pair
// splits into its small line and its bold one. Phones hide the last pair.
const HEADER_WORDS = [
  'Challenging / Cinema, Cult / Classics, Baffling / Nonsense, Slightly / Dodgy',
  'Art / House, Provocative / Topics, Dead / Filmmakers, Gratuitous / Boobies',
  'World / Cinema, Obscure / Themes, Possibly / Polish, Weird-Ass / Shit',
  'Black / And white, Thought / Provoking, Deeply / Unsettling, European / Trash',
  'Cinematic / Masterworks, Hidden / Gems, Wanky / Crap, Klaus / Kinski',
  'Auteur / Theory, Grainy / Celluloid, Arty / Farty, WTF / Dude?',
  'Creative / Visionaries, Classic / Drama, Questionable / Prosthetics, Argh! / My eyes!',
  'Bold / Visions, Indie / Darlings, Mildly / Problematic, Animatronic / Gophers',
];

const pairs = nextInTurn('header-words', HEADER_WORDS).split(', ');

// Willem Dafoe keeps turning up on film nights, so he takes the last place on every 15th
// load, counted separately in each browser. The class makes phones hide the third pair
// instead, so he shows there too.
const loads = (Number(localStorage.getItem('header-loads')) + 1) % 15;
localStorage.setItem('header-loads', loads);
if (loads === 0) {
  pairs[3] = 'Willem / Dafoe';
  document.querySelector('.masthead ul').classList.add('wildcard');
}

document.querySelectorAll('.masthead li').forEach((item, i) => {
  const [small, bold] = pairs[i].split(' / ');
  item.querySelector('small').textContent = small;
  item.lastChild.textContent = bold;
});
