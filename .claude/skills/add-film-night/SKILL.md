---
name: add-film-night
description: Add one or more new film nights (theme, films, credits and photos) to the Friday Night Film Club site, check them and publish them. Use when the owner wants to add, create or publish a film night. To change the photos of a film already on the site, use update-film-photos instead.
argument-hint: "[theme, who chose it, date, films, who chose each, ratings and content warnings]"
---

# Add Film Night

Work through these steps in order. **Change nothing in the repository until step 5**: no branch, no copied photos, no edits. Until then, keep everything in the scratchpad.

`CLAUDE.md` holds the design rules, including title colours, which photo suits which slot, the layouts by number of images, and films with adult imagery. Follow them, but don't repeat them to the owner.

## How to ask questions

- Get every answer before building. Skip anything the owner has already told you.
- Ask one question at a time.
- Use `AskUserQuestion` wherever the likely answers can be listed, so the owner can press a button. It takes 2 to 4 options and adds "Other" itself, for typing something else.
- For something only the owner can supply, such as a film title, ask in plain text. Don't invent options.
- Never fill a gap with a guess.

## 1. The night and its films

The club is Scott Campbell and David Cole. "Scott" and "David" mean them.

**Start with what the owner gave when invoking the skill.** They can include any of these details, in any order and in their own words, for example:

> /add-film-night Werner Herzog, chosen by David, 23 October 2026. Aguirre, the Wrath of God (Scott) and Stroszek (David). Ratings: Aguirre, Scott 4, David 5; Stroszek, Scott 3, David 4. Content warnings: none

- Don't ask for, or ask them to confirm, anything they have clearly given. If they gave everything, go straight to step 2.
- Take the order they list the films in as the order watched.
- If they say there is no theme, that the date or who chose a film isn't known, that someone hasn't rated a film, or that a film has no content warnings, that counts as confirming it.
- Say in a line or two what you understood, so they can correct it, but don't wait for a reply.
- Still ask if a detail is missing, unclear or breaks a rule below, such as a date that isn't a Friday, a title that could mean more than one film, or several films with no theme. A date without a year means the most recent one.

The same applies to each further night, if the owner gives its details when saying there is another to add.

Ask only for what is left:

1. **Theme and films.** Ask in one plain message for whichever of the theme and film titles is missing.
   - **More than one film: a theme is required.** If there isn't one, ask for it, and don't go on without it. Don't offer to leave it out, invent one or split the night up.
   - **Only one film: the theme is optional.** If there isn't one, confirm that with buttons ("Yes, no theme" / "No, I'll add one"). Then set the night's `theme` and `chosenBy` to `null`, and skip the next question.
   - A page without a theme shows no date either, though the date still sets its place on the index. Tell the owner if they give one.
2. **Who chose the theme.** Buttons: Scott Campbell, David Cole. This can't be "TBC".
3. **Date.** Buttons, in this order: the two most recent Fridays, "Other date", and "Not known". The date is the film night itself.
   - If they press "Other date", ask in plain text for the date. Accept any format, and ask again only if it's unclear.
   - If it isn't a Friday, confirm it.
   - If it isn't known, confirm that it should be left out, then use `null`. Don't suggest a rough date. The night will go after all the dated ones on the index. Step 5 says where.
4. **Order watched**, only if there is more than one film and the owner said the order they listed isn't it, or that they aren't sure. For two films, one button for each order.
5. **Who chose each film**, one film at a time. Buttons: Scott Campbell, David Cole, "Not known yet" (stored as "TBC", which shows on the site).
6. **Which version**, only if a title could mean more than one film. Buttons with year and director.
7. **Ratings**, one film at a time, for any rating not already given. Ask in plain text, as a multiple choice question. Don't use `AskUserQuestion` here, as it can't show five options. For example:

   > How would you each rate **Stroszek**?
   >
   > - **Scott:** 1, 2, 3, 4, 5 or skip
   > - **David:** 1, 2, 3, 4, 5 or skip
   >
   > You can reply with just the two answers, Scott's first, such as "3 4" or "skip 4".

   - Either rating can be skipped, or both. Never press for one, or guess it. If only one person's is missing, ask only about them.
   - Only accept whole numbers from 1 to 5. Ask again for anything else, such as 3.5.
   - If it isn't clear whose rating is whose, ask.
   - Store them in the film's `ratings` with full names, Scott's first: `{ "name": "Scott Campbell", "rating": 3 }`. Leave out anyone who was skipped, and leave out `ratings` altogether if both were.
   - The page only shows ratings when there are at least two. If the owner gives just one, store it and tell them it won't show until the other is added.
8. **Content warnings**, one film at a time. Use `AskUserQuestion` with `multiSelect`, as a film can have several. Options: "None", "Partial nudity", "Bloody gore", "Drug use". The owner can type any others under "Other".
   - Only the owner decides these. Don't suggest any, or work them out from the film or its photos.
   - Store them in the film's `contentWarnings`, in lowercase: `["partial nudity", "bloody gore"]`. Leave the field out if there are none.
   - If they type one that means the same as a warning already in `nights.json`, ask whether to use the existing wording.
   - If they choose "None" along with a warning, ask which they meant.

## 2. The photos

1. **Before seeing any photos**, ask which films, if any, have adult imagery (buttons, with "None"). For those, follow "Films with adult imagery" in `CLAUDE.md`: work by filename, don't open the photos, leave them out of the contact sheet, and ask for a folder rather than dragged files, as you would see those.
2. Ask for the photos. The owner can drag them into the chat or say which folder they are in.
   - Dragged photos are only usable if you can find the original file on disk. If you were given just the picture, say so and ask for the folder. Never redraw or screenshot a photo to replace it.
   - If it isn't clear which film a photo is from, ask.
3. Copy them to a `photos` folder in the scratchpad, named `film-title-1.jpg`, `film-title-2.jpg` and so on. Leave the owner's originals alone. Convert AVIF to JPEG with `/usr/local/bin/node .claude/skills/add-film-night/photos.js jpeg <photo> <copy.jpg>`. If the film already has photos in `images/`, carry on from the highest number.
4. Look at each photo and tell the owner about any that:
   - are small or soft
   - have a watermark
   - are duplicates
   - seem to come from a different film (leave these out)
   - are posters, which the site doesn't use as a rule
   - have black bars that are part of the image (trim the copy)

## 3. The film facts

Look these up while the owner is finding photos, if you can. Needed for each film: year, main country (one only), length in minutes, directors, main actors (about six), writers, cinematographers, editors, composers, and any "Based on" or "Story by" credit.

**Wikipedia is the primary source.** Check each fact against at least one of these:

| Source | Best for |
|---|---|
| BFI (bfi.org.uk) | Credits, year and country, especially for British films |
| BBFC (bbfc.co.uk) | Length, for the version released in the UK |
| AFI Catalog (catalog.afi.com) | Credits for American films |
| TCM (tcm.com) | Credits for older American films |
| The official film archive or institute of the film's own country, such as filmportal.de for Germany | Credits for films not in English |
| The distributor's own page, such as Criterion, Arrow or Eureka | Credits and length for restored and cult films |

- Don't rely on IMDb, TMDB or Letterboxd, as their users write the entries. IMDb can suggest what to look for, but doesn't count as a check.
- Some of these sites block automated visits (AFI and Criterion have). If so, use another; don't try to get round it.
- If sources disagree, go by the on-screen credits if a source quotes them. Otherwise show the owner both versions, with buttons, and say who says what.
- If only Wikipedia has a fact, say so.
- Leave out scores written later for silent films.

Show the owner a short summary of each film, pointing out anything doubtful.

## 4. Choose the photos and check nothing is missing

1. Make a numbered contact sheet for each film. It shows the photos in a grid with two columns, as the owner asked, so show photos that way whenever they have to choose:

   ```bash
   /usr/local/bin/node .claude/skills/add-film-night/contact-sheet.js <sheet.html> <photo> <photo> ...
   ```

2. **Ask the owner to pick each film's main image**, one film at a time. Don't pick it for them. First open that film's sheet in the browser pane and bring the pane into view, as the owner wants to see the photos large while choosing, not small in the chat. Then end your message with the question. Don't use `AskUserQuestion` here, as it hides the photos. Say which photos best fit "Main still" in `CLAUDE.md`, and that they can type any number. If their choice is unsuitable, say why (for example under 1280px wide, or a head lost in the crop) and ask whether to keep it or choose again. The decision is theirs.
3. Suggest the rest, showing it on the real page: build a copy of the site in the scratchpad with the night added, and open that in the browser pane. Follow "Rows" and "Layout by number of images" in `CLAUDE.md`. The owner can approve or change it in one go:
   - how many photos to show, up to 8 including the main one. Encourage a mix of odd and even numbers across the night's films, as the owner asked for this. The pairs keep alternating from one film into the next unless 3 comes before 5, 6 or 8; 4 before 7; 5 before 4 or 7; 6 before 3, 5 or 8; 7 before 4; or 8 before 4 or 7. The same number also works, using A and B.
   - their order, with any spares after the first 7 additional ones
   - the title colour, which must always come from the film's photos. Never ask the owner to supply one. Run this on all of the film's photos:

     ```bash
     /usr/local/bin/node .claude/skills/add-film-night/colours.js <photo> <photo> ...
     ```

     It reads the pixels and prints only colour codes, so it is safe for photos you don't open. Pick a distinctive colour that is in several photos if you can, and pass over those marked "may be skin or wood" unless nothing else stands out. It must be clearly different from the other films' colours on the night. If it finds no clear colour, the film is probably black and white, which has no title colour. Check that against Wikipedia.

   **For a film whose photos you don't open**, still work out the order yourself. Never ask the owner for it. Get each photo's size with `/usr/local/bin/node .claude/skills/add-film-night/photos.js size <photo> <photo> ...`, then fill the slots by size and shape:
   - full width: the largest, at least 1280px wide and closest to 16:9
   - 3/5 slot: the widest shapes that are left
   - 2/5 slot: the smallest and the squarest

   Tell the owner what you chose. As you can't check the crops of these photos, ask them to look at those in the preview in step 6.
4. Write the night to `night.json` in the scratchpad, as one object in the same format as those in `nights.json`. The `id` becomes the page's address and can't change later, so keep it short and clear. Add `focus` where the centre crop would lose something.
5. Run the check:

   ```bash
   /usr/local/bin/node .claude/skills/add-film-night/check.js <night.json> <photos folder>
   ```

   - **"Missing"**: ask the owner for it, or fix it.
   - **"To confirm"**: ask the owner, unless they have already confirmed that exact point. Then add `--confirmed "<key>"` for it. Never confirm on the owner's behalf.
   - The check doesn't know which slot each photo lands in, so compare the widths it lists with the layout: at least 1280px for a full-width slot and about 750px for a 3/5 slot. Tell the owner about any that fall short, and suggest a different order or photo.
   - Repeat until it says the night is ready. **Don't start step 5 until it does.**

## 5. Build the night

1. For the first night, create a branch from an up-to-date `main`. If there are uncommitted changes that aren't yours, ask first. Any further nights go on the same branch.
2. Copy the photos to `images/` and add the night to `nights.json`. Leave out photos the owner rejected, as anything committed stays in the git history. For an undated night, its place in the file sets its place on the index. Don't ask where it goes:
   - **With a theme:** directly before the first undated night that has a theme.
   - **A single film without a theme:** directly before the first undated film without a theme. These always come after the undated nights that have one.

   Either way, the most recently added comes first in its group.
3. Run `/usr/local/bin/node build.js`, and fix any problem it reports.

## 6. Check how it looks

Start the `site` preview and force a refresh. Look at the night page and the index at 360px, tablet and desktop widths:

- crops: no heads or important details cut off
- titles: sensible line breaks, and clearly different colours on the same night
- names: none split across two lines
- credits, "Selected by" and ratings: correct, with no ratings on a film that has fewer than two
- content warnings: below the night's title on the index only, each listed once, and no line at all if there are none
- "Previous theme" or "Previous film": right on this night and on the one after it, if there is one
- the browser console: no errors or missing images

For films with adult imagery, use grey blocks as `CLAUDE.md` describes.

Fix any problems, then show the owner the preview and ask, with buttons, whether they are happy with it. Make any changes and ask again. Once they are happy, commit the night to the branch.

## 7. Any more nights?

Ask "Are there any more film nights to add?", with these buttons:

- **Yes, add another**: go back to step 1 for the next night, and come back here when it's done. Repeat as often as needed.
- **No, publish now**: go to step 8. This is the owner's go-ahead to merge and push.
- **No, don't publish yet**: stop, and tell them the branch name.

## 8. Publish

1. Fetch, and bring the branch up to date if `main` has moved on. Build once more.
2. Merge into `main` and push, which publishes the site.
3. Straight after the push, run this with the `id` of every new night, and a timeout of 600 seconds:

   ```bash
   /usr/local/bin/node .claude/skills/add-film-night/check-live.js <id> <id> ...
   ```

   It checks every 5 seconds and finishes as soon as the index and the new pages match the build, then checks that their photos load. It also stops as soon as GitHub's publishing run fails, or after about 5 minutes. Don't add any other wait.
4. If publishing failed, give the owner the link to the failed run and ask them to click "Re-run jobs", then re-run all jobs. Once they say they have, run the check again. Don't say it's live until the check passes.
5. Send the owner a link to each new night. Offer to delete the branch, locally and on GitHub if it was pushed.
