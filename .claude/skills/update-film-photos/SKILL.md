---
name: update-film-photos
description: Update the photos of one film already on the Friday Night Film Club site, by adding, replacing, removing or reordering stills, changing its main image or fixing a crop, then check and publish. Use when the owner wants to change the photos, stills or images of an existing film. For a new film night, use add-film-night instead.
argument-hint: "[film, and what to change]"
---

# Update Film Photos

This changes one film's photos, and its title colour if the photos call for it. Leave everything else about the film and its night alone. If the owner asks for something else to change too, treat it as a separate piece of work.

**First read `.claude/skills/add-film-night/SKILL.md`.** This skill uses its scripts and refers to some of its steps, called "Add" below. Follow its "How to ask questions" throughout. `CLAUDE.md` holds the design rules. Follow them, but don't repeat them to the owner.

Work through these steps in order. **Change nothing in the repository until step 4.** Until then, keep everything in the scratchpad.

## 1. The film and what to change

Start with what the owner gave when invoking the skill, in any order and in their own words, for example:

> /update-film-photos Godzilla Minus One: replace the small ones, new photos are in Downloads/godzilla

Don't ask for anything they have clearly given. Say in a line what you understood, but don't wait for a reply. Ask only for what is left:

1. **Which film.** Find it in `nights.json` by its title. If nothing matches, or it could be more than one film, ask. If they name a night or several films, take the films one at a time.
2. **What to change.** Buttons, allowing several: "Add or replace photos", "Change the order", "Change the main image", "Remove photos".

## 2. Look at the photos now

If the film is covered by "Films with adult imagery" in `CLAUDE.md`, work by filename only: don't open the photos, the contact sheet or the pages that show them. Ask before viewing the photos of any other film likely to need this.

1. List the film's photos: the main one, the additional ones in order, then any files in `images/` that aren't in `nights.json`. Use the start of the film's existing filenames, as it can be shorter than the title, followed by `-[0-9]*`, so that Tron doesn't pick up Tron: Legacy. Name new photos the same way.
2. Get their sizes with `/usr/local/bin/node .claude/skills/add-film-night/photos.js size <photo> <photo> ...`, and see whether "Later" in `CLAUDE.md` lists any as too small or watermarked.
3. Look at the photos, and at the film on its night's page as it is now.
4. Tell the owner briefly how many photos the film shows, how many are unused, and which are worth replacing. If they are only changing the order or main image, skip step 3.

## 3. The new photos

Follow Add step 2, "The photos", for asking about adult imagery, getting the files, naming them and pointing out problems. Also:

- Number new photos after the film's highest number in `images/`, counting unused ones.
- **Never reuse the filename of an existing photo**, even for a better copy of the same shot or one with its black bars trimmed. Browsers would keep showing the old one.
- For a better copy of an existing shot, check that it really is larger or sharper.
- If the owner hasn't said which photos the new ones replace, suggest it in step 4.

## 4. Choose the photos and their order

1. Create a branch from an up-to-date `main`. If there are uncommitted changes that aren't yours, ask first. Any further films go on the same branch. Don't commit until step 6.
2. **Main image**, if the owner asked to change it, if the current one is being removed, or if there are new photos. Make a numbered contact sheet of all the film's photos, old and new, and ask as in Add step 4, "Choose the photos". Say which number is the main image now, and that they can keep it. The decision is theirs.
3. **The rest.** Work out a suggestion that does what the owner asked, following "Rows" and "Layout by number of images" in `CLAUDE.md`, and Add step 4 for how many to show and for photos you don't open. If they asked only for a new order, keep the same photos.
4. Copy the new photos you are using to `images/`, and edit `mainStill` and `additionalStills` in `nights.json`:
   - Add `focus` where the centre crop would lose something. Check any existing `focus` too, as a photo may now be in a slot of a different shape.
   - **A photo no longer shown is kept as a spare.** If the film shows 8, list it after the first 7 additional ones. If it shows fewer, take it out of `nights.json`, as it would appear on the page, and leave the file in `images/`.
   - Delete a file from `images/` only if the owner says to, and tell them which.
5. **Title colour.** It must still come from the photos shown. If it does, keep it. If not, suggest a new one using `colours.js`, as in Add step 4, clearly different from the other films on the night.
6. Build, then run the check with the title of every film changed on this branch, exactly as in `nights.json`:

   ```bash
   /usr/local/bin/node build.js
   ```

   ```bash
   /usr/local/bin/node .claude/skills/update-film-photos/check.js "<film title>" ...
   ```

   - **"Wrong"**: fix it. This includes any change to something other than those films' photos and title colours.
   - **"Small for their slot"**: try a different order. Tell the owner about any that are left.
   - **"Also rearranged"**: another film on the night has switched between layouts A and B, because the number of photos changed. Its photos are now in different slots, so check its order and crops too, and tell the owner.
   - **"Deleted"**: make sure the owner asked for each one.

## 5. Check how it looks

Start the `site` preview and force a refresh. Look at the night page and the index at 360px, tablet and desktop widths:

- crops: no heads or important details cut off, including on any film the check says was also rearranged
- the main image on the index, where it is cropped to 16:9
- the title colour: clearly different from the others on the night
- the browser console: no errors or missing images

For a film with adult imagery, use grey blocks as `CLAUDE.md` describes, and ask the owner to check the crops themselves.

Fix any problems, then show the owner the film on its night's page in the browser pane. Say what changed: photos added, no longer shown and deleted, the order, and any new title colour. Ask in the chat whether they are happy with it, as buttons would hide the photos. Make any changes and ask again.

## 6. Commit

Once they are happy:

1. Remove from `images/` any new photos that ended up unused, unless they are listed as spares, as anything committed stays in the git history. Build and run the check again if anything changed.
2. In "Later" in `CLAUDE.md`, take out any photos that have been replaced or are no longer shown. If the film's photo numbers there are now wrong, correct them.
3. Commit the film to the branch.

In "Films whose photos still need checking" in `CLAUDE.md`, take the film off if the owner has now been through all its photos, and include that in the film's commit. If they only made a small change, such as fixing a crop, ask whether to take it off. Leave the rest of the owner's to-do list alone unless they say an item is done.

## 7. Any more films?

Ask "Are there any more films to update?", with these buttons:

- **Yes, another film**: go back to step 1, and come back here when it's done. Repeat as often as needed.
- **No, publish now**: go to step 8. This is the owner's go-ahead to merge and push.
- **No, don't publish yet**: stop, and tell them the branch name.

## 8. Publish

Follow Add step 8, "Publish", giving `check-live.js` the `id` of the night each changed film is on. Send the owner a link to each night.
