// Helpers shared by the templates.

const escapes = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };

class Html {
  constructor(text) { this.text = text; }
  toString() { return this.text; }
}

// Lists are joined together, and anything empty is left out.
const render = value => {
  if (Array.isArray(value)) return value.map(render).join('');
  if (value === undefined || value === null || value === false) return '';
  return value instanceof Html ? value.text : String(value).replace(/[&<>"]/g, c => escapes[c]);
};

// Put html before a template's opening backtick. Values from the data are made
// safe to use in HTML, so an ampersand in a title can't break the page.
export const html = (strings, ...values) =>
  new Html(strings.reduce((page, string, i) => page + render(values[i - 1]) + string));

// ['A', 'B', 'C'] becomes ['A,', 'B', '& C'].
export const listParts = items => items.map((item, i) => {
  if (i && i === items.length - 1) return `& ${item}`;
  return i < items.length - 2 ? `${item},` : item;
});
