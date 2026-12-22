// Mockup-only switcher for comparing versions of the Feature design.
// To add a version: copy the latest feature-vN folder and add it to this list.
const versions = ['feature-v1', 'feature-v2'];

const nav = document.createElement('nav');
nav.setAttribute('aria-label', 'Mockup versions');
nav.style.cssText = 'position:fixed;z-index:9;right:0;top:50%;transform:translateY(-50%);display:grid;font:500 13px/1 "Helvetica Neue",Helvetica,Arial,sans-serif';
versions.forEach((folder, i) => {
  const link = document.createElement('a');
  const current = location.pathname.includes(`/${folder}/`);
  link.href = `../${folder}/`;
  link.textContent = `V${i + 1}`;
  link.style.cssText = `padding:11px 9px;border:1px solid #111;background:${current ? '#111' : '#fff'};color:${current ? '#fff' : '#111'};outline:1px solid #888`;
  if (current) link.setAttribute('aria-current', 'page');
  // Carry the scroll position across, so the same spot can be compared.
  link.addEventListener('click', () => sessionStorage.setItem('compareScroll', scrollY));
  nav.append(link);
});
document.body.append(nav);

// Number keys switch too: 1 for V1, 2 for V2, and so on.
addEventListener('keydown', e => {
  if (!e.metaKey && !e.ctrlKey && !e.altKey) nav.children[e.key - 1]?.click();
});

const saved = sessionStorage.getItem('compareScroll');
sessionStorage.removeItem('compareScroll');
if (saved) document.fonts.ready.then(() => requestAnimationFrame(() => scrollTo(0, +saved)));
