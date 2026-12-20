# Roadmap

Ideas for tracking gear progress against the WoW Forever US PvP armory, public best-in-slot (BiS) lists and parsed raid logs. These are proposals. Nothing here is built yet. Agents should ask before starting one, and should treat each data-source note as unverified until it is checked.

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

- **Data.** A new `bis.js` holds one dated list per source, with links. It follows the `catalog.js` pattern, so it ships everywhere (AGENTS.md, "Coupled changes" 9). Lists are entered by hand through the `refresh-snapshots` runbook. Nothing is scraped.
- **Gap view.** Each slot shows how the equipped item compares with each list and with their consensus. The compare dialog badges the items each list picks.
- **Upgrade ranking.** `POST /api/v1/upgrades` simulates every legal single-slot swap on common seeds, at a reduced trial count, and returns the change in DPS, TPS, health and passive boss crit for each. The browser applies its own prices (snapshot, overrides, owned items) and ranks the next five upgrades by gain per gold. Items from dungeons, quests or reputation are ranked by effort tier instead.
- **First slice:** `bis.js` and the gap view. The endpoint follows.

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
- `logPeers(rows, match)` in `logs.js`. It filters normalized ranking rows by encounter, size, difficulty, partition, metric and bracket, and returns a DPS cohort for Parse Lab or the gear journal.

### Deferred

- **Rankings cohorts.** `Encounter.characterRankings(className, specName, metric, partition, difficulty, size, bracket, page, includeCombatantInfo, …)` is documented, but it returns untyped JSON, and the Forever zone, encounter and partition IDs are unknown. The endpoint waits until a keyed spike records one real response. `logPeers` is ready for its rows.
- **Per-pull simulation inputs.** Simulated ability values are averages for the selected set over the filled scenario. `shield-1` takes no per-pull gear, avoidance or boss swing timer, and the Scenario fields were not changed. Melee uptime is estimated from swings and weapon speed. Incoming rage is an upper bound when the log does not separate melee rage.
- **Threat and avoidance comparison.** The import returns incoming avoidance, but the result shape has no simulated avoidance to compare it with.
- **Live check.** Confirm the host, table shapes and resource ID with a real report and keys, then replace the synthetic fixtures' assumptions with a recorded, anonymised response.
