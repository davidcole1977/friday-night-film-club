# Friday Night Film Club

The website of a regular film night: what was watched, when, and who chose it.

**Live site:** https://fridaynightfilmclub.com/

It is a static site with no database, admin screen or packages to install. One script, `build.js`, turns `nights.json`, the photos and some templates into finished pages, and GitHub Pages hosts them.

- [Getting started](#getting-started)
- [Adding and editing content](#adding-and-editing-content)
- [How the site behaves](#how-the-site-behaves)
- [Publishing](#publishing)
- [How the code is organised](#how-the-code-is-organised)
- [Changing the design or code](#changing-the-design-or-code)
- [Mockups](#mockups)

## Getting started

You need [Node.js](https://nodejs.org), version 20.11 or later. GitHub builds the site with version 24.

1. Get a copy of the project:

   ```bash
   git clone https://github.com/davidcole1977/friday-night-film-club.git
   ```

2. In its folder, build the site:

   ```bash
   node build.js
   ```

3. Preview it. Any local web server will do. This one needs Python 3:

   ```bash
   python3 -m http.server 4175 --directory dist
   ```

4. Open http://localhost:4175.

After each change, build again and refresh the page. If you still see the old version, force a refresh (Cmd+Shift+R in Chrome on a Mac).

The finished pages go in `dist/`. Never edit them by hand, as every build replaces them. They aren't kept in Git.

## Adding and editing content

All the words are in `nights.json`, and all the photos are in `images/`. If you use [Claude Code](https://claude.com/claude-code), two skills guide you through the common jobs, from collecting the details to publishing:

- `/add-film-night` adds a new night.
- `/update-film-photos` adds, replaces, removes or reorders a film's photos.

To do it by hand, follow the rest of this section.

### Add a night

1. Put the photos in `images/`, named after the film: `live-flesh-1.jpg`, `live-flesh-2.jpg` and so on.
2. Add the night to `nights.json`. It's easiest to copy an existing one. This example has a single film:

   ```json
   {
     "id": "almodovar",
     "theme": "Pedro Almodóvar",
     "chosenBy": "Scott Campbell",
     "date": "2026-12-11",
     "films": [
       {
         "title": "Live Flesh",
         "year": 1997,
         "country": "Spain",
         "minutes": 103,
         "chosenBy": "Scott Campbell",
         "ratings": [
           { "name": "Scott Campbell", "rating": 2 },
           { "name": "David Cole", "rating": 3 }
         ],
         "colour": "#e3202e",
         "credits": {
           "directors": ["Pedro Almodóvar"],
           "actors": ["Liberto Rabal", "Francesca Neri"],
           "writers": ["Pedro Almodóvar"],
           "cinematographers": ["Affonso Beato"],
           "editors": ["José Salcedo"],
           "composers": ["Alberto Iglesias"]
         },
         "customCredits": [
           { "label": "Based on the novel by", "people": ["Ruth Rendell"] }
         ],
         "mainStill": { "file": "live-flesh-1.jpg" },
         "additionalStills": [
           { "file": "live-flesh-2.jpg" },
           { "file": "live-flesh-3.jpg", "focus": "50% 10%" }
         ]
       }
     ]
   }
   ```

3. Build and preview. If something is missing or wrong, the build stops and lists the problems.
4. Check the night's page and the index at phone, tablet and desktop widths.

**The night**

| Field | What to enter |
|---|---|
| `id` | The page's address, such as `/almodovar/`. Lowercase letters, numbers and hyphens. Don't change it once published, or existing links will break. |
| `theme` | The night's title, or `null` if it has no theme. A night without a theme must have exactly one film, and its page uses the film's title instead. |
| `chosenBy` | Who chose the theme, or `null` if there is no theme. This is kept as a record, but not shown on the site. |
| `date` | The date of the film night, as `YYYY-MM-DD`, or `null` if it isn't known. |
| `films` | The films, in the order they were watched. |

**Each film**

| Field | What to enter |
|---|---|
| `title`, `year`, `minutes` | The title, the year of release and the length. |
| `country` | The main country only. |
| `chosenBy` | Who chose the film. Enter `TBC` if it isn't known yet. |
| `ratings` | Optional. A list of club members' ratings of the film. Each one has a `name` (the full name, though the page shows only the first) and a `rating`, a whole number from 1 to 5. They only appear on the page if there are at least two and none of them is missing its `name` or `rating`. Leave the field out if nobody has rated the film. |
| `contentWarnings` | Optional. A list of warnings about mature content, in lowercase, such as `["partial nudity", "bloody gore"]`. Use the same wording for the same thing on every film. The index shows them below the night's title, listing each one once even if several of its films have it. Leave the field out if there are none. |
| `colour` | The colour of the film's title, taken from its photos. Leave it out for black-and-white films. |
| `credits` | Lists of names. Only `directors` is required, and only the six kinds in the example are allowed. |
| `customCredits` | Optional. Any other credits, with the exact wording to show. |
| `mainStill` | The film's main photo. It also appears on the index. The first film's is used when the page is shared. |
| `additionalStills` | The other photos, in order. Use `[]` if there are none. |

**The order on the index** is newest first. Nights without a date come last, in the order they appear in `nights.json`.

### Photos

- Use stills from the film, not posters.
- Each film shows up to 8 photos: the main one and the first 7 of the others. Any more in the list are spares, and aren't shown.
- Use photos at least 1280px wide for the main photo and any that fill the full width of the page. Visitors download the original files, so avoid needlessly large ones.
- The build chooses the layout from the number of photos. You can only change which photos are used and their order.
- Photos are cropped to fit. If something important is cut off, set `focus` to the part to keep, as distances from the left and the top. For example, `"50% 10%"` keeps the top middle.
- When replacing a photo, give the new file a new name. Otherwise browsers may keep showing the old one.

`CLAUDE.md` has more on choosing photos and which shapes suit each place, under "Images".

### Correct a mistake

Edit `nights.json`, build, check the page and publish.

## How the site behaves

Some of what the site does isn't obvious from looking at it. All of this is deliberate.

### Things that change on each visit

These are only on the index, and change every time the page loads:

- **The title's colour** goes through 16 colours, nearly all taken from films on the site. They are listed in `site/title-colour.js`, in an order that keeps similar colours apart.
- **The strapline under the title** goes through nine versions. The original, "Two friends get together to watch the films…", always comes first and is in `templates/index.js`. The others are in `site/strapline-words.js`.
- **The first two word pairs in the header** go through 11 sets. They are listed in `site/header-words.js`. The first set is also in `templates/index.js`, with the last two pairs, which never change.

Everyone sees each list in the order it's written, starting with the first item, then from the start again. Nothing is random. The browser's local storage keeps your place in each list, so clearing the site's data starts them all again. If storage is blocked, the title, strapline and header stay the same on every load.

### Links and hovering

- Hovering over a link to a night fades its big title to the `colour` of the night's first film that has one. If they are all black and white, it turns pure white.
- On the index, the photos, film names and theme are separate links to the same page. The space around them isn't clickable.
- The link at the foot of a night's page goes to the next one down the index. It says "Previous theme", or "Previous film" if that night has no theme. The last page has no link.

### Layout

- **Photo layouts vary on purpose.** Most numbers of photos have two layouts, A and B. If films on the same night show the same number, they take turns. Adding or removing one film's photos can therefore rearrange another's.
- **The main photo isn't always first** on a night's page. The build puts it in a large space, which may be at the end.
- **Every second film** on a night has a slightly lighter background, to tell it apart from the one before.
- **Long titles** can break into different lines on phones.
- **Phones leave some things out:** the film's length, and one of the header's four word pairs. This is always the third.
- **On the index, the photos of a two-film night** are stacked on phones and side by side on larger screens.

### Loading

- On the index, only the first night's photos load straight away. The rest load as you scroll towards them.
- The space for a big title stays blank until its font arrives. If that takes more than about three seconds, another font is used in the meantime.

## Publishing

**Pushing to `main` publishes the site**, so make changes on a branch and merge them when they're ready.

1. Create a branch:

   ```bash
   git switch -c my-change
   ```

2. Make your changes, then build and check them.
3. Commit them, merge the branch into `main` and push.
4. Watch the build on the repository's [Actions page](https://github.com/davidcole1977/friday-night-film-club/actions), then check the live site.

The site is hosted on GitHub Pages, with fridaynightfilmclub.com as its custom domain. The old address, https://davidcole1977.github.io/friday-night-film-club/, redirects there.

GitHub builds the site itself, following `.github/workflows/`. It doesn't build if the push only changes `.md` files or the mockups.

**If publishing fails,** the live site stays as it was. Open the failed run on the Actions page:

- If the build step failed, it lists what to fix. Fix it and push again.
- If a later step failed, the problem is probably on GitHub's side. Choose "Re-run jobs".

**To undo a published change,** revert its commit with `git revert` and push.

## How the code is organised

| Path | What it holds |
|---|---|
| `nights.json` | Every night and film |
| `images/` | The photos |
| `build.js` | The build: checks the data, sorts the nights, chooses the photo layouts and writes the pages |
| `templates/` | The HTML. `index.js` is the index, `night.js` is a night's page and `base.js` is what they share |
| `templates/big-title.js` | Sizes the big titles and breaks them into lines, using the font measurements in `anton.json` |
| `site/` | The CSS, browser scripts and fonts, copied to `dist/` as they are |
| `mockups-poster/` | The original design mockups |
| `CLAUDE.md` | Design decisions and the reasons for them, the to-do list, and instructions for Claude Code |
| `.claude/` | The Claude Code skills and preview settings |
| `.github/workflows/` | How GitHub builds and publishes the site |

## Changing the design or code

**Read `CLAUDE.md` first.** It isn't only for Claude: it records what was decided and why, including ideas that were tried and turned down.

A few things to know:

- **Breakpoint debugger:** press **B** on any page to show or hide the screen size and the current breakpoint. It's hidden at first, and the browser remembers your choice.
- **Big titles** are sized in the build, so the page doesn't jump as it loads. Don't set their sizes or line breaks by hand. If the title font changes, `templates/anton.json` needs new measurements.
- **Templates** are JavaScript functions. Always use the `html` tag, from `templates/html.js`. It makes text from `nights.json` safe to use in a page.
- **Fonts:** all three are hosted on the site, in `site/fonts/`, with their licences. Anton is for big titles, Six Caps for credits, and Inter Tight for everything else on devices without Helvetica.
- **The site's address** is set in `SITE_URL`, in `build.js`. Update it if the site moves, as previews of shared links depend on it.
- **There are no automated tests** beyond the build's checks on `nights.json`, so look at the pages. The narrowest width worth checking is 360px. The night `bfi-directors-100` has the longest theme, so it's a good test for titles.

## Mockups

The original designs are in `mockups-poster/`, kept for reference and never published. Please don't change the existing ones. To try out an idea, add a new page there.

To view them, run this and open http://localhost:4174:

```bash
python3 -m http.server 4174 --directory mockups-poster
```

On any mockup page, press **B** to show or hide the mockup tools: the breakpoint debugger, and a page switcher with links to the index and the test nights. The number keys 0 to 5 also switch pages. The image grids page has only the debugger.
