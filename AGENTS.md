# AGENTS.md

Guidance for AI coding agents working on Aegis Forge. People should start with [README.md](README.md). Claude Code reads this file through [CLAUDE.md](CLAUDE.md).

## Purpose

Aegis Forge is an unofficial planner for one character: a level 60 Human Protection Warrior on WoW Forever, US PvP, Alliance. It answers two questions. How do I reach raid-ready gear on a gold budget? What does each threat or survival choice cost? It has five views, routed by URL hash:

- `#equipment` has a 17-slot paper doll, four presets (Buy & craft, Pre-raid BiS, Survival, Most worn), the top five items per slot, a compare dialog and static character stats.
- `#shopping` prices auction purchases from a dated Umbral Market snapshot, in integer copper. It supports live refresh, manual prices, owned items, the Lionheart Helm routes and a gold cap.
- `#guide` has the hit-upgrade route, the progression steps and the most-worn gear shares.
- `#journal` imports armory or item-ID exports, keeps dated gear snapshots with charts and compares peers.
- `#parse` is Parse Lab. The seeded `shield-1` simulation compares two loadouts and computes local percentiles, never official parses.

The same files deploy in two ways:

- GitHub Pages serves the root of `main` as a static site. There is no API, so Parse Lab shows precomputed runs from `samples.js`.
- Docker Compose runs NGINX, which serves the files and proxies `/api/`, and the Spring Boot API. It publishes only `127.0.0.1:${AEGIS_PORT:-8080}`. The standalone JAR serves both from `127.0.0.1:8080`.

## Repository map

- `index.html` is the shell. It loads plain scripts with `defer` in this order: `catalog.js`, `model.js`, `samples.js`, `parse.js`, `logs.js`, `calibrate.js`, `armory.js`, `journal.js`, `app.js?v=3`, `bis.js`, `gap.js`, `upgrades.js`. They share globals. There are no modules and no bundler.
- `catalog.js` is data only. `SNAPSHOT` is a one-line price snapshot and `CATALOG` holds the curated items under 15 slot keys (README states the count). Java parses this file too.
- `model.js` holds logic that never touches the DOM:
  - `SLOTS`, `KEYS`, `DB`, `PRESETS`, `SHARES`, `MATS`, `INGREDIENTS`, `STAT` and `BEST`
  - `conflict()`, `valid()` and `stats()`
  - `price()`, `line()`, `sum()`, `lion()`, `cart()`, `sliceMarket()` and `ranked()`
  - It reads the globals `state` and `market`, which `app.js` defines (`test.cjs` defines them in tests).
- `app.js` renders template strings into `innerHTML` and dispatches events through `data-*` attributes and the `actions` table. It also handles localStorage, share links and price refresh.
- `parse.js` is the `ParseLab` IIFE. It holds the boss benchmarks and form `fields`, POSTs to `/api/v1/simulate`, renders results and exports JSON.
- `armory.js` is the DOM-free `Armory` namespace: armory and ID-list parsing, slot mapping, journal snapshots, validation and peer comparison. `test-journal.cjs` tests it and `test.cjs` runs that file.
- `journal.js` is the `Journal` IIFE for `#journal`. It calls `/api/v1/armory/{realm}/{name}` and `/api/v1/simulate` only on localhost. When `calibrate.js` is loaded it offers logged fights as peers (`LogsLab.current()`) and lets a snapshot link a parse from `aegis-v1-parses`.
- `bis.js` holds the hand-entered best-in-slot lists (`BIS`), data only. `gap.js` holds the DOM-free gap and upgrade-ranking logic, tested by `test-bis.cjs` through `test.cjs`. `upgrades.js` is the `BisView` IIFE that renders them on `#equipment` and calls `POST /api/v1/upgrades` (`UpgradePlanner.java`).
- `logs.js` (pure, DOM-free, tested by `logs.test.cjs`) and `calibrate.js` (the `LogsLab` UI) load after `parse.js` and before `app.js`. They import Warcraft Logs fights in the `aegis-logs-1` shape and store calibration history under `aegis-v1-parses`. `WarcraftLogs.java`, `LogsMapper.java` and `LogsController.java` serve the opt-in `GET /api/v1/logs/{code}`.
- `samples.js` holds `PARSE_SAMPLES`, the raw API response for each preset. It is generated. Never edit it by hand.
- Assets:
  - `style.css` styles the planner and `parse.css` styles Parse Lab.
  - `items.webp` is the icon sprite sheet, 11 × 10 cells.
  - `knight.webp` is the portrait and `crest.svg` is the crest.
  - `cinzel.woff` must ship with `Cinzel-OFL.txt`.
- `src/main/java/io/aegisforge/parse/`:
  - `ParseApplication.java` holds the app and the package-private `ParseController`.
  - `ArmoryController.java`, `ArmoryClient.java` and `ArmoryMapper.java` serve the opt-in armory import. Keys come from `BLIZZARD_CLIENT_ID` and `BLIZZARD_CLIENT_SECRET` in `.env`.
  - `GearCatalog.java` parses `catalog.js`, validates loadouts and derives `Gear` stats.
  - `Simulator.java` validates scenarios, then runs seeded trials and computes percentiles and the histogram.
- `src/test/java/io/aegisforge/parse/` has JUnit tests that pin exact stats and seeded behaviour.
- `test.cjs` has dependency-free Node tests for the catalog, presets, conflicts, stats and prices.
- `example.json` is the reference request used by README and CI.
- Build and deployment: `pom.xml`, `Dockerfile`, `.dockerignore`, `compose.yaml`, `nginx.conf` and `.github/workflows/compose-check.yml`.

## Commands

Run these from the repository root. README shows PowerShell. Bash is shown here.

- `node test.cjs` needs Node 20 or later (CI uses 26.15.1). It is fast. Run it after every change to `catalog.js`, `model.js` or `test.cjs`.
- Strict-JSON check of `CATALOG`, the same parse Java runs (silent when it passes): `node -e "const s=require('fs').readFileSync('catalog.js','utf8'),m='const CATALOG = ';JSON.parse(s.slice(s.indexOf(m)+m.length,s.lastIndexOf(';')))"`
- `docker compose build api` runs `mvn verify` (compile and JUnit) inside `maven:3.10.3-eclipse-temurin-27`. Java 27 is required. If `java -version` reports an older JDK, use this command and never lower `java.version`. Use `mvn clean verify` only if JDK 27 and Maven 3.10.3 are installed.
- Full stack, as CI checks it. Set `AEGIS_PORT` if port 8080 is busy.

  ```bash
  docker compose up --build --wait
  curl -fsS http://127.0.0.1:8080/api/v1/health      # status UP, model shield-1
  curl -fsS --json @example.json http://127.0.0.1:8080/api/v1/simulate \
    | jq -c '[.current.median, .comparison.median, .current.gear.hp, .comparison.gear.hp]'
  docker compose down
  ```

  The expected output is `[335.6,384.71,5489,4769]`.
- Static preview: open `index.html`, or serve the root with any static server. Parse Lab then shows the saved samples.

## Coupled changes

These are the places where one edit silently requires another. Read the relevant entry before you edit.

1. **Java parses `catalog.js` as text.** `GearCatalog` takes everything between `const CATALOG = ` and the last `;` in the file, then parses it as strict JSON.
   - Keep `CATALOG` last in the file, in strict JSON: double-quoted keys, no comments, no trailing commas, no expressions.
   - `SNAPSHOT` stays above it, on one line.
   - Java reads `id`, `name`, `group` and `stats`. It requires IDs that are positive and unique across all slots, every slot key, and `dps` and `speed` on main-hand weapons.
   - `node test.cjs` runs the file as JavaScript, so it misses JSON errors such as `+10`, trailing commas or comments. Run the strict-JSON check or `docker compose build api` after editing.
2. **Stat formulas exist in two languages.** `stats()` in `model.js` and `GearCatalog.resolve()` both hold the Human Warrior base stats and the set bonuses for Valor, Heroism and Imperial Plate, which are matched by item name. Change both together. `GearCatalogTest` pins the exact `Gear` of every preset.
3. **Simulation inputs are mirrored.** The `Simulator.Scenario` fields and their `validate()` bounds must match `fields`, `parseCohort()` and the request object in `parse.js`, the `median()` request in `journal.js` (a copy of `example.json` with the user's Anticipation rank), `UPGRADE_FIELDS` in `gap.js` (the `UpgradePlanner.Request` fields, read from `ParseLab.settings()`, which validates against `fields`), and the ranges stated in README. The API rejects unknown JSON properties, so add a request field on both sides at once. NGINX caps request bodies at 128 KB.
4. **Seeded results are pinned.** These inputs change the reference output: `Simulator`, the stat formulas, preset IDs, `example.json` and the stats of any item in a preset. After changing any of them, update:
   - the pins in `SimulatorTest` and `GearCatalogTest`
   - the CI `jq` check
   - README "Reproduce a scenario"
   - `samples.js`

   If the behaviour changed on purpose, also bump the model id `shield-1`. See the `change-combat-model` runbook.
5. **Prices are pinned.** For the bundled `SNAPSHOT`, `test.cjs` asserts exact copper totals (`22582823`, `6326002`, `4750000`, `1980000`) and assumes item 22385 has no quote. README states the snapshot's date. `app.js` discards saved markets older than `SNAPSHOT.ts`.
6. **Benchmarks are dated.** `bosses` in `parse.js` holds `[name, Archon path, P95 DPS, parse count]`. The raid label comes from list position (`b<3` means Barrow Deeps). Chillhowl's P95 (315) is also the default target in three places in `parse.js`, in `example.json` and in `median()` in `journal.js`, and it feeds `targetPercent` in `samples.js`.
7. **Raider shares come from one snapshot.** These come from the same WoW Forever Progress snapshot, so change them together: `PRESETS.seen.ids`, `SHARES` and the "3,351" count in `model.js`, the `#guide` text in `app.js`, and README.
8. **Code refers to specific item IDs.**
   - 12640 (Lionheart Helm) in `MATS` and `lion()`
   - 13952 (Iceblade Hacker) in `Simulator`
   - 10258, 18357, 19257 and 19267 in `sliceMarket()`
   - more IDs in `PRESETS`, `BEST`, and in `guide()` and `actions.route()` in `app.js`

   Search for an item's ID before you remove or change it.
9. **Shipping uses an allowlist.** Pages serves every file. Docker and the JAR ship only what `.dockerignore`, both `COPY` lines in the Dockerfile and the `pom.xml` resources all list. That is currently `index.html`, `*.js`, `*.css`, `*.woff`, `*.svg`, `*.webp` and `Cinzel-OFL.txt`. A new file type or folder needs all three.
10. **Versions move together.** The Docker image tags, the `pom.xml` parent and `java.version`, the CI Node, Compose and action versions, and the README "Stack versions" table form one upgrade.
11. **Compatibility.** Keep these working:
    - the localStorage keys `aegis-v1-build`, `aegis-v1-market`, `aegis-v1-lastcheck`, `aegis-v1-journal` (journal version 1; `aegis-v1-journal-backup` keeps a stored journal whose entries no longer pass validation; a snapshot's optional `log` names an entry of `aegis-v1-parses`) and `aegis-v1-parses`
    - the state shape from `initial()`, so old saves still load (invalid saves reset to the default)
    - share links in the form `?gear=<17 IDs joined by ->&ant=<0-5>`
    - the five hash routes
    - `/api/v1/health`, `/api/v1/simulate`, `/api/v1/armory/{realm}/{name}`, `/api/v1/upgrades`, `/api/v1/logs/{code}` and port 8080
12. **The icon grid is fixed at 11 × 10 cells.** It is hard-coded in `icon()` in `app.js`, in the `.icon` background size in `style.css` and in the `sprite<110` check in `test.cjs`. Only cell 109 is unused. Growing `items.webp` means changing all three.

## Conventions

Frontend

- Use plain browser JavaScript with `'use strict'`. Add no dependencies, no build step and no `package.json`. Keep the compact house style (short names, arrow functions, HTML in template strings), and match the nearby code rather than reformatting it.
- `catalog.js` and `model.js` must stay DOM-free, because `test.cjs` runs them in `node:vm`.
- Money stays in integer copper throughout: check it with `Number.isSafeInteger` and format it with `gold()`. Percentage stats are in percentage points.
- Catalog strings are trusted and go into HTML raw. Escape anything that comes from users, files or external APIs before it reaches `innerHTML`.
- External requests use `credentials:'omit'` and a timeout, and send no personal data. Keep the one-hour price-refresh throttle, and keep the "Data by Umbral Market" credit wherever prices appear.
- Keep the accessibility attributes (`aria-*`, the `role="status"` toast) and the focus styles.

Backend

- Java 27 and Spring Boot 4.2.1, with `spring-boot-starter-webmvc`. Jackson 3 lives in `tools.jackson.*`, not `com.fasterxml.jackson.databind`.
- Use records for DTOs. Reject invalid input with an `IllegalArgumentException` whose message the user can read; it maps to HTTP 400. Validate before any expensive work.
- Keep the `Semaphore(2)` limit (HTTP 429), the default `server.address=127.0.0.1` and `server.error.include-message=never`.
- All randomness comes from the request `seed` through `SplittableRandom` splits. Adding or reordering a random draw changes every pinned number.
- Never evaluate `catalog.js` as JavaScript.

Data and writing

- Every item needs an `https://` tooltip URL, a `source`, a `note` and a sprite. Take stats from the tooltip. Never estimate them.
- Snapshot data shows its retrieval date and source link in the app and in README.
- README and UI copy use short declarative sentences and dates like "20 December 2026", and they link their sources. Claim nothing beyond what the model supports. README commands stay in PowerShell.

Git

- Commit subjects are imperative and specific (see `git log`). CI runs only on pushes to `main` and on manual runs, so run the checks locally first.
- The repository and its Pages site are public: commit no secrets, personal data or machine paths. `.env` stays untracked.

## Done checklist

- [ ] `node test.cjs` passes.
- [ ] If you changed Java, `catalog.js`, `example.json` or a preset, `docker compose build api` passes.
- [ ] If seeded results changed, the full-stack check passes, and the pins, CI, README and `samples.js` are updated.
- [ ] README and in-app text match the new behaviour, numbers and dates.

## Runbooks

These are plain Markdown steps any agent can follow. Claude Code also loads them as skills.

- [Refresh snapshots](.claude/skills/refresh-snapshots/SKILL.md): prices, Archon benchmarks and raider shares
- [Add or edit a catalog item](.claude/skills/add-catalog-item/SKILL.md)
- [Change the combat model](.claude/skills/change-combat-model/SKILL.md), including how to regenerate `samples.js`

## Roadmap

[ROADMAP.md](ROADMAP.md) lists proposed features. An idea is built only where its section has a status note. Ask before starting one that is not.

## Claude Code settings

`.claude/settings.json` allows the test commands above without a prompt. It also runs `.claude/hooks/test-after-edit.cjs` after every edit to `catalog.js` or `model.js`. The hook runs the strict-JSON check and `node test.cjs`, and shows any failure to Claude.
