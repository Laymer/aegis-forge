# Roadmap

Ideas for tracking gear progress against the WoW Forever US PvP armory, public best-in-slot (BiS) lists and parsed raid logs. These are proposals. Idea 2 is built on its branch; see its status notes. Agents should ask before starting one, and should treat each data-source note as unverified until it is checked.

All three ideas follow the rules in [AGENTS.md](AGENTS.md):

- API keys are optional. They stay with the Spring Boot API, read from the gitignored `.env`, and never reach the browser or the Pages site.
- Pages keeps a paste-in path that needs no key.
- Imported names and text are escaped before they reach the HTML.
- Tests use recorded responses and never touch the network.
- Requests send only what the endpoint needs, such as a realm and character name or a report code.

## 1. Armory sync and gear journal

**Data source:** the WoW Forever US PvP armory.

- **Spike first.** Check whether Blizzard's Profile API equipment endpoint (`/profile/wow/character/{realm}/{name}/equipment`) serves Forever characters, and under which namespace. If it doesn't, read a pasted armory or addon export instead.
- **Import.** An opt-in `GET /api/v1/armory/{realm}/{name}` maps the equipped item IDs onto the 17 positional slots. It flags any item missing from the catalogue, which the `add-catalog-item` runbook covers.
- **Journal.** Save dated snapshots in localStorage under a new `aegis-v1-journal` key, with JSON export and import. The snapshots chart health, hit, expertise, Defense, simulated median DPS and gold spent over time, and mark new gear as owned in the shopping list.
- **Peers.** Compare yourself with Protection Warriors you name, or with players taken from Warcraft Logs rankings (idea 3).
- **First slice:** paste an export, save snapshots and chart them. No API key is needed.

## 2. BiS gap and upgrade planner

**Data sources:** public BiS lists (Icy Veins, Wowhead, WoW Forever Progress).

**Status, 20 December 2026: built** on branch `roadmap/2-bis-upgrades`, except where noted.

- **Data. Built.** `bis.js` holds one dated list per source, with links. It follows the `catalog.js` pattern, so it ships everywhere (AGENTS.md, "Coupled changes" 9). Lists are entered by hand through the `refresh-snapshots` runbook, section D. Nothing is scraped.
- **Gap view. Built.** Each slot shows how the equipped item compares with each list and with their consensus (`gap.js`, tested in `test-bis.cjs`). The compare dialog badges the items each list picks.
- **Upgrade ranking. Built.** `POST /api/v1/upgrades` (`UpgradePlanner.java`) simulates every legal single-slot swap on common seeds, at 100–500 trials, and returns the change in DPS, TPS, health and passive boss crit for each. It shares the `Semaphore(2)` slots and caps total work. The browser applies its own prices (snapshot, overrides, owned items) and ranks the next five upgrades by gain per gold. Items from dungeons, quests, currency, PvP or reputation are ranked by effort tier instead. Pages shows the gap view and says that ranking needs the API.

**What the sources showed on 20 December 2026:**

- WoW Forever Progress: the "WFP Recommended" tab of the BiS planner lists 17 items, read twice with the same result. The page gives no item IDs for these picks. Five match catalogue items by exact name (Pauldrons of Glory, Sabatons of Glory, Ring of Awareness, Defender's Grip Stabilizer, Ironwood Blade). Twelve are not in the catalogue: Greathelm of Glory, Oath of Elune, Redoubt Cloak, Ironoak Breastplate, Vambraces of Bound Spirit, Suffocating Gauntlets, Belt of Fallen Kingdoms, Legplates of Vigilance, Ezra's Seal of Authenticity, Force of Will, Barrow Bastion and Carapace Spine Crossbow. The page's "Wowhead BiS" tab showed no rows.
- Icy Veins: the page returned HTTP 403 to automated reads. Search snippets mention complete pre-raid, affordable pre-raid and raid sections, but not which item fills which slot, so no slot is entered.
- Wowhead: the page (dated 20 December 2026) loaded without its guide body. No slot is entered.

**Deferred:**

- Adding the 12 missing WFP items to `catalog.js`. Each needs a tooltip, stats, source, note and sprite (`add-catalog-item` runbook), and the icon grid has one free cell (AGENTS.md, "Coupled changes" 12). Until then they show by name and cannot be equipped, simulated or priced.
- Filling the Icy Veins and Wowhead lists. Someone has to read the pages in a browser and enter them through runbook section D.
- Ranking uses the Parse Lab default scenario. Passing the Parse Lab form settings to the ranking is a follow-up.

## 3. Warcraft Logs import and a calibrated Parse Lab

**Data source:** parsed raid logs on Warcraft Logs and Archon.

- **Spike first.** Find the Forever host and partition for the Warcraft Logs v2 GraphQL API. Public data uses client-credentials OAuth.
- **Import.** An opt-in `GET /api/v1/logs/{code}` takes a public report code. It returns your Protection Warrior fights: encounter, duration, DPS, casts, hits and crits per ability, avoidance, rage gained, and the gear worn on each pull.
- **Calibration.** Parse Lab fills in fight length, uptime and rage per second automatically. It shows simulated against actual damage for each ability and tracks that error over time. The error decides when `shield-1` needs a new version (`change-combat-model` runbook).
- **Cohorts.** Public rankings replace the pasted DPS sample. They must match encounter, size, difficulty, partition, metric and bracket, and include gear where the API offers it. Parse history is kept per boss, next to the gear journal.
- **First slice:** import one report and compare per-ability damage. Rankings follow.
