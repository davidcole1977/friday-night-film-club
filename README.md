# Friday Night Film Club

Website for Friday Night Film Club.

## Live site

The mockups are published at https://davidcole1977.github.io/friday-night-film-club/. The site updates by itself whenever a change to `mockups-poster/` is pushed to `main`.

## Building the site

The real site is generated from `nights.json` and isn't published yet. It needs [Node.js](https://nodejs.org) and nothing else:

```bash
node build.js
```

This writes the finished pages to `dist/`. Preview them with the `site` server in `.claude/launch.json` (port 4175). Never edit `dist/` by hand, as every build replaces it.

- `nights.json`: the film nights
- `images/`: the stills
- `templates/`: the HTML, with `index.js` for the index, `night.js` for a film night and `base.js` for what they share
- `site/`: the CSS and browser script

## Mockup tools

On any mockup page, press **B** to show or hide the mockup tools. They're hidden by default, including each time a page loads.

- **Breakpoint debugger** (bottom left): the current screen width and which breakpoint range is active.
- **Page switcher** (right): links to the index (0) and the test nights (1 to 5). The number keys do the same, even while the switcher is hidden.
