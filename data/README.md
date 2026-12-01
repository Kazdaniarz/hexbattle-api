# Source data

The game content the API serves: every official army with its tiles, the mechanics and markers they use, the army skins and the board skins. These JSON files are the source; `pnpm build` checks them against the schemas in `@hexbattle/schema`, cross-checks them, and writes the published API into `dist/v1/`. Only `*.json` files here are read.

The fields of every file are described in the root [README](../README.md#data-structure); the schemas themselves are in [`packages/schema`](../packages/schema).

## Folder structure

```
data/
├─ mechanics.json            every mechanic (abilities, attacks, edge features, …) the tiles refer to
├─ markers.json              every marker (Rana, Sieć, Inicjatywa, the HP marker)
├─ armies/
│  └─ <army_id>.json         one army: identity, release order, Sztab, tiles, back side
├─ skins/
│  └─ <army_id>.<skin>.json  one army skin: other tile art, optionally its own markers, mechanic pictures or Sztab
├─ board_skins/
│  └─ <id>.json              one board look
└─ README.md
```

## Rules

- **File names are ids.** An army's file is named by its army id, a skin's by `<army_id>.<skin_id>`, a board skin's by its id; ids are lowercase, words joined by `_` (armies, tiles and skins after their Polish names without diacritics).
- **Shown names stay Polish** (Sztab, Sieć, Rana, …), as printed on the tiles and in the manuals.
- **Images are referenced, not stored here.** A record names its images; the masters are private, listed in `assets.manifest.json` with their SHA-256, and turned into WebP / SVG by the build.
- **Changes come through pull requests.** The maintainers' dashboard publishes from `data/…` branches, which may change only this folder, the manifest, the changelog and the data version.
