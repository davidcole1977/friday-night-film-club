// Returns a shuffled copy of a list. The header words use this too.
function shuffle(items) {
  const order = [...items];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

// Picks the next item from a list each time the page loads, for the title colours and
// straplines on the index. The items must be text.
// Each browser shuffles the list once, then goes through it in that same order for good.
// The saved list starts with the next item to show, which then moves to the end. It is
// shuffled again only if it's missing or the items have changed. If the browser blocks
// storage, this fails and stops the script that called it, so the page keeps its defaults.
// `first` is optional: an item to put at the start of the order instead of at random.
function nextInTurn(key, items, first) {
  let order = JSON.parse(localStorage.getItem(key)) || [];
  if (order.length !== items.length || !items.every(item => order.includes(item))) {
    order = shuffle(items);
    if (first) order = [first, ...order.filter(item => item !== first)];
  }
  const next = order.shift();
  localStorage.setItem(key, JSON.stringify([...order, next]));
  return next;
}
