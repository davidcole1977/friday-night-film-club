# Friday Night Film Club

A website recording the films watched on a regular film night. It will replace a Tumblr blog.

This file holds decisions and reasons that the code doesn't show. Exact sizes, spacing and breakpoints live in `mockups-poster/style.css`; don't copy them here.

## The brief

- Mainly for the club itself, though anyone can visit. No adverts.
- Very visual: lots of film stills, very little text.
- The basic unit is the **night**: a theme, a date and its films. Usually two films, but it can vary.
- Inspired by film and event posters and Swiss typography, but each night is a normal web page, not a poster.
- Only the owner adds nights. Editing files is fine for now; an admin screen is wanted later.

## Where things stand

One design has been chosen. It is a static HTML and CSS mockup in `mockups-poster/`, being tested with five real film nights:

| Page | Night | Films |
|---|---|---|
| `almodovar.html` | Pedro Almodóvar | Live Flesh, Bad Education |
| `golden-age.html` | The golden age of Hollywood | The Maltese Falcon, On the Waterfront |
| `eighties.html` | The most eighties film ever | Caddyshack, The Breakfast Club |
| `tron.html` | Tron | Tron, Tron: Legacy |
| `vampires.html` | Vampires, but not the one with… | What We Do in the Shadows, Shadow of the Vampire |

- The vampires theme is deliberately very long, to stress-test titles.
- Dates are made up. Film credits are real and should be checked, not guessed.
- `index.html` links to all five, each with one still, its films and its theme. Add new nights there and in `pages.js`.
- "Previous night" links run through the pages in the order above, then loop.
- `pages.js` (page switcher) and `breakpoints.js` (width indicator) are mockup tools, not part of the design.

Preview with the `mockups-poster` server in `.claude/launch.json` (port 4174). The browser caches hard, so force a refresh after editing.

Pushing to `main` publishes `mockups-poster/` to GitHub Pages, so only merge and push when the owner asks.

## Design rules

- **It must work for any film.** No type sizes, spacing or tweaks for one particular film. If something doesn't fit, change the rule or the content.
- **Same role, same style.** When changing an element, change everything that does the same job. Use the shared CSS variables.
- **Spacing means the CSS values.** Matching gaps means giving them the same CSS value. Don't trim text or adjust values to make gaps match by eye unless asked.
  - **Agreed exception:** `fit.js` shifts big titles slightly left so the first letter lines up exactly with the edge of the photos. The owner asked for this, so keep it.
  - **Agreed exception:** the large text (theme and film titles, dates, and the titles in links to other nights) has the empty space above and below its letters trimmed with `text-box`, because it is sized differently from the rest. Don't trim anything else.
- Don't make all the text scale with the screen. Only large type does.
- Black page, no site header. Each night just has a small "All the nights" link to the index, top left.
- "Chosen by **Name**" goes above each film title, naming the club member who picked the film.
- Film details are director, year, country and length. List one main country only. On phones, length is hidden, not country.
- No verdicts, ratings or press quotes.
- `fit.js` sizes every big title to the exact width of the photos and decides where long titles break. Don't set title sizes or line breaks by hand.

### Title colours

- Set `--c` on the film's `<article>`, sampled from its own stills. Prefer a colour that runs through several of them.
- Black-and-white films have no `--c`, so they use the default `--fg`.

### Credits

- Put a `<wbr>` between names, not a space.
- The exception is the opening "A film by" line, where the directors and film title read as one piece of text (`class="group"`), with ordinary spaces and an ampersand between two directors.
- Every other credit, including "Directed by", lists names separately with no ampersand.

## Images

- Use film stills. No posters as a rule; a few publicity shots have been accepted because they look good.
- Up to about 10 per film. A little cropping is fine.

### Rows

- One or two images per row: `full`, `half` (50-50), `two-three` (2/5 + 3/5) or `three-two` (3/5 + 2/5).
- **Never stack two 50-50 rows.** Make one of them 2/5 + 3/5.
- Give full-width rows to large, sharp images and to group scenes that need the space. Put small, soft or squarer images in pairs.
- In uneven rows, single faces crop well. Avoid shots with people right across the frame.

### Still to decide

- Row order: alternate one big image and one pair, or one big image then two pairs (as on The Breakfast Club)?
- Very wide films lose their sides in the 16:9 full-width slot (about a fifth on Tron). Add a wider slot?
- Squarer photos lose their top or bottom at full width. Always put them in pairs?
- A minimum image size for full-width rows?

### Adding stills

1. Copy them to `mockups-poster/images/` as `film-title-1.jpg`, `film-title-2.jpg` and so on. Convert AVIF to JPEG (`sips` can do this).
2. Lay them out using the row rules, and write a short `alt` description for each.
3. Set `--focus` (an `object-position` value) where the default centre crop cuts off a head or something important.
4. Choose the title colour.
5. Check phone, tablet and desktop widths.
6. Leave out, and mention, any still that seems to come from a different film. It has happened twice.

## Later

- Agree the image row rules above.
- Find a home for the links All the Films and About the Eejits. The footer has been suggested.
- Build the real site. Current thinking: a static site, with a folder of images and a text file for each night.
