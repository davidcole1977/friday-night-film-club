// Mockup-only breakpoint indicator: shows the current width, height and range.
// The ranges come from the page's own media queries, so they stay up to date.
// Hidden by default. Press B to show or hide it, along with the page switcher
// (`nav`, from pages.js) on pages that have one. The browser remembers the choice from page to page.
const starts = new Set([0]);
for (const sheet of document.styleSheets) {
  let rules = [];
  try { rules = sheet.cssRules; } catch { continue; } // Other sites' stylesheets can't be read.
  for (const rule of rules) {
    if (!(rule instanceof CSSMediaRule)) continue;
    for (const [, type, px] of rule.conditionText.matchAll(/(min|max)-width:\s*(\d+)px/g)) {
      starts.add(type === 'min' ? +px : +px + 1);
    }
  }
}
const ranges = [...starts].sort((a, b) => a - b);

const bar = document.createElement('div');
bar.setAttribute('aria-hidden', 'true');
bar.style.cssText = 'position:fixed;z-index:9;left:0;bottom:0;display:none;pointer-events:none;white-space:nowrap;font:500 11px/1 "Helvetica Neue",Helvetica,Arial,sans-serif;font-variant-numeric:tabular-nums';
const size = document.createElement('b');
size.style.cssText = 'padding:8px;min-width:12ch;text-align:center;background:#ffe14d;color:#111';
bar.append(size);
const cells = ranges.map((start, i) => {
  const cell = document.createElement('span');
  const next = ranges[i + 1];
  cell.textContent = !next ? `${start}+` : start ? `${start}–${next - 1}` : `≤${next - 1}`;
  bar.append(cell);
  return cell;
});
const hint = document.createElement('span');
hint.innerHTML = '<code style="font:600 11px/1 ui-monospace,Menlo,monospace;color:#fff">b</code> to hide';
hint.style.cssText = 'padding:8px;background:#111;color:#bbb';
bar.append(hint);
function showBreakpoint() {
  size.textContent = `${innerWidth} × ${innerHeight}px`;
  const active = ranges.findLastIndex(start => matchMedia(`(min-width: ${start}px)`).matches);
  cells.forEach((cell, i) => {
    cell.style.cssText = `padding:8px;background:${i === active ? '#ffe14d' : '#333'};color:${i === active ? '#111' : '#bbb'}`;
  });
}
showBreakpoint();
addEventListener('resize', showBreakpoint);
document.body.append(bar);
function showDebugger() {
  const on = localStorage.getItem('debugger') === 'on';
  bar.style.display = on ? 'flex' : 'none';
  if (typeof nav !== 'undefined') nav.style.display = on ? 'grid' : 'none';
}
addEventListener('pageshow', showDebugger); // Also runs when going back to a page.
showDebugger();
addEventListener('keydown', e => {
  if (e.key.toLowerCase() !== 'b' || e.metaKey || e.ctrlKey || e.altKey) return;
  localStorage.setItem('debugger', localStorage.getItem('debugger') === 'on' ? 'off' : 'on');
  showDebugger();
});
