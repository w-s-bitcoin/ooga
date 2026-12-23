# My Ooga

My character for [Ooga Booga Land](https://oogabooga.land). The island reads the default branch and checks my character before publishing it.

- [ooga.json](ooga.json) lists my handle using standard 2.
- [character/w-s-bitcoin/character.json](character/w-s-bitcoin/character.json) is the baked character the game reads.
- [character/w-s-bitcoin/src/w-s-bitcoin.js](character/w-s-bitcoin/src/w-s-bitcoin.js) is the editable source.
- [My outfits](wardrobe/outfits.json) are my Studio presets. Everyday keeps my original headwear. Straw hat adds a fitted hat. Both leave my pet choice alone.
- [My pet collection](pets/pets.json) keeps my crocodile active at 100%, with my original python still saved. Set `"active"` to `"original"` to switch back to the python or `null` to hide both.
- [main-room/](main-room/) contains my HQ 2 claim and writing desk.

## Wearing an outfit

Open [my Studio](https://oogabooga.land/?scene=studio&character=w-s-bitcoin), choose **My outfits**, then **Save my look** to wear the preview. **Save as a new outfit** adds a public preset without changing what I wear. The island ghost follows my saved look.

## Apple fit

The `look.shell` block in the source sets my eye line, leg extension, portrait,
seat and backpack clearances, glove angle, axe and rifle grips, magazine
positions and sleeping pose. It also sets how my legs stretch, how my shoes roll,
which side a small reptile perches on, the glove mesh layout and finger
movements for each card gesture, axe swings, reload and swap angles, and
my reach when I eat, drive, use a camera or exercise. The island supplies the shared motion and checks
the baked numbers. Change the source and bake again to adjust my fit.

## Offline artwork

- [portrait.png](character/w-s-bitcoin/portrait.png) is my transparent 80 × 80 Chat portrait.
- [voxel.js](character/w-s-bitcoin/legacy/voxel.js) builds my original body before the download or after withdrawal.
- [fit.json](character/w-s-bitcoin/legacy/fit.json) sets the old body's portrait and headwear fit.
- [shell.json](character/w-s-bitcoin/legacy/shell.json) preserves the pose settings for my original published body. Leave it alone when rebaking the current version.

These files are the originals. OBL keeps reviewed copies for independent
builds. Its `scripts/character-fallbacks.mjs` verifies or copies them from
this checkout after review. The legacy builder runs as part of the reviewed
island build. The live reader only takes data and never runs my JavaScript.
Changing my live pose settings needs only the usual bake. The offline
snapshot stays tied to the old published body.

## Changing my character

1. Edit my source here. In a clean, separate Ooga Booga Land checkout run `npm run build`.
2. Run `node scripts/characters.mjs --author w-s-bitcoin /path/to/ooga/character/w-s-bitcoin/src/w-s-bitcoin.js` to put my own source in the local preview. Keep the reviewed island files intact.
3. Run `npm run character:bake -- w-s-bitcoin /path/to/ooga/character/w-s-bitcoin/character.json`, then `npm run build` to restore the normal preview.
4. Review the result. Commit the source and baked character together here. Merge into `rock` only once the island supports these settings.

See [the island’s repository guide](https://github.com/OogaBoogaX/oogaboogaland/blob/rock/docs/character-repos.md) for version compatibility and validation.
