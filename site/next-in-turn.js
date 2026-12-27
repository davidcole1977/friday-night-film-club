// Picks the next item from a list each time the page loads, for the title colours,
// straplines and header words on the index. Everyone sees them in the order they are
// listed, then from the start again. The number of the next item, counting from 0, is
// saved in the browser under `key`. If the browser blocks storage, this fails and stops
// the script that called it, so the page keeps its defaults.
function nextInTurn(key, items) {
  const number = (Number(localStorage.getItem(key)) || 0) % items.length;
  localStorage.setItem(key, number + 1);
  return items[number];
}
