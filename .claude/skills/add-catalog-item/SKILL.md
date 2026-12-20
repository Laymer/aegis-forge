---
name: add-catalog-item
description: Add, edit or remove an item in Aegis Forge's equipment catalogue (catalog.js), keeping rankings, presets, prices, icons and the Java API consistent. Use for any change to CATALOG entries, item stats, sources, notes, curated rankings (BEST) or presets.
---

# Add or edit a catalog item

## Entry schema

Each entry is an object in `CATALOG.<slot>` in `catalog.js`. The file must stay strict JSON, because Java parses it as text.

- **Slot keys:** `head neck shoulder back chest wrist hands waist legs feet ring trinket main shield ranged`. Both ring slots share one list, and so do both trinket slots.
- **Required fields:**
  - `id`: the game item ID, unique across the whole catalogue.
  - `name`: the exact in-game name.
  - `url`: `https://www.wowhead.com/forever/item=<id>/<slug>`.
  - `q`: 2, 3 or 4 (uncommon, rare, epic). Only these have CSS.
  - `via`, `source`, `stats`, `note` and `sprite`. `source` is a short origin and a detail joined by ` · `, for example `BoE · Scholomance`, `UBRS · General Drakkisath` or `Blacksmithing 300 · Master Forge`.
- **`via` values:** `AH`, `Craft` and `Vendor` count as "instant", meaning you can buy them now. The others are `Dungeon`, `Quest`, `Rep`, `PvP`, `Reals` and `Other`.
- **`stats` keys** come from `STAT` in `model.js`: `armor str agi sta ap hp bv def hit crit exp block dodge parry fr nr sr frost arc dps speed`. Percentage stats are percentage points after rating conversion. Main-hand weapons need both `dps` and `speed`, which Java checks. Leave procs, on-use and conditional effects out of `stats` and describe them in `note`.
- **Optional fields:**
  - `unique: true`: unique-equipped. The planner never equips two copies anyway, so this only changes the conflict message, and Java ignores it.
  - `group`: a name shared by mutually exclusive items, such as one quest's reward choices. JS and Java both enforce it.
  - `buy`: the ID of an auction ingredient for an item that isn't bought directly (see step 5).
  - `partial: true`: the item's effects are only partly modelled. This flag is informational only.

## Steps

1. Check the item on its tooltip page (the `url`). Copy the stats from there. Never guess. If the item has no tooltip page, for example when the user supplies the stats, ask before adding it. The tests require an `https://` URL.
2. Add the entry to its slot list, keeping strict JSON. `CATALOG` must remain the last statement in the file.
3. Choose an icon. `sprite` is a cell in `items.webp`: 11 columns by 10 rows, so cell = row × 11 + column, from 0 to 109. Only cell 109 is unused, so reuse the closest existing icon. A new icon means editing the image, which needs the user. Growing the sheet also means changing the grid in three places (AGENTS.md, "Coupled changes" 12).
4. Check the name. Names ending in ` of Valor` or ` of Heroism`, or starting with `Imperial Plate`, count toward set bonuses in both `model.js` and `GearCatalog.java`. A new set needs code in both files.
5. Check pricing. Instant items take their price from `SNAPSHOT.quotes[id]`. Without a quote the item shows "No quote", and the shopping list asks for a price, until the next refresh, which picks up every catalogue ID. Don't add a quote to `SNAPSHOT` by hand. A `buy` ingredient also needs:
   - its name in `INGREDIENTS`
   - its ID in the hard-coded set inside `sliceMarket()` in `model.js`
6. Check the ranking. To place the item in the curated order, add its ID to `BEST.<slot>` in `model.js`. Otherwise it appears after the curated entries, in catalogue order, which can keep it out of the top-5 lists.
7. Watch for special IDs. 12640 (Lionheart Helm), 13952 (Iceblade Hacker) and 10258 have dedicated code. Before you edit or remove any item, run `grep -rn '<id>' *.js src` to find every reference, including presets, `guide()` routes and `actions.route()`.
8. Update the catalogue count in README ("The catalogue has 146 entries").
9. Run the strict-JSON check from AGENTS.md, then `node test.cjs`, then `docker compose build api`. Rebuild before you test the stack (`docker compose up --build --wait`), because an older API image rejects the new ID with HTTP 400.

## Constraints and blind spots

- `node test.cjs` runs `catalog.js` as JavaScript, so it misses JSON errors such as `+10`, trailing commas or comments. Only the strict-JSON check and the Java build catch them.
- Nothing validates `q` or `via`. A typo in `via` silently removes the item from pricing and from Buy & craft.
- Every slot needs at least 5 instant items. Most slots have exactly 5, so don't remove or relabel one without adding another.
- Every preset must stay `valid()`. Both rings must be different items, both trinkets too, and neither pair may share a `group`.
- Changing an item that a preset uses changes pinned numbers: `GearCatalogTest`, the CI `jq` check, README and `samples.js`. Follow the `change-combat-model` runbook.
- Removing an item resets saved builds that contain it to the default set, and share links with it stop loading. Avoid removals, or say so in the commit message.
