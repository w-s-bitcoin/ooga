# Main room

[room.json](room.json) keeps my original HQ 2 door key and adds a cedar writing desk with amber light. The [island](https://github.com/OogaBoogaX/oogaboogaland/issues/1796) owns the laptop, controls and playback. Without the laptop preview enabled, the desk shows the standard monitor.

Keep media links, guest lists and stream data out of this file. See the [room guide](https://github.com/OogaBoogaX/oogaboogaland/blob/rock/docs/character-repos.md#main-room) for supported decorations.

## Previewing my HQ 2 design

[My local source](src/hq2.mjs) prints the room file. The diamond rug gives
my croc a resting place in the study. I keep the writing desk and clear
shelves in both designs. The study adds two beanbags, an inset fireplace
and a projector showing the laptop's sunset. Screen sharing and playback
remain in the island’s [local pilot](https://github.com/OogaBoogaX/oogaboogaland/pull/1797).
My [pet collection](../pets/pets.json) controls which companion I wear.

Run this from a built OBL checkout with the
[room tools](https://github.com/OogaBoogaX/oogaboogaland/pull/1828).
Set `apple` to the path to my local checkout. Use new output paths.

```sh
node "$apple/main-room/src/hq2.mjs" > untracked/hq2.json
diff -u "$apple/main-room/room.json" untracked/hq2.json
node scripts/personal-ooga.mjs room "$apple" untracked/hq2.json untracked/hq2-review
node scripts/room-preview.mjs w-s-bitcoin untracked/hq2-review untracked/hq2-pictures
```

An unchanged build gives an empty diff. Review any changes before copying
anything. To compare the study, use an OBL build
with [study support](https://github.com/OogaBoogaX/oogaboogaland/pull/1830).

```sh
node "$apple/main-room/src/hq2.mjs" --study > untracked/hq2-study.json
node scripts/personal-ooga.mjs room "$apple" untracked/hq2-study.json untracked/hq2-study-review
node scripts/room-preview.mjs w-s-bitcoin untracked/hq2-study-review untracked/hq2-study-pictures
```

The study proposal adds only `"study": true`. These commands leave the
published JSON, guest settings and active pet alone. The editor preview
shows the furnishings. My croc appears when I visit with it in game.
