# Roadmap

Ideas for tracking gear progress against the WoW Forever US PvP armory, public best-in-slot (BiS) lists and parsed raid logs. These are proposals. Idea 1 is partly built (see its status). Agents should ask before starting one, and should treat each data-source note as unverified until it is checked.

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

- **Data.** A new `bis.js` holds one dated list per source, with links. It follows the `catalog.js` pattern, so it ships everywhere (AGENTS.md, "Coupled changes" 9). Lists are entered by hand through the `refresh-snapshots` runbook. Nothing is scraped.
- **Gap view.** Each slot shows how the equipped item compares with each list and with their consensus. The compare dialog badges the items each list picks.
- **Upgrade ranking.** `POST /api/v1/upgrades` simulates every legal single-slot swap on common seeds, at a reduced trial count, and returns the change in DPS, TPS, health and passive boss crit for each. The browser applies its own prices (snapshot, overrides, owned items) and ranks the next five upgrades by gain per gold. Items from dungeons, quests or reputation are ranked by effort tier instead.
- **First slice:** `bis.js` and the gap view. The endpoint follows.

## 3. Warcraft Logs import and a calibrated Parse Lab

**Data source:** parsed raid logs on Warcraft Logs and Archon.

- **Spike first.** Find the Forever host and partition for the Warcraft Logs v2 GraphQL API. Public data uses client-credentials OAuth.
- **Import.** An opt-in `GET /api/v1/logs/{code}` takes a public report code. It returns your Protection Warrior fights: encounter, duration, DPS, casts, hits and crits per ability, avoidance, rage gained, and the gear worn on each pull.
- **Calibration.** Parse Lab fills in fight length, uptime and rage per second automatically. It shows simulated against actual damage for each ability and tracks that error over time. The error decides when `shield-1` needs a new version (`change-combat-model` runbook).
- **Cohorts.** Public rankings replace the pasted DPS sample. They must match encounter, size, difficulty, partition, metric and bracket, and include gear where the API offers it. Parse history is kept per boss, next to the gear journal.
- **First slice:** import one report and compare per-ability damage. Rankings follow.
