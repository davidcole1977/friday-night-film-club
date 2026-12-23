// Mockup-only switcher between the index (0) and the test film nights.
// Hidden by default. Press B to show or hide it, along with the breakpoint
// debugger: breakpoints.js handles that key for both.
// To add a night: create its page and add it to this list, with the key that opens it.
// V is version 2 of the Almodóvar page, for comparing with version 1.
const pages = [['0', 'index.html'], ['1', 'almodovar.html'], ['v', 'almodovar-v2.html'], ['2', 'golden-age.html'], ['3', 'eighties.html'], ['4', 'tron.html'], ['5', 'vampires.html']];
const links = {};

const nav = document.createElement('nav');
nav.setAttribute('aria-label', 'Mockup pages');
nav.style.cssText = 'position:fixed;z-index:9;right:0;top:50%;transform:translateY(-50%);display:none;text-align:center;font:500 13px/1 "Helvetica Neue",Helvetica,Arial,sans-serif';
const here = location.pathname.split('/').pop() || 'index.html';
pages.forEach(([key, page]) => {
  const link = document.createElement('a');
  const current = page === here;
  link.href = page;
  link.textContent = key.toUpperCase();
  link.style.cssText = `padding:11px 12px;border:1px solid #111;background:${current ? '#111' : '#fff'};color:${current ? '#fff' : '#111'};outline:1px solid #888`;
  if (current) link.setAttribute('aria-current', 'page');
  links[key] = link;
  nav.append(link);
});
document.body.append(nav);

// The same keys switch too, even while the switcher is hidden.
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  links[e.key.toLowerCase()]?.click();
});
