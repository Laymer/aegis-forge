# Roadmap

Ideas for tracking gear progress against the WoW Forever US PvP armory, public best-in-slot (BiS) lists and parsed raid logs. An idea is a proposal unless its section has a status note saying what is built. Agents should ask before starting one, and should treat each data-source note as unverified until it is checked.

All three ideas follow the rules in [AGENTS.md](AGENTS.md):

- API keys are optional. They stay with the Spring Boot API, read from the gitignored `.env`, and never reach the browser or the Pages site.
- Pages keeps a paste-in path that needs no key.
- Imported names and text are escaped before they reach the HTML.
- Tests use recorded responses and never touch the network.
- Requests send only what the endpoint needs, such as a realm and character name or a report code.

## 1. Armory sync and gear journal

**Status, 20 December 2026:** the first slice and the opt-in API are built. Open `#journal`. Live Battle.net access is not verified.

**Data source:** the WoW Forever US PvP armory.

### Spike findings (20 December 2026, no API keys, unverified against the live API)

- **Official documentation.** Blizzard's [Classic namespaces guide](https://community.developer.battle.net/documentation/world-of-warcraft-classic/guides/namespaces) renders with JavaScript and could not be read. No official Blizzard page found in this spike names a Forever namespace.
- **Known Classic pattern.** A [Blizzard post from 8 June 2021](https://us.forums.blizzard.com/en/blizzard/t/wow-classic-era-realm-apis/16812) says Era realms use `classic1x-{region}` namespaces and progression realms keep `classic-{region}`. Profile calls use `profile-…-{region}` on the regional host, such as `https://us.api.blizzard.com`, with a token from `https://oauth.battle.net/token`.
- **Forever namespace, community report only.** A [developer bug report from 27 November 2026](https://us.forums.blizzard.com/en/blizzard/t/wow-forever-item-levels-missing-from-profile-and-equipment/60854) shows `/profile/wow/character/jarnathan-jaws/equipment?namespace=profile-forever-us` and `static-forever-us`. It reports that item levels went missing after the 24 November maintenance and that `/data/wow/item/{id}` returns 404 for about half of equipped items. No Blizzard employee had replied by 4 December 2026. The planner needs only item IDs and slot types, not item levels.
- **Realmless names.** A [Timesaver article from 30 November 2026](https://timesaver.gg/blog/wow-forever-armory) says Forever is realmless and that armory URLs use `firstname-surname` (`/en-us/forever/us/armory/character/firstname-surname`). It is a commercial blog. Treat it as weak evidence.
- **Client credentials.** Classic developers have reported 403 errors on profile endpoints with client-credentials tokens, for example in [this thread from August 2025](https://us.forums.blizzard.com/en/blizzard/t/403-forbidden-on-wow-classic-profile-api-with-client-credent/55808). Whether Forever equipment works with client credentials is unverified.
- **Not verified:** the Forever namespace, the US host for Forever, the path without a realm segment, the name format and client-credentials access. The API therefore reads `BLIZZARD_API_HOST`, `BLIZZARD_OAUTH_HOST` and `BLIZZARD_PROFILE_NAMESPACE` from the environment, so a wrong default needs no code change.

### Built

- **Paste-in import (Pages, no key).** `armory.js` reads Profile API equipment JSON, the API's own response, share links, addon item links (`item:12640:…`) and plain ID lists. Seventeen IDs in slot order map by position. Other lists fill slots by item type. Every result goes through `conflict()` and `valid()`. Slots with no import keep the current item. Items missing from the catalogue link to the `add-catalog-item` runbook.
- **Opt-in `GET /api/v1/armory/{realm}/{name}`.** Realm `forever` drops the realm segment. It validates strictly, uses client credentials with keys from `.env`, returns the 17-slot mapping, the missing items and the ignored slots, and answers 503 without keys, 404 for an unknown character and 502 for Battle.net failures. JUnit tests use `MockRestServiceServer` and a synthetic fixture.
- **Journal.** Dated snapshots under `aegis-v1-journal`, with JSON export and validated import. Six inline SVG charts show health, hit, expertise, Defense, median DPS and gold spent. Median DPS comes from a local run with the `example.json` settings and the chosen Anticipation rank, then from the matching `samples.js` preset at Anticipation 5, and is otherwise blank. New gear since the previous snapshot can be marked owned in the shopping list.
- **Peers.** Import another Protection Warrior the same way, name them and compare slot by slot. Stats appear when all 17 of their items are in the catalogue.

### Deferred

- **Warcraft Logs rankings as peers** belong to idea 3. `Journal.peerSources` is the hook.
- **Live verification** of the namespace, host and client-credentials access needs Battle.net keys.
- **Gold spent** is a value you confirm when saving. It defaults to the previous total plus today's prices for the new purchases. It is not read from the game.

## 2. BiS gap and upgrade planner

**Data sources:** public BiS lists (Icy Veins, Wowhead, WoW Forever Progress).

**Status, 20 December 2026: built**, except where noted.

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
