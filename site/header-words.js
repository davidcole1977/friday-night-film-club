// Gives the header on the index a different set of four descriptions each time the page
// loads. It runs straight after the header, so the words don't flash from one set to
// another. If it can't run, the set written in templates/index.js stays.
// Each browser builds its own sets from these lists on the first visit, saves them, then
// goes through them in the same order for good. It builds new ones only if the lists change.
// The slash marks where a pair splits into its small line and its bold one.
const HEADER_WORDS = {
  // Serious or academic: the language of film studies.
  serious: [
    'Auteur / Theory',
    'Kuleshov / Effect',
    'Dutch / Angles',
    'Grainy / Celluloid',
    'Experimental / Cinema',
    'World / Cinema',
    'Challenging / Cinema',
    'Provocative / Topics',
    'Cinematic / Masterworks',
    'Creative / Visionaries',
    'Bold / Visions',
    'Niche / Subgenres',
    'High / Concept',
  ],
  // Ordinary or sensible: how everyday people might talk about films.
  ordinary: [
    'Cult / Classics',
    'Classic / Hollywood',
    'Classic / Drama',
    'Art / House',
    'Hidden / Gems',
    'Indie / Darlings',
    'Black / And white',
    'Double / Feature',
    'Trashy / B movies',
    'Thought / Provoking',
    'Deeply / Unsettling',
    'Obscure / Themes',
  ],
  irreverent: [
    'Slightly / Dodgy',
    'Gratuitous / Boobies',
    'Weird-Ass / Shit',
    'European / Trash',
    'Klaus / Kinski',
    'Pretentious / Guff',
    'Argh! / My eyes!',
    'Animatronic / Gophers',
    'Arbitrary / Ratings',
    'Baffling / Nonsense',
    'Dead / Filmmakers',
    'Possibly / Polish',
    'Wanky / Crap',
    'Questionable / Prosthetics',
    'Mildly / Problematic',
  ],
};

// Builds as many sets as the lists allow without using a pair twice. The places are
// serious, ordinary, either, irreverent. The third takes the irreverent pairs left over
// from the fourth, then ordinary ones if those run out. Phones hide the third.
function buildSets() {
  const serious = shuffle(HEADER_WORDS.serious);
  const ordinary = shuffle(HEADER_WORDS.ordinary);
  const irreverent = shuffle(HEADER_WORDS.irreverent);
  const count = Math.min(serious.length, ordinary.length, irreverent.length,
    Math.floor((ordinary.length + irreverent.length) / 3));
  const spare = [...irreverent.slice(count), ...ordinary.slice(count)];
  const third = shuffle(spare.slice(0, count));
  return third.map((pair, i) => [serious[i], ordinary[i], pair, irreverent[i]]);
}

// Whether two pairs in a set have words that start with the same five letters, such as
// Provocative Topics and Thought Provoking, or Trashy B movies and European Trash.
function hasClash(set) {
  const starts = set.join(' ').toLowerCase().split(' ')
    .filter(word => word.length >= 5).map(word => word.slice(0, 5));
  return new Set(starts).size < starts.length;
}

// Whether a set is too wide for small tablets, going by the letters in its bold lines.
function isTooLong(set) {
  return set.reduce((total, pair) => total + pair.split(' / ')[1].length, 0) > 33;
}

const words = JSON.stringify(HEADER_WORDS);
let saved = JSON.parse(localStorage.getItem('header-words'));
if (saved?.words !== words) {
  let sets = buildSets();
  // The limit is only there in case the lists ever make a bad set unavoidable.
  const isBad = set => hasClash(set) || isTooLong(set);
  for (let i = 0; i < 500 && sets.some(isBad); i++) sets = buildSets();
  saved = { words, sets };
}

// The saved sets start with the next one to show, which then moves to the end.
const pairs = saved.sets.shift();
saved.sets.push([...pairs]);
localStorage.setItem('header-words', JSON.stringify(saved));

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
