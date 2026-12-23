// Mockup-only switcher between the index (0) and the test film nights.
// Hidden by default. Press B to show or hide it, along with the breakpoint debugger.
// To add a night: create its page and add it to this list.
const pages = ['index.html', 'almodovar.html', 'golden-age.html', 'eighties.html', 'tron.html', 'vampires.html'];

const nav = document.createElement('nav');
nav.setAttribute('aria-label', 'Mockup pages');
nav.style.cssText = 'position:fixed;z-index:9;right:0;top:50%;transform:translateY(-50%);display:none;text-align:center;font:500 13px/1 "Helvetica Neue",Helvetica,Arial,sans-serif';
const here = location.pathname.split('/').pop() || 'index.html';
pages.forEach((page, i) => {
  const link = document.createElement('a');
  const current = page === here;
  link.href = page;
  link.textContent = i;
  link.style.cssText = `padding:11px 12px;border:1px solid #111;background:${current ? '#111' : '#fff'};color:${current ? '#fff' : '#111'};outline:1px solid #888`;
  if (current) link.setAttribute('aria-current', 'page');
  nav.append(link);
});
document.body.append(nav);

// Number keys switch too, even while the switcher is hidden.
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key.toLowerCase() === 'b') nav.style.display = nav.style.display === 'none' ? 'grid' : 'none';
  else nav.children[e.key]?.click();
});
