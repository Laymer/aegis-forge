# Aegis Forge

[Open the simulator](https://laymer.github.io/aegis-forge/) · [Run Parse Lab locally](#parse-lab) · [Shopping list](https://laymer.github.io/aegis-forge/#shopping) · [Raid guide](https://laymer.github.io/aegis-forge/#guide)

A level 60 Human Protection Warrior planner for WoW Forever. The opening set prioritizes fast purchases on US PvP Alliance. The character illustration is static. Item icons, stats, comparisons, active sets and shopping costs change when you equip a piece.

## Parse Lab

[Try the saved examples](https://laymer.github.io/aegis-forge/#parse) · [Open the running local app](http://127.0.0.1:8080/#parse)

Warcraft Logs evaluates an eligible performance on a recorded kill. A damage parse at the 95th percentile puts the player around the top 5% of the relevant comparison group. Historical scores can differ from current rankings. Match the encounter, raid size, difficulty, spec, rules partition, metric, time window and any item-level bracket before comparing. The default Forever damage metric can include adds. A high DPS percentile alone tells you little about a main tank's positioning, mitigation, threat lead or survival.

### Stack versions

The 20 December 2026 build targets **Java 27**. Docker supplies the JDK, Maven and runtime. You can keep other Java installations on your PC.

| Component | Version | Where it runs |
|---|---|---|
| [Eclipse Temurin](https://github.com/adoptium/temurin27-binaries/releases/tag/jdk-27.0.1.1%2B4) | 27.0.1.1+4 | API runtime, Alpine Linux |
| [Spring Boot](https://spring.io/projects/spring-boot) | 4.2.1 | Web MVC API and executable JAR |
| [Apache Maven](https://maven.apache.org/download.cgi) | 3.10.3 | Java 27 build stage |
| [NGINX](https://nginx.org/en/download.html) | 1.31.11 mainline | Static assets and API proxy |
| [Node.js](https://nodejs.org/en/download) | 26.15.1 LTS | Equipment tests only |
| [Docker Compose](https://github.com/docker/compose/releases/tag/v5.8.1) | 5.8.1 | Pinned in CI, supplied locally by Docker Desktop |

Spring Boot manages the compatible dependency versions, including Spring Framework 7.1.1, Tomcat 11.0.30, Jackson Databind 3.1.9 and JUnit Jupiter 6.1.3. The simulation inputs, browser storage keys, port and HTTP endpoints are unchanged.

### Upgrade an existing checkout

From a clean checkout on `main`, run the following in PowerShell. If you use the ZIP instead, extract the new archive into a fresh directory, open that directory in PowerShell and skip the Git command.

```powershell
git pull --ff-only
docker compose build --pull
docker compose up --wait
Invoke-RestMethod http://127.0.0.1:8080/api/v1/health
```

Expect `status` to be `UP` and `model` to be `shield-1`. Reopen the same local address in the same browser to see saved gear. The standalone JAR now requires Java 27. Run `java -version` before using it.

### Start on Windows

Install [Docker Desktop](https://docs.docker.com/desktop/setup/install/windows-install/) with Linux containers and start it. Use PowerShell from the extracted project directory, or clone the repository first.

```powershell
git clone https://github.com/Laymer/aegis-forge.git
Set-Location aegis-forge
docker compose up --build --wait
```

If you already have the source, only the last line is needed. The first build downloads images and Maven dependencies. Open **http://127.0.0.1:8080/#parse**. Nginx serves the frontend and proxies `/api/` to the internal Spring Boot service. Only a loopback port is published. No API credentials, database or Warcraft Logs account are required.

- Check startup with `docker compose ps` and `docker compose logs --tail=80 api web`. Stop with `docker compose down`.
- If port 8080 is occupied, set `$env:AEGIS_PORT = "8090"` before starting Compose and use port 8090 in the URL.
- To build without containers, use JDK 27 and Maven 3.10.3, then `mvn clean verify` and `java -jar target/aegis-forge.jar`. The standalone ZIP also provides a built `aegis-forge.jar` at the project root for `java -jar aegis-forge.jar` with Java 27. Use one launch method at a time.
- GitHub Pages serves four precomputed Java examples. **Open local build** on Pages transfers the 17 equipped IDs and Anticipation to port 8080. Shopping data, saved sets and local samples stay separate between origins.

### Compare one change at a time

1. Under **Equipment**, assemble the reference loadout and click **Save set**. Change one item or choose a preset.
2. In **Parse Lab**, select **Saved set** for comparison. Pick a boss or enter your own DPS goal. Boss selection changes the benchmark only. Adjust fight length and uptime to your kill, then set raid buffs, armor after debuffs, rage income and Heroic Strike threshold. Use the same seed across experiments.
3. **Run simulation** calculates both loadouts with 100–5,000 trials each. Compare the median, 10th–90th percentile interval, damage by ability, approximate mean TPS, health and passive critical exposure. The histogram always shows the two simulated sets.
4. To evaluate an actual parse locally, enter **Your logged DPS** and open **Use your own DPS sample**. Paste 10–5,000 comparable kill DPS numbers or choose a one-column CSV/TXT with decimal points, no names, no thousands separators and no header. The app expects damage rates, not a raw combat log. Changing encounter clears the sample. **Export JSON** includes the request, any supplied DPS values, the reference and the full result.

**Interpreting the numbers**

- **Target reached** is the percentage of simulated fights meeting the selected DPS threshold. The eight bundled benchmarks are snapshots of [Archon's Normal Protection Warrior tables](https://www.archon.gg/wow-forever/tier-list/tank-rankings/10-player/normal/chillhowl) retrieved 20 December 2026 over 14 days across both factions. Follow each in-app link to check for changes. For Onyxia or a custom encounter, supply a target manually. Zero disables it.
- **Local percentile** ranks logged DPS, or the selected set's simulated median, against your imported sample. Without a sample the reference is the comparison set's simulated trials. Each lower value counts as one and a tie counts as half. For example, 310 DPS against `200 220 235 250 255 290 310 325 365 390` earns `100 × (6 + 0.5) / 10 = 65`. Ten kills make a coarse, potentially biased sample. A single published P95 threshold cannot determine a percentile curve. The app never submits results to Warcraft Logs or assigns an official score.

### Import a logged fight

Parse Lab can read one Protection Warrior kill from a public Warcraft Logs report. The import is optional and off by default.

1. Create a client at [Warcraft Logs API clients](https://www.warcraftlogs.com/api/clients/). Put its ID and secret in a `.env` file at the project root. Git ignores this file. Compose passes it to the API only.

   ```powershell
   Add-Content .env "WCL_CLIENT_ID=your-client-id`nWCL_CLIENT_SECRET=your-client-secret"
   docker compose up --build --wait
   $code = Read-Host 'Report code (16 letters and digits)'
   Invoke-RestMethod "http://127.0.0.1:8080/api/v1/logs/$code"
   ```

2. In **Parse Lab**, paste the report code or link under **Import a logged fight** and select **Import report**. The API sends only the code, fight IDs and actor IDs to Warcraft Logs. It lists up to 12 pulls, one per kill and Protection Warrior. An import stops starting new queries after 30 seconds and says when pulls were left out.
3. Select **Fill Parse Lab**. It sets the boss, fight length, melee uptime, incoming rage per second and your logged DPS. Values outside the form limits are clamped, and a note says so. Uptime is estimated from swings and weapon speed. Then run the simulation.
4. **Simulated against logged** compares each modelled ability's DPS with the log. **Record in history** keeps the error per boss in this browser.

Without keys, `GET /api/v1/logs/{code}` returns HTTP 503 with a readable message. Invalid codes return HTTP 400. On GitHub Pages, paste an `aegis-logs-1` JSON file saved with **Export import** instead. The import is read in the browser and never uploaded. The Warcraft Logs host for WoW Forever was not verified on 20 December 2026. Set `WCL_HOST` in `.env` if your reports live on another `warcraftlogs.com` host. See [ROADMAP.md](ROADMAP.md) for what is unverified.

### Reproduce a scenario

```powershell
Invoke-RestMethod http://127.0.0.1:8080/api/v1/health
$result = Invoke-RestMethod http://127.0.0.1:8080/api/v1/simulate -Method Post -ContentType 'application/json' -InFile ./example.json
$result.current
$result.comparison
```

[example.json](example.json) compares Buy & craft to Pre-raid BiS. The 1,000-trial default uses 150 seconds, 95% uptime, +600 attack power, +8 percentage points of crit, 900 armor after debuffs, 12 incoming rage/s, a 45-rage Heroic Strike threshold, 80 ms GCD delay and seed 6060. Expect approximately **335.6 vs 384.7 median DPS** and **5,489 vs 4,769 unbuffed HP**. These are outputs of the model. The extra 49 DPS costs 720 HP in this comparison. Review incoming spikes and healer feedback before making that trade.

The API validates both 17-slot lists against `catalog.js` and derives their stats including supported sets. It returns HTTP 400 for invalid scenarios and HTTP 429 when both simulation slots are busy. Rerun an export by POSTing its `request` object. Each result includes per-set summaries, two histogram series and the local reference statistics. `mvn test` covers the gear presets, conflicts, deterministic trials and scoring.

The [GitHub Actions workflow](.github/workflows/compose-check.yml) runs on pushes to `main`. It brings the Compose stack up and checks health, the reference simulation above and, without keys, HTTP 503 for a valid armory name and Warcraft Logs code, HTTP 400 for invalid ones, HTTP 200 with a non-empty swap list from `POST /api/v1/upgrades`, and HTTP 404 for test files such as `test-journal.cjs`.

### Scope of the combat model

- `shield-1` is a seeded event simulation for a Human Protection Warrior attacking a level 63 target from the front. It starts at 40 rage, models a centered downtime interval and divides damage by full encounter time. Both sets start from the same random seeds. Trial spread describes RNG within these assumptions and excludes uncertainty in the model itself.
- Shield Block runs off the global cooldown. The priority is Shield Slam IV, triggered Revenge V, then Sunder Armor V. Heroic Strike VIII replaces a white swing at the configured rage threshold. Set 101 to disable it. Armor is fixed after debuffs. Sunder generates threat without applying a second armor reduction.
- The model assumes full Bastion, Focused Rage and Defiance, 8% base miss, 6.5% dodge, 14% frontal parry, 4.8 points of crit suppression and 40% white glancing blows. It approximates incoming swings every two seconds to trigger Revenge. Incoming rage is a user estimate. Shield Block charges, avoidance, threat, rage generation and latency are simplified. See [Simulator.java](src/main/java/io/aegisforge/parse/Simulator.java) for every coefficient.
- No boss phases, cleave, deaths, incoming damage, healing, Execute phase, consumable timing or random item procs are simulated. Iceblade's flat frost component is included. Passive boss crit is a defense-based estimate before active Shield Block. Verify the rotation and measured damage against your own logs before trusting an absolute DPS estimate.

**Research references**

- [Warcraft Logs on rankings and parses](https://www.archon.gg/wow-forever/articles/help/rankings-and-parses) and [Forever ranking rules discussion](https://www.archon.gg/wow-forever/articles/news/warcraft-logs-on-the-pull-10-podcast)
- [Icy Veins rotation](https://www.icy-veins.com/wow-forever/protection-warrior-tank-pve-rotation-cooldowns-abilities) and [Wowhead stat priorities](https://www.wowhead.com/forever/guide/classes/warrior/protection/stat-priority-pve-tank)
- [WoWSims Forever warrior mechanics](https://github.com/wowsims/forever/tree/a7ab36f97602f194a3e91378d6ad7e82f8ed7527/sim/warrior) and [mechanics evidence](https://github.com/wowsims/forever/tree/a7ab36f97602f194a3e91378d6ad7e82f8ed7527/docs/evidence). Aegis uses an independent, narrower model.


## Use the planner

1. Select **Buy & craft** to see a fully tradeable starter build, or **Pre-raid BiS** for a shield threat target built around 8% melee hit. **Survival** trades offense for physical durability. **Most worn** assembles the individual slot leaders from a raid sample.
2. Select any of the 17 slots. Compare the top five choices, switch source filters or expand the pool. Preview differences include passive set bonuses. In the full table below the character, select a name to preview it first.
3. Open **Shopping list** to choose a Lionheart plan, override unit costs or mark existing inventory. A quote is required for every planned purchase. The planner lets you simulate over-budget upgrades and blocks list export if your priced purchases exceed the cap or need verification.
4. Open **Raid guide** to apply five specific hit upgrades to the starter set or examine the most-worn gear. Select **Save set** to keep one additional set in this browser. Share links carry only item IDs and the Anticipation rank.

## Gear journal

[Open the journal](https://laymer.github.io/aegis-forge/#journal)

- **Import.** Paste a Blizzard Profile API equipment JSON, a share link or item IDs from an addon export. Seventeen IDs in slot order map by position. Other lists fill slots by item type. The planner's slot and uniqueness rules apply. Slots without an import keep your current item. Items missing from the catalogue are listed with a link to the [add-catalog-item runbook](.claude/skills/add-catalog-item/SKILL.md).
- **Snapshots.** Save the equipped set with a date, the gold spent so far and a note. The journal stays in this browser under `aegis-v1-journal`. **Export JSON** and **Import JSON** move it between browsers. Import checks every entry and replaces the journal. If a saved entry stops matching the catalogue, the journal skips it, says so and keeps the original under `aegis-v1-journal-backup`.
- **Charts.** Health, hit, expertise, Defense, median DPS and gold spent appear as six small charts. Locally, median DPS comes from a Parse Lab run with the [example.json](example.json) settings and your Anticipation rank. On Pages it comes from the saved Java sample when the set matches a preset at Anticipation 5, and is otherwise blank.
- **Owned gear.** The journal lists items that are new since the previous snapshot. **Mark owned** ticks their lines in the shopping list.
- **Peers.** Import another Protection Warrior the same way and name them. The journal compares their items slot by slot, and their stats when every item is in the catalogue. A Warcraft Logs fight imported in Parse Lab can also supply a peer: choose **Import logged gear** in the Peers card. Warcraft Logs rankings are not a peer source yet.
- **Parses.** When Parse Lab history holds a recorded parse, the snapshot form can link one. The history table then shows its boss, logged DPS, report code and fight.

### Optional armory sync

The local API can read the armory itself. It needs your own [Battle.net API client](https://community.developer.battle.net/access/clients). The keys stay in `.env`, which Git ignores. The browser and the Pages site never receive them. The same `.env` can also hold the Warcraft Logs keys, so the commands append instead of overwriting.

```powershell
Add-Content .env "BLIZZARD_CLIENT_ID=your-client-id`nBLIZZARD_CLIENT_SECRET=your-client-secret"
docker compose up --build --wait
Invoke-RestMethod http://127.0.0.1:8080/api/v1/armory/forever/firstname-surname
```

- Forever is realmless, so keep `forever` as the realm. Another realm slug adds a realm segment to the Battle.net path.
- The defaults are `https://us.api.blizzard.com`, `https://oauth.battle.net` and the namespace `profile-forever-us`. Override them with `BLIZZARD_API_HOST`, `BLIZZARD_OAUTH_HOST` and `BLIZZARD_PROFILE_NAMESPACE` in `.env`.
- Only a [community bug report from 27 November 2026](https://us.forums.blizzard.com/en/blizzard/t/wow-forever-item-levels-missing-from-profile-and-equipment/60854) shows the Forever namespace. Blizzard has not documented it, and it was not tested with live keys on 20 December 2026. See [ROADMAP.md](ROADMAP.md).
- Without keys the endpoint returns HTTP 503 with instructions. Invalid names return 400, unknown characters 404 and Battle.net failures 502. The request sends only the realm, name, namespace and locale.

## BiS gap and upgrades

Below the Top 5 table, **BiS gap** compares each equipped item with public best-in-slot lists and with their consensus. Consensus is the item most lists pick. Rings and trinkets compare as pairs. The compare dialog badges the items each list picks: IV for Icy Veins, WH for Wowhead and WFP for WoW Forever Progress.

The lists in `bis.js` were entered by hand on 20 December 2026. Nothing is scraped or guessed.

- [WoW Forever Progress](https://wowforeverprogress.com/en/bis/warrior-protection), "WFP Recommended" tab: all 17 slots are read. The page names items without IDs. Five match catalogue items by exact name. The other 12 are not in the catalogue yet, so the gap view shows their names only.
- [Icy Veins](https://www.icy-veins.com/wow-forever/protection-warrior-tank-pve-gear-best-in-slot): the page refused automated reads (HTTP 403). No slot is entered.
- [Wowhead](https://www.wowhead.com/forever/guide/classes/warrior/protection/bis-gear): the page loaded without its guide body. No slot is entered.

**Next upgrades** needs the local API. It sends your 17 IDs and Anticipation rank to `POST /api/v1/upgrades`, with your current Parse Lab fight settings (fight length, uptime, extra AP and crit, armor, incoming rage, Heroic Strike threshold, GCD delay and seed). Parse Lab uses its defaults until you open it, and any invalid field falls back to its default. It runs 200 trials per swap, and 100 to 199 for fights longer than 150 seconds, so the request stays under the work cap. The target, boss, comparison set and your Parse Lab trial count do not apply. The API simulates every legal single-slot swap on the same seed and returns the change in median DPS, mean threat per second, health and passive boss crit. Your browser then applies its own prices, manual quotes and owned items. It ranks the five best auction or craft upgrades by gain per gold, and dungeon, quest, currency, PvP and reputation items by effort tier. Owned items count as free. Items without a quote are counted, never ranked. GitHub Pages shows the gap view only.

```powershell
$body = @{ ids = @(12640,287024,273950,287044,13067,16735,16737,16736,14554,287033,2246,284282,2802,833,279259,1169,2100)
  anticipation = 5; seconds = 150; uptime = 95; bonusAp = 600; bonusCrit = 8; armor = 900
  ragePerSecond = 12; queueAt = 45; reactionMs = 80; iterations = 200; seed = 6060 } | ConvertTo-Json
$up = Invoke-RestMethod http://127.0.0.1:8080/api/v1/upgrades -Method Post -ContentType 'application/json' -Body $body
$up.swaps | Sort-Object tps -Descending | Select-Object -First 5
```

The request takes the `/simulate` bounds for the shared fields, except trials, which run from 100 to 500 per swap. The API rejects unknown fields. It refuses requests above 12,000,000 trial-seconds, counted as distinct loadouts × trials × fight seconds, with HTTP 400. It shares the two simulation slots with `/simulate`, so a third concurrent request gets HTTP 429. Gains are `shield-1` model outputs at a reduced trial count. Small differences are noise.

## Price and equipment assumptions

- [Data by Umbral Market](https://umbralmarket.com/forever) · [API](https://umbralmarket.com/forever/developers). The bundled 20 December 2026 10:00 UTC US PvP Alliance snapshot contains the lowest unit buyout and quantity for applicable items. The provider identifies the PvP house. Check the in-game market before paying. Quantities include listings at higher prices.
- **Refresh prices** requests the US house directory and one current Alliance PvP scan. It caches the relevant subset for an hour. A failed, older or mismatched response preserves prior prices. Manual quotes take precedence. No personal data, build or credentials are sent to the provider.
- The budget tracks purchases for the selected set. It excludes consumables, enchantments, quest fees, past purchases and travel. Heroism turn-ins and time gates require separate planning. Other than Lionheart, a crafted item's price means the finished item or your manually entered commission total. Some BoEs depend on raid recipes or materials but require no raid kill from the buyer.
- Estimates use unbuffed base attributes, the Human crit passive, Anticipation, flat item stats and modeled bonuses for Valor, Imperial Plate and Heroism. Temporary effects and conditionals are described separately. Treat Defense and hit as planning aids. The separate Parse Lab tab models a simplified rotation. Equipment is selected manually.
- Editor-curated rankings favor obtainable items and meaningful tank stats. The pre-raid set balances hit against frontal expertise, block value, critical chance, Strength and weapon speed. Rankings stay fixed for comparability, with conflicting items moved to the end. Each pair uses distinct items, including when a duplicate might be legal in game.

## Sources and scope

The catalogue has 146 entries with individual tooltip links, notes and acquisition routes. The data and rankings represent a dated snapshot.

- [Blizzard raid overview](https://worldofwarcraft.blizzard.com/en-us/news/24303009) and [Forever hotfixes](https://worldofwarcraft.blizzard.com/en-us/news/24315281)
- [Icy Veins protection sets](https://www.icy-veins.com/wow-forever/protection-warrior-tank-pve-gear-best-in-slot) and [stat priorities](https://www.icy-veins.com/wow-forever/protection-warrior-tank-pve-stat-priority)
- [Wowhead Protection gear](https://www.wowhead.com/forever/guide/classes/warrior/protection/bis-gear), [Forever Wiki](https://www.foreverwiki.net/w/Lionheart_Helm/) and [ForeverDB](https://foreverdb.net/stats/warrior)
- [WoW Forever Progress](https://wowforeverprogress.com/en/bis/warrior-protection) tracked 3,351 public guilded Protection Warriors with kills on three or more different raid bosses. This cross-region sample reflects popularity after raiding began. It does not establish a single best set.
- [WoWSims Forever](https://pkg.go.dev/github.com/wowsims/forever/sim/core) for the Human Warrior baseline and [Method](https://www.method.gg/wow-forever/dungeon-tier-sets-and-full-tier-dungeon-set-quest-chain-guide-in-wow-forever) for Heroism progression

## Local development

Open `index.html` directly for static previews. Use Spring Boot or Compose for custom simulations on localhost. For GitHub Pages, publish the root of `main`.

- `catalog.js` contains equipment and snapshot data. Prices are integer copper.
- `model.js` contains presets, ranking order, eligibility, stat and budget logic.
- `app.js` and `style.css` render the responsive interface.
- `armory.js` parses armory and ID exports and validates the journal. `journal.js` and `journal.css` render the `#journal` view.
- `bis.js` holds the dated best-in-slot lists. `gap.js` computes the gap and upgrade ranking without the DOM. `upgrades.js` and `bis.css` render them.
- Run `node test.cjs` with Node.js 26.15.1 for equipment, legal-swap, pricing, cap, set, conflict, import and journal regression tests. It also runs `test-journal.cjs` (import, journal and peers), `test-bis.cjs` (BiS lists, gap view and upgrade ranking) and `logs.test.cjs` (Warcraft Logs import and calibration) with synthetic fixtures. Snapshot price assertions should be updated alongside any new bundled snapshot.

## Credits

Unofficial fan project. World of Warcraft and item artwork belong to Blizzard Entertainment. Item icons are sourced from Blizzard's public render service and Wowhead's icon CDN. The warrior portrait is an original AI-generated illustration. Cinzel is distributed under the SIL Open Font License in `Cinzel-OFL.txt`.
