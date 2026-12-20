# My Ooga

My character for [Ooga Booga Land](https://oogabooga.land). The island reads the default branch and checks my character before publishing it.

- [ooga.json](ooga.json) lists my handle using standard 2.
- [character/w-s-bitcoin/character.json](character/w-s-bitcoin/character.json) is the baked character the game reads.
- [character/w-s-bitcoin/src/w-s-bitcoin.js](character/w-s-bitcoin/src/w-s-bitcoin.js) is the editable source.
- [My outfits](wardrobe/outfits.json) are my Studio presets. Everyday keeps my original headwear. Straw hat adds a fitted hat. Both leave my pet choice alone.
- [My pet collection](pets/pets.json) keeps my original python active and my crocodile saved at 100%. To bring the croc back, set `"active"` to `"crocodile"`. Use `"original"` for the python or `null` to hide both.
- [main-room/](main-room/) is reserved for a future room.

## Wearing an outfit

Open [my Studio](https://oogabooga.land/?scene=studio&character=w-s-bitcoin), choose **My outfits**, then **Save my look** to wear the preview. **Save as a new outfit** adds a public preset without changing what I wear. The island ghost follows my saved look.

## Changing my character

1. Edit the source. Use a clean, separate Ooga Booga Land checkout to preview it as `src/characters/w-s-bitcoin.js`.
2. From that checkout, run `npm run build` and then `npm run character:bake -- w-s-bitcoin /path/to/ooga/character/w-s-bitcoin/character.json`.
3. Review the result. Commit the source and baked character together in this repository and merge into `rock`.

See [the island’s repository guide](https://github.com/OogaBoogaX/oogaboogaland/blob/rock/docs/character-repos.md) for version compatibility and validation.
