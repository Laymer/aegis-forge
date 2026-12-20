# Aegis Forge

[Open the simulator](https://laymer.github.io/aegis-forge/) · [Shopping list](https://laymer.github.io/aegis-forge/#shopping) · [Raid guide](https://laymer.github.io/aegis-forge/#guide)

A level 60 Human Protection Warrior planner for WoW Forever. The opening set prioritizes fast purchases on US PvP Alliance. The character illustration is static. Item icons, stats, comparisons, active sets and shopping costs change when you equip a piece.

## Use the planner

1. Select **Buy & craft** to see a fully tradeable starter build, or **Pre-raid BiS** for a shield threat target built around 8% melee hit. **Survival** trades offense for physical durability. **Most worn** assembles the individual slot leaders from a raid sample.
2. Select any of the 17 slots. Compare the top five choices, switch source filters or expand the pool. Preview differences include passive set bonuses. In the full table below the character, select a name to preview it first.
3. Open **Shopping list** to choose a Lionheart plan, override unit costs or mark existing inventory. A quote is required for every planned purchase. The planner lets you simulate over-budget upgrades and blocks list export if your priced purchases exceed the cap or need verification.
4. Open **Raid guide** to apply five specific hit upgrades to the starter set or examine the most-worn gear. Select **Save set** to keep one additional set in this browser. Share links carry only item IDs and the Anticipation rank.

## Price and equipment assumptions

- [Data by Umbral Market](https://umbralmarket.com/forever) · [API](https://umbralmarket.com/forever/developers). The bundled 20 December 2026 10:00 UTC US PvP Alliance snapshot contains the lowest unit buyout and quantity for applicable items. The provider identifies the PvP house. Check the in-game market before paying. Quantities include listings at higher prices.
- **Refresh prices** requests the US house directory and one current Alliance PvP scan. It caches the relevant subset for an hour. A failed, older or mismatched response preserves prior prices. Manual quotes take precedence. No personal data, build or credentials are sent to the provider.
- The budget tracks purchases for the selected set. It excludes consumables, enchantments, quest fees, past purchases and travel. Heroism turn-ins and time gates require separate planning. Other than Lionheart, a crafted item's price means the finished item or your manually entered commission total. Some BoEs depend on raid recipes or materials but require no raid kill from the buyer.
- Estimates use unbuffed base attributes, the Human crit passive, Anticipation, flat item stats and modeled bonuses for Valor, Imperial Plate and Heroism. Temporary effects and conditionals are described separately. Treat Defense and hit as planning aids. This is a gear comparison tool, with no combat rotation, TPS prediction or live Armory import.
- Editor-curated rankings favor obtainable items and meaningful tank stats. The pre-raid set balances hit against frontal expertise, block value, critical chance, Strength and weapon speed. Rankings stay fixed for comparability, with conflicting items moved to the end. Each pair uses distinct items, including when a duplicate might be legal in game.

## Sources and scope

The catalogue has 146 entries with individual tooltip links, notes and acquisition routes. The data and rankings represent a dated snapshot.

- [Blizzard raid overview](https://worldofwarcraft.blizzard.com/en-us/news/24303009) and [Forever hotfixes](https://worldofwarcraft.blizzard.com/en-us/news/24315281)
- [Icy Veins protection sets](https://www.icy-veins.com/wow-forever/protection-warrior-tank-pve-gear-best-in-slot) and [stat priorities](https://www.icy-veins.com/wow-forever/protection-warrior-tank-pve-stat-priority)
- [Wowhead Protection gear](https://www.wowhead.com/forever/guide/classes/warrior/protection/bis-gear), [Forever Wiki](https://www.foreverwiki.net/w/Lionheart_Helm/) and [ForeverDB](https://foreverdb.net/stats/warrior)
- [WoW Forever Progress](https://wowforeverprogress.com/en/bis/warrior-protection) tracked 3,351 public guilded Protection Warriors with kills on three or more different raid bosses. This cross-region sample reflects popularity after raiding began. It does not establish a single best set.
- [WoWSims Forever](https://pkg.go.dev/github.com/wowsims/forever/sim/core) for the Human Warrior baseline and [Method](https://www.method.gg/wow-forever/dungeon-tier-sets-and-full-tier-dungeon-set-quest-chain-guide-in-wow-forever) for Heroism progression

## Local development

Open `index.html` directly or run `python3 -m http.server 8080` from the repository root. No package installation, build, key or backend required. For GitHub Pages, publish the root of `main`.

- `catalog.js` contains equipment and snapshot data. Prices are integer copper.
- `model.js` contains presets, ranking order, eligibility, stat and budget logic.
- `app.js` and `style.css` render the responsive interface.
- Run `node test.cjs` with Node 20+ for equipment, legal-swap, pricing, cap, set and conflict regression tests. Snapshot price assertions should be updated alongside any new bundled snapshot.

## Credits

Unofficial fan project. World of Warcraft and item artwork belong to Blizzard Entertainment. Item icons are sourced from Blizzard's public render service and Wowhead's icon CDN. The warrior portrait is an original AI-generated illustration. Cinzel is distributed under the SIL Open Font License in `Cinzel-OFL.txt`.
