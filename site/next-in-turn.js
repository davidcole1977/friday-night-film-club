// Picks the next item from a list each time the page loads, for the title colours and the
// header words on the index. The items must be text.
// Each browser shuffles the list once, then goes through it in that same order for good.
// The saved list starts with the next item to show, which then moves to the end. It is
// shuffled again only if it's missing or the items have changed. If the browser blocks
// storage, this fails and stops the script that called it, so the page keeps its defaults.
function nextInTurn(key, items) {
  let order = JSON.parse(localStorage.getItem(key)) || [];
  if (order.length !== items.length || !items.every(item => order.includes(item))) {
    order = [...items];
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
  }
  const next = order.shift();
  localStorage.setItem(key, JSON.stringify([...order, next]));
  return next;
}
