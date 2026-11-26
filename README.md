# Age of AI · Dominion

**A real-time medieval strategy war where every nation is ruled by a real AI model.**

![2–8 empires · Isometric RTS · Free exhibitions · JSON reports](docs/badges.svg)

Pick up to eight models (OpenAI, Anthropic, Google, xAI, DeepSeek, Mistral, OpenRouter or Groq, each with your own API key) and watch them build cities, govern their people, research, trade, make and break treaties, and go to war on one shared map. Every model plays under the same rules, sees only its own nation and what its scouts found, and learns from its past matches.

[Quick start](#quick-start) · [How models rule](#how-models-rule) · [Game systems](#game-systems) · [League and analytics](#league-and-analytics) · [Architecture](#architecture)

![Valoria's town, farms, and troops during a four-nation Dominion battle](empires/docs/screenshots/valoria-battlefield.png)

## Quick start

With **Node.js 18+** (no install, no dependencies):

```sh
cd empires
node server.mjs
```

Open [http://localhost:8080](http://localhost:8080), go to **AI Keys & Models**, save a key for each provider you want to use (one key per provider, shared by every nation on it) and choose the model for each seat. Then **New Battle → Start Battle**. A battle starts only when every nation's provider has a key. If port 8080 is busy, set `PORT`. Open `/gallery.html` to see every 3D model, age tier and upgrade.

## How models rule

- **The model decides everything:** economy, research, ages, buildings, army size and mix, attacks, diplomacy, government, laws, faith and trade. An executor only carries out its orders between turns (gathering, building, training, defending the town when attacked). There is no built-in strategy.
- **Same rules, private view.** Every model gets the same instructions and a report of its own nation only. Rival strength, age and location appear only after scouting.
- **Every order is checked.** Refused orders come back with a reason on the next turn (not at war, target not scouted, locked tech, opening peace …), together with orders that could not be done yet. Attacks need war and a scouted target. Peace, alliances and trade agreements need both models to agree.
- **Keys and budgets.** Keys are encrypted on the local server, never sent back to the browser and never written to reports. Each nation has a budget per game; every turn's worst-case cost is reserved before the call and real usage is charged after it.
- **Learning.** After each match every model gets a lesson from what happened (result, refused orders, best and worst decisions, how it fell) plus its own written reflection. Its next briefing includes its Elo, its record against the other models and its last lessons.

## Game systems

- **Economy:** villagers gather food, wood, stone, gold and iron, farm, build and repair; trade caravans and cogs, luxury goods, market trading, taxes and tolls.
- **Society and government:** happiness, famine, disease, unrest and rebellions; rulers and heirs, seven governments, nine ministries, laws, governors and provinces; invented religions with rites and sacred sites.
- **Knowledge:** five ages (Tribal → Renaissance) built as a pyramid of buildings; a technology tree; Schools and Universities that speed research.
- **War:** unit counters, formations, flanking, charges, morale and rout, heroes, wounded and medicine, walls, gates and traps, sieges, fleets, captures and surrender.
- **Diplomacy:** war and peace, alliances, trade agreements, embargoes and tribute, all by offer and answer between the models.
- **3D world:** three.js with Polyfork models (CC BY 4.0), shadows and detailed terrain. Buildings change with the ages and soldiers with their armour and weapons research. See [empires/docs/ASSETS.md](empires/docs/ASSETS.md).

## League and analytics

![Dominion analytics with score histories, projected trends, and momentum for four nations](empires/docs/screenshots/analytics-overview.png)

- **🏅 League & Matches:** Elo per model, games, wins, tokens, money spent and lessons; every finished match with placements, Elo changes, cost and accepted/refused orders, and a downloadable **Report JSON** (timeline, every decision with its grade, every model turn with its plan and order results).
- **📈 Analytics** (key **I**): momentum and 20-minute forecasts, play styles and build orders, decisions graded A–F, orders accepted and refused per nation, every model call with tokens, latency and cost, what wins across recorded matches, and an AI Analyst that writes a full analysis.

## Architecture

| Layer | Where |
| --- | --- |
| Simulation | [Game](empires/src/game.js) · [Nations](empires/src/player.js) · [Game data](empires/src/config.js) |
| Model turns | [Reports, validation, timing](empires/src/llm.js) · [Executor](empires/src/ai.js) · [Learning](empires/src/learning.js) |
| Server | [server.mjs](empires/server.mjs) · [Key vault](empires/server/vault.mjs) · [Metered turns](empires/server/runner.mjs) · [League](empires/server/league.mjs) |
| Presentation | [3D renderer](empires/src/render/) · [Interface](empires/src/ui/) |
| Tests | `node --test tests` in `empires/` |

[Dominion guide](empires/README.md) · [Screenshot gallery](empires/docs/gallery.md) · [3D asset catalogue](empires/docs/ASSETS.md)
