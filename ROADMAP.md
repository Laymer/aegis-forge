# Roadmap

Ideas for tracking gear progress against the WoW Forever US PvP armory, public best-in-slot (BiS) lists and parsed raid logs. On 20 December 2026 the first slice of all three ideas is built and merged. Each section's status, Built and Deferred notes say exactly what exists. The Deferred items are still proposals. Agents should ask before starting one, and should treat each data-source note as unverified until it is checked.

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
- **Links to idea 3.** A fight imported in Parse Lab offers its logged gear as a peer through `Journal.peerSources` and `Armory.fromLog`. A snapshot can name one parse recorded under `aegis-v1-parses` (report code, fight, boss and logged DPS), shown in the history table.

### Deferred

- **Warcraft Logs rankings as peers** wait for the rankings cohorts in idea 3. Logged fights from Parse Lab are already a peer source.
- **Live verification** of the namespace, host and client-credentials access needs Battle.net keys.
- **Gold spent** is a value you confirm when saving. It defaults to the previous total plus today's prices for the new purchases. It is not read from the game.

## 2. BiS gap and upgrade planner

**Data sources:** public BiS lists (Icy Veins, Wowhead, WoW Forever Progress).

**Status, 20 December 2026: built**, except where noted.

- **Data. Built.** `bis.js` holds one dated list per source, with links. It follows the `catalog.js` pattern, so it ships everywhere (AGENTS.md, "Coupled changes" 9). Lists are entered by hand through the `refresh-snapshots` runbook, section D. Nothing is scraped.
- **Gap view. Built.** Each slot shows how the equipped item compares with each list and with their consensus (`gap.js`, tested in `test-bis.cjs`). The compare dialog badges the items each list picks.
- **Upgrade ranking. Built.** `POST /api/v1/upgrades` (`UpgradePlanner.java`) simulates every legal single-slot swap on common seeds, at 100–500 trials, and returns the change in DPS, TPS, health and passive boss crit for each. It shares the `Semaphore(2)` slots and caps total work. The browser applies its own prices (snapshot, overrides, owned items) and ranks the next five upgrades by gain per gold. Items from dungeons, quests, currency, PvP or reputation are ranked by effort tier instead. The request carries the current Parse Lab fight settings, or the defaults if Parse Lab has not been opened, with trials bounded at 100–200 by fight length. Pages shows the gap view and says that ranking needs the API.

**What the sources showed on 20 December 2026:**

- WoW Forever Progress: the "WFP Recommended" tab of the BiS planner lists 17 items, read twice with the same result. The page gives no item IDs for these picks. Five match catalogue items by exact name (Pauldrons of Glory, Sabatons of Glory, Ring of Awareness, Defender's Grip Stabilizer, Ironwood Blade). Twelve are not in the catalogue: Greathelm of Glory, Oath of Elune, Redoubt Cloak, Ironoak Breastplate, Vambraces of Bound Spirit, Suffocating Gauntlets, Belt of Fallen Kingdoms, Legplates of Vigilance, Ezra's Seal of Authenticity, Force of Will, Barrow Bastion and Carapace Spine Crossbow. The page's "Wowhead BiS" tab showed no rows.
- Icy Veins: the page returned HTTP 403 to automated reads. Search snippets mention complete pre-raid, affordable pre-raid and raid sections, but not which item fills which slot, so no slot is entered.
- Wowhead: the page (dated 20 December 2026) loaded without its guide body. No slot is entered.

**Deferred:**

- Adding the 12 missing WFP items to `catalog.js`. Each needs a tooltip, stats, source, note and sprite (`add-catalog-item` runbook), and the icon grid has one free cell (AGENTS.md, "Coupled changes" 12). Until then they show by name and cannot be equipped, simulated or priced.
- Filling the Icy Veins and Wowhead lists. Someone has to read the pages in a browser and enter them through runbook section D.

## 3. Warcraft Logs import and a calibrated Parse Lab

**Data source:** parsed raid logs on Warcraft Logs and Archon.

**Status, 20 December 2026:** the first slice is built. Rankings cohorts are deferred.

### Spike findings (20 December 2026)

No API key was available, so nothing below was tested against the live API.

- **Hosts.** Public data uses `https://www.warcraftlogs.com/api/v2/client` with a client-credentials token from `https://www.warcraftlogs.com/oauth/token`. User data uses `/api/v2/user` with the authorization-code flow. Sources: the [go-wcl client constants](https://pkg.go.dev/github.com/math280h/go-wcl) and the [Archon API documentation](https://www.archon.gg/wow/articles/help/api-documentation) search snippet. The official docs pages (`warcraftlogs.com/api/docs`, `/v2-api-docs/`, `archon.gg/.../api-documentation`) returned HTTP 403 to the fetcher, so they were not read in full.
- **Classic flavours.** The official [RPGLogs API SDK](https://github.com/RPGLogs/RPGLogsApiSdk) selects a game with `classic.warcraft` or `vanilla.warcraft`, which implies `classic.` and `vanilla.` hosts. A [2021 Warcraft Tavern report](https://www.warcrafttavern.com/tbc/news/warcraft-logs-unveils-plans-for-servers-as-we-move-toward-tbc/) says era rankings would live on `vanilla.warcraftlogs.com` in a "Season 0" partition.
- **Unknown.** No page found names the host, zone IDs, encounter IDs or partition for WoW Forever. Archon serves Forever pages under `archon.gg/wow-forever/`, but that does not say which API host holds Forever reports. The API therefore reads `WCL_HOST` (any `*.warcraftlogs.com`, default `www.warcraftlogs.com`). Check it with one real report before trusting an import.
- **Schema.** The [SDK type docs](https://rpglogs.github.io/RPGLogsApiSdk/) confirm `Report.fights(killType, fightIDs, …)`, `ReportFight` (`encounterID`, `startTime`, `endTime`, `kill`, `size`, `difficulty`, `friendlyPlayers`), `masterData.actors(type, subType)`, `playerDetails(killType, fightIDs, includeCombatantInfo, …)` and `table(dataType, fightIDs, sourceID, abilityID, …)` with `TableDataType` values `DamageDone`, `Casts`, `DamageTaken`, `Resources` and `Summary`.
- **Unverified shapes.** `table`, `playerDetails` and `rankings` return untyped `JSON`. The mapper assumes the long-standing table layout (`data.entries[]` with `name`, `guid`, `total`, `hitCount`, `critHitCount`, `missCount`, `missdetails`, `hitdetails`; Resources `gains[]`; Summary `gear[]` with WoW inventory slots; `playerDetails.data.playerDetails.{tanks,dps,healers}` with `specs`). It also assumes resource type 1 is rage and that `sourceID` selects the player on a DamageTaken table. Every read is defensive, so a different shape yields zeros rather than errors. The test fixtures are synthetic and follow these assumptions.
- **Report codes.** Codes are taken as exactly 16 letters and digits, as seen in report links. The docs read did not state this.
- **Rate limits.** No source read stated the point budget for free clients. One import makes at most 13 queries.

### Built

- `GET /api/v1/logs/{code}` (`WarcraftLogs.java`, `LogsMapper.java`, `LogsController.java`). It validates the code, reads `WCL_CLIENT_ID`, `WCL_CLIENT_SECRET` and `WCL_HOST` from the environment (Compose `env_file: .env`, `required: false`), and returns up to 12 Protection Warrior kills: encounter, duration, DPS, casts, hits, crits and damage per ability, incoming melee avoidance, rage gained and the 17 positional gear IDs. It answers 503 without keys, 400 for a bad code, 404 for a missing report, 403 for a private one, 502 for upstream failures and 429 while another import runs. RestClient uses 5 s connect and 15 s read timeouts, and no new fight query starts after 30 s, so an import fits the 60 s NGINX proxy timeout. A cut-short import is marked as such. The two GraphQL queries are documented constants.
- The `aegis-logs-1` paste-in. Pages and the local app read the same shape from a textarea or file. **Export import** saves one.
- Calibration in Parse Lab (`logs.js`, `calibrate.js`). It fills boss, fight length, uptime, incoming rage per second and logged DPS, clamping to the form limits with a note. It compares simulated and logged DPS for each modelled ability, and records the error per boss under `aegis-v1-parses`.
- `logPeers(rows, match)` in `logs.js`. It filters normalized ranking rows by encounter, size, difficulty, partition, metric and bracket, and returns a DPS cohort for Parse Lab or the gear journal. Nothing calls it yet, because no rankings rows are fetched.
- Gear journal links. The journal offers each loaded fight's logged gear as a peer, and a snapshot can name a parse from `aegis-v1-parses`.

### Deferred

- **Rankings cohorts.** `Encounter.characterRankings(className, specName, metric, partition, difficulty, size, bracket, page, includeCombatantInfo, …)` is documented, but it returns untyped JSON, and the Forever zone, encounter and partition IDs are unknown. The endpoint waits until a keyed spike records one real response. `logPeers` is ready for its rows.
- **Logged ability names.** The `Iceblade frost` row only shows simulated DPS, because no logged name for it is confirmed. On 20 December 2026 the [Wowhead Classic tooltip for Iceblade Hacker](https://www.wowhead.com/classic/item=13952) shows "+ 1 - 5 Frost Damage" as plain weapon damage, with no proc text or spell ID. `Simulator.java` adds a flat 41 frost damage on every white hit and Heroic Strike with this weapon. Forever items can differ from Classic, so check that value against the Forever item when the model next changes. The [Forever page](https://www.wowhead.com/forever/item=13952/iceblade-hacker) could not be read (HTTP 403). The other modelled names (`Melee`, `Shield Slam`, `Revenge`, `Heroic Strike`, `Sunder Armor`) are also unchecked against Warcraft Logs. Read one real Forever report, then add a name map in `logs.js`.
- **Per-pull simulation inputs.** Simulated ability values are averages for the selected set over the filled scenario. `shield-1` takes no per-pull gear, avoidance or boss swing timer, and the Scenario fields were not changed. Melee uptime is estimated from swings and weapon speed. Incoming rage is an upper bound when the log does not separate melee rage.
- **Threat and avoidance comparison.** The import returns incoming avoidance, but the result shape has no simulated avoidance to compare it with.
- **Live check.** Confirm the host, table shapes and resource ID with a real report and keys, then replace the synthetic fixtures' assumptions with a recorded, anonymised response.
