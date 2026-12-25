# Friday Night Film Club

Website for Friday Night Film Club.

## Live site

https://davidcole1977.github.io/friday-night-film-club/

Every push to `main` builds the site on GitHub and publishes it, unless it only changes `.md` files or the mockups. If something in the data is wrong, the build fails and the live site stays as it was: the Actions tab on GitHub shows what to fix.

## Building the site

The site is generated from `nights.json`. To build it on your own computer, you need [Node.js](https://nodejs.org) and nothing else:

```bash
node build.js
```

This writes the finished pages to `dist/`. Preview them with the `site` server in `.claude/launch.json` (port 4175). Never edit `dist/` by hand, as every build replaces it.

- `nights.json`: the film nights
- `images/`: the stills
- `templates/`: the HTML, with `index.js` for the index, `night.js` for a film night and `base.js` for what they share
- `site/`: the CSS, browser scripts and title font

On any page, press **B** to show or hide the breakpoint debugger (bottom left): the current screen width and which breakpoint range is active. It's hidden by default, and the browser remembers your choice.

## Mockups

The original mockups are in `mockups-poster/`, kept for reference. They aren't published: view them with the `mockups-poster` server in `.claude/launch.json` (port 4174).

On any mockup page, press **B** to show or hide the mockup tools. They're hidden by default, including each time a page loads.

- **Breakpoint debugger** (bottom left): the current screen width and which breakpoint range is active.
- **Page switcher** (right): links to the index (0) and the test nights (1 to 5). The number keys do the same, even while the switcher is hidden.
