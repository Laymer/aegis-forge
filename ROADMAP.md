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

- **Spike first.** Find the Forever host and partition for the Warcraft Logs v2 GraphQL API. Public data uses client-credentials OAuth.
- **Import.** An opt-in `GET /api/v1/logs/{code}` takes a public report code. It returns your Protection Warrior fights: encounter, duration, DPS, casts, hits and crits per ability, avoidance, rage gained, and the gear worn on each pull.
- **Calibration.** Parse Lab fills in fight length, uptime and rage per second automatically. It shows simulated against actual damage for each ability and tracks that error over time. The error decides when `shield-1` needs a new version (`change-combat-model` runbook).
- **Cohorts.** Public rankings replace the pasted DPS sample. They must match encounter, size, difficulty, partition, metric and bracket, and include gear where the API offers it. Parse history is kept per boss, next to the gear journal.
- **First slice:** import one report and compare per-ability damage. Rankings follow.
