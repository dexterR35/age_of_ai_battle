# 3D asset catalogue: Age of AI Dominion

Dominion renders in 3D with [three.js](https://threejs.org). Every building, person, soldier, horse, ship,
siege engine, animal, tree, rock, mine, crop, shield, weapon and tool is a model from
[Polyfork](https://polyfork.dev). The renderer only reads its manifest, and the files listed here are the models it loads.

- **219 models**, 63.1 MB of GLB, in `empires/models/polyfork/`
- **Manifest:** `empires/src/render/assets.js`
- **Licence:** CC BY 4.0 for each mesh file. Credits are below and in `models/polyfork/credits.json`.
  The models are used unchanged, apart from being scaled, posed and tinted at runtime. Do not republish the
  models folder as a standalone asset pack.
- **Regenerate:** `node scripts/fetch-polyfork-assets.mjs` in `empires/` downloads any missing model and rewrites this file
  (`--force` downloads everything again).

## Upgrades you can see

- **Age** (Tribal → Renaissance) swaps the main building model and grows a compound around it: fence, palisade,
  stone wall with watchtowers, then a curtain wall with corner towers and a gatehouse.
- **Mail research** (scale, chain, plate) swaps shields; unit-line upgrades change the character and weapon.
- **Tools research** (Double-Bit Axe, Shaft Mining, Iron Smelting, Wheelbarrow) changes villagers' tools and loads.

## Rendering

- `src/render/polyfork/library.js` merges each composition into one vertex-coloured geometry with creased normals and
  bakes character poses (and walking draft horses) with gear on the hands; `src/render/polyfork/look.js` sets up
  tone mapping, the shadow-casting sun and the detailed terrain and water materials.
- three.js is vendored in `vendor/three` (MIT) and loaded through an import map, so Dominion needs no install.
- Gallery: <http://localhost:8080/gallery.html>.

## Models

### Buildings (54)

| Model | Id | Kit | Tris | Size (m) | Clips | Used for |
| --- | --- | --- | --- | --- | --- | --- |
| [Alpine Hay Barn](https://polyfork.dev/asset/alpine-hay-barn-3965e5) | `alpine-hay-barn-3965e5` | alpine-and-snow-092f66 | 2074 | 6×4.28×8 | - | Dominion building: stable (Kingdom+) |
| [Ancestral Shrine](https://polyfork.dev/asset/ancestral-shrine-de7ed2) | `ancestral-shrine-de7ed2` | three-kingdoms-settlements-a-1e817b | 2706 | 4×5.49×4 | - | Dominion building: shrine (Tribal+) |
| [Bank](https://polyfork.dev/asset/bank-414f6b) | `bank-414f6b` | frontier-town-a0085b | 1769 | 6×6×8 | - | Dominion building: bank |
| [Blacksmith Forge](https://polyfork.dev/asset/blacksmith-forge-09fa85) | `blacksmith-forge-09fa85` | medieval-village-kit-ca0b43 | 1668 | 5.08×3.96×4.03 | - | Dominion building: blacksmith (Kingdom+)<br>Dominion building: blacksmith (Renaissance+)<br>Dominion building: blacksmith (Tribal+) |
| [Blue-Domed Chapel](https://polyfork.dev/asset/blue-domed-chapel-297391) | `blue-domed-chapel-297391` | mediterranean-island-village-4ac936 | 1251 | 4×6.57×8 | - | Dominion building: temple (Imperial+) |
| [City Gate](https://polyfork.dev/asset/city-gate-77d012) | `city-gate-77d012` | three-kingdoms-settlements-a-1e817b | 3936 | 12×13.9×8 | - | Dominion building: star_fort<br>Dominion building: town_center (Imperial+)<br>Dominion building: town_center (Renaissance+) |
| [Climbable Stone Wall](https://polyfork.dev/asset/climbable-stone-wall-0052e0) | `climbable-stone-wall-0052e0` | the-ultimate-rpg-character-a066e1 | 896 | 2×3×0.5 | - | Dominion building: stone_wall (Imperial+) |
| [Colonial House](https://polyfork.dev/asset/colonial-house-d6f8fd) | `colonial-house-d6f8fd` | dia-de-muertos-f2f8f8 | 1193 | 6×8.49×8 | tick | Dominion building: house (Renaissance+)<br>Dominion building: infirmary (Imperial+) |
| [Column Run](https://polyfork.dev/asset/column-run-018da3) | `column-run-018da3` | myths-of-olympus-d03622 | 1260 | 1.4×6×1.4 | - | Dominion building: council_hall (Imperial+)<br>Dominion sacred site |
| [Commander's Tent](https://polyfork.dev/asset/commander-s-tent-c8b8b5) | `commander-s-tent-c8b8b5` | three-kingdoms-settlements-a-1e817b | 3096 | 7.98×4.63×7.98 | tick | Dominion building: barracks (Tribal+) |
| [Courtyard Residence](https://polyfork.dev/asset/courtyard-residence-342ac2) | `courtyard-residence-342ac2` | three-kingdoms-settlements-a-1e817b | 3563 | 16×5.79×16 | - | Dominion building: courthouse |
| [Dock Cargo Crane](https://polyfork.dev/asset/dock-cargo-crane-ccd97f) | `dock-cargo-crane-ccd97f` | pirate-cove-2ebea4 | 1412 | 3.83×6.62×4.25 | - | Dominion building: dock (Imperial+)<br>Dominion building: dock (Tribal+) |
| [Field Hospital Marquee](https://polyfork.dev/asset/field-hospital-marquee-8cf79b) | `field-hospital-marquee-8cf79b` | world-war-ii-ba2289 | 1408 | 7.98×3.2×8 | tick | Dominion building: hospital<br>Dominion building: infirmary (Imperial+)<br>Dominion building: infirmary (Tribal+) |
| [Fire Lookout Tower](https://polyfork.dev/asset/fire-lookout-tower-75a129) | `fire-lookout-tower-75a129` | nature-forest-kit-f29d6a | 1436 | 4×8.6×4 | - | Dominion unit: siege_tower |
| [French Quarter Townhouse](https://polyfork.dev/asset/french-quarter-townhouse-fd109f) | `french-quarter-townhouse-fd109f` | - | 4204 | 9.78×10.69×7.34 | - | Dominion building: printing_press |
| [Governor's Audience Hall](https://polyfork.dev/asset/governor-s-audience-hall-a4d777) | `governor-s-audience-hall-a4d777` | three-kingdoms-settlements-a-1e817b | 4250 | 20×15.82×16 | - | Dominion building: star_fort<br>Dominion building: town_center (Imperial+)<br>Dominion building: town_center (Kingdom+)<br>Dominion building: town_center (Renaissance+) |
| [Grain Silo](https://polyfork.dev/asset/grain-silo-58ca67) | `grain-silo-58ca67` | cozy-farm-cc979f | 1290 | 3×7.31×3 | - | Dominion building: mill (Imperial+) |
| [Hall of the Gods](https://polyfork.dev/asset/hall-of-the-gods-165e08) | `hall-of-the-gods-165e08` | myths-of-olympus-d03622 | 3224 | 16×12.77×24 | - | Dominion building: council_hall (Imperial+)<br>Dominion building: council_hall (Tribal+) |
| [Harbour Master's Hut](https://polyfork.dev/asset/harbour-master-s-hut-226f34) | `harbour-master-s-hut-226f34` | coast-and-boardwalk-d883fd | 1468 | 4×3.79×4 | tick | Dominion building: dock (Imperial+)<br>Dominion building: dock (Tribal+) |
| [Lean-To Shelter](https://polyfork.dev/asset/lean-to-shelter-f0709f) | `lean-to-shelter-f0709f` | nature-forest-kit-f29d6a | 848 | 3.02×2.01×2.39 | - | Dominion building: archery_range (Tribal+) |
| [Log Cabin](https://polyfork.dev/asset/log-cabin-4fac3b) | `log-cabin-4fac3b` | nature-forest-kit-f29d6a | 1326 | 6×5.47×6.96 | - | Dominion building: lumber_camp (Tribal+) |
| [Market Stall](https://polyfork.dev/asset/market-stall-94937d) | `market-stall-94937d` | medieval-village-kit-ca0b43 | 592 | 1.96×2.02×1.13 | - | Dominion building: market (Tribal+) |
| [Market Stall](https://polyfork.dev/asset/market-stall-9d0b29) | `market-stall-9d0b29` | three-kingdoms-settlements-a-1e817b | 2638 | 4×3.96×4 | - | Dominion building: bazaar<br>Dominion building: market (Kingdom+)<br>Dominion building: market (Renaissance+) |
| [Mine Headframe](https://polyfork.dev/asset/mine-headframe-de1ad0) | `mine-headframe-de1ad0` | loot-lode-kit-63191e | 1800 | 2.82×6×3.03 | - | Dominion building: mining_camp (Imperial+) |
| [Mine Shack](https://polyfork.dev/asset/mine-shack-fce075) | `mine-shack-fce075` | loot-lode-kit-63191e | 1734 | 3.4×3.16×3.52 | - | Dominion building: mining_camp (Tribal+) |
| [Mole Lighthouse](https://polyfork.dev/asset/mole-lighthouse-c690b4) | `mole-lighthouse-c690b4` | mediterranean-island-village-4ac936 | 1742 | 4×5×4 | tick | Dominion building: dock (Imperial+) |
| [Open Stable](https://polyfork.dev/asset/open-stable-dbf2d5) | `open-stable-dbf2d5` | cozy-farm-cc979f | 1112 | 4×2.5×3 | - | Dominion building: stable (Tribal+) |
| [Open Woodshed](https://polyfork.dev/asset/open-woodshed-050a0a) | `open-woodshed-050a0a` | nature-forest-kit-f29d6a | 1250 | 4×2.74×2 | - | Dominion building: lumber_camp (Kingdom+)<br>Dominion building: siege_workshop |
| [Parish Church](https://polyfork.dev/asset/parish-church-543cf8) | `parish-church-543cf8` | dia-de-muertos-f2f8f8 | 1973 | 10×16×18 | tick | Dominion building: cathedral |
| [Peripteral Temple](https://polyfork.dev/asset/peripteral-temple-5f6c81) | `peripteral-temple-5f6c81` | myths-of-olympus-d03622 | 3022 | 12×12.84×24 | - | Dominion building: wonder |
| [Pier Deck Section](https://polyfork.dev/asset/pier-deck-section-7047d7) | `pier-deck-section-7047d7` | pirate-cove-2ebea4 | 836 | 4×1.56×3 | - | Dominion building: dock (Imperial+)<br>Dominion building: dock (Tribal+) |
| [Red Barn](https://polyfork.dev/asset/red-barn-d41683) | `red-barn-d41683` | cozy-farm-cc979f | 652 | 6×7.26×7 | - | Dominion building: stable (Renaissance+) |
| [Round Tholos](https://polyfork.dev/asset/round-tholos-c5c20e) | `round-tholos-c5c20e` | myths-of-olympus-d03622 | 3374 | 8×8.1×8 | - | Dominion building: university (Renaissance+)<br>Dominion building: university (Tribal+) |
| [Ruined Nave Wall](https://polyfork.dev/asset/ruined-nave-wall-43d9a0) | `ruined-nave-wall-43d9a0` | the-ultimate-rpg-character-a066e1 | 1566 | 3.1×4.8×2.16 | - | Dominion ruins and rubble |
| [Signal Beacon Tower](https://polyfork.dev/asset/signal-beacon-tower-9c0d1a) | `signal-beacon-tower-9c0d1a` | three-kingdoms-settlements-a-1e817b | 2584 | 4×9.25×4 | tick | Dominion building: watch_tower (Imperial+) |
| [Smelting Furnace](https://polyfork.dev/asset/smelting-furnace-3209f1) | `smelting-furnace-3209f1` | loot-lode-kit-63191e | 1870 | 1.8×2.6×1.8 | tick | Dominion building: blacksmith (Kingdom+)<br>Dominion building: blacksmith (Renaissance+)<br>Dominion building: foundry |
| [Soldiers' Tent](https://polyfork.dev/asset/soldiers-tent-4bd5b9) | `soldiers-tent-4bd5b9` | three-kingdoms-settlements-a-1e817b | 2400 | 4×2.41×4 | tick | Dominion building: barracks (Kingdom+) |
| [Stilted Granary](https://polyfork.dev/asset/stilted-granary-3e7d7d) | `stilted-granary-3e7d7d` | medieval-village-kit-ca0b43 | 1424 | 2×2.71×1.99 | - | Dominion building: mill (Tribal+) |
| [Stone Chapel](https://polyfork.dev/asset/stone-chapel-03e774) | `stone-chapel-03e774` | medieval-village-kit-ca0b43 | 1949 | 4.47×8.15×6.41 | - | Dominion building: temple (Tribal+) |
| [Stone Farmhouse Billet](https://polyfork.dev/asset/stone-farmhouse-billet-2dbbf2) | `stone-farmhouse-billet-2dbbf2` | world-war-ii-ba2289 | 1844 | 8×11.69×8 | - | Dominion building: barracks (Renaissance+)<br>Dominion building: hospital |
| [Temple Bell Tower](https://polyfork.dev/asset/temple-bell-tower-745387) | `temple-bell-tower-745387` | medieval-japan-cb01ad | 1782 | 4×6.8×4 | tick | Dominion building: shrine (Imperial+) |
| [Thatched Cottage](https://polyfork.dev/asset/thatched-cottage-0e63f5) | `thatched-cottage-0e63f5` | medieval-village-kit-ca0b43 | 1764 | 6×5.06×3.97 | - | Dominion building: default<br>Dominion building: house (Tribal+) |
| [Timber Barn](https://polyfork.dev/asset/timber-barn-90b3ce) | `timber-barn-90b3ce` | medieval-village-kit-ca0b43 | 1382 | 4×5.35×6.91 | - | Dominion building: barracks (Kingdom+) |
| [Two-Story House](https://polyfork.dev/asset/two-story-house-40f6dc) | `two-story-house-40f6dc` | medieval-village-kit-ca0b43 | 1554 | 5.7×8.37×7.66 | - | Dominion building: house (Kingdom+) |
| [Village Gatehouse](https://polyfork.dev/asset/village-gatehouse-181a9e) | `village-gatehouse-181a9e` | medieval-village-kit-ca0b43 | 1628 | 6×6.8×1.99 | - | Dominion building: castle<br>Dominion upgrade dressing (tier 4) |
| [Village Tavern](https://polyfork.dev/asset/village-tavern-4e94e3) | `village-tavern-4e94e3` | medieval-village-kit-ca0b43 | 1996 | 12.91×11×8.41 | - | Dominion building: town_center (Feudal+)<br>Dominion building: town_center (Tribal+) |
| [Wall Corner Tower](https://polyfork.dev/asset/wall-corner-tower-524c61) | `wall-corner-tower-524c61` | three-kingdoms-settlements-a-1e817b | 3428 | 8×12.44×8 | - | Dominion building: castle<br>Dominion building: star_fort<br>Dominion building: town_center (Renaissance+) |
| [Wall Module](https://polyfork.dev/asset/wall-module-b92556) | `wall-module-b92556` | medieval-village-kit-ca0b43 | 788 | 2×3×0.32 | - | Dominion building: stone_wall (Tribal+)<br>Dominion upgrade dressing (tier 4) |
| [Wall Watchtower](https://polyfork.dev/asset/wall-watchtower-721547) | `wall-watchtower-721547` | three-kingdoms-settlements-a-1e817b | 2630 | 4×4.8×4 | - | Dominion building: archery_range (Imperial+)<br>Dominion building: castle<br>Dominion building: town_center (Imperial+)<br>Dominion building: town_center (Kingdom+)<br>Dominion building: wall_tower<br>Dominion upgrade dressing (tier 4) |
| [Wall with Door](https://polyfork.dev/asset/wall-with-door-f936e9) | `wall-with-door-f936e9` | medieval-village-kit-ca0b43 | 972 | 2×3×0.38 | - | Dominion building: stone_gate (Tribal+) |
| [Watchtower](https://polyfork.dev/asset/watchtower-140f78) | `watchtower-140f78` | medieval-village-kit-ca0b43 | 1736 | 3.61×9.45×4.56 | - | Dominion building: town_center (Feudal+)<br>Dominion building: watch_tower (Tribal+)<br>Dominion upgrade dressing (tier 3) |
| [Water Mill](https://polyfork.dev/asset/water-mill-b31972) | `water-mill-b31972` | medieval-village-kit-ca0b43 | 1758 | 4×7.89×3.98 | tick | Dominion building: lumber_camp (Renaissance+) |
| [Windmill](https://polyfork.dev/asset/windmill-3aad49) | `windmill-3aad49` | medieval-village-kit-ca0b43 | 1842 | 5.65×9.6×4.18 | - | Dominion building: mill (Imperial+)<br>Dominion building: mill (Tribal+) |
| [Wine Inn](https://polyfork.dev/asset/wine-inn-a41b12) | `wine-inn-a41b12` | three-kingdoms-settlements-a-1e817b | 3161 | 8×8.88×8 | tick | Dominion building: bazaar<br>Dominion building: market (Renaissance+) |

### People (8)

| Model | Id | Kit | Tris | Size (m) | Clips | Used for |
| --- | --- | --- | --- | --- | --- | --- |
| [Armoured Knight Hero](https://polyfork.dev/asset/armoured-knight-hero-07121f) | `armoured-knight-hero-07121f` | dungeon-crypt-c27d93 | 4237 | 1.84×1.86×0.45 | Idle, Walk, Run | Dominion unit: champion |
| [Ashigaru Foot Soldier](https://polyfork.dev/asset/ashigaru-foot-soldier-806707) | `ashigaru-foot-soldier-806707` | medieval-japan-cb01ad | 4323 | 1.69×1.81×0.55 | Idle, Walk, Run | Dominion unit: spearman |
| [Farmer](https://polyfork.dev/asset/farmer-304a43) | `farmer-304a43` | cozy-farm-cc979f | 4875 | 1.69×1.74×0.48 | Idle, Walk, Run | Dominion unit: villager (job variant) |
| [Forest Ranger](https://polyfork.dev/asset/forest-ranger-6906b0) | `forest-ranger-6906b0` | nature-forest-kit-f29d6a | 3829 | 1.67×1.78×0.56 | Idle, Walk, Run | Dominion unit: scout |
| [Pirate Captain](https://polyfork.dev/asset/pirate-captain-91f545) | `pirate-captain-91f545` | pirate-cove-2ebea4 | 4205 | 1.67×2.05×0.45 | Idle, Walk, Run | Dominion unit: musketeer |
| [Tradesman](https://polyfork.dev/asset/tradesman-1707b9) | `tradesman-1707b9` | medieval-village-kit-ca0b43 | 3919 | 1.67×1.75×0.5 | Idle, Walk, Run | Dominion unit: villager (job variant) |
| [Village Guard](https://polyfork.dev/asset/village-guard-5f0f6f) | `village-guard-5f0f6f` | medieval-village-kit-ca0b43 | 4355 | 1.66×1.79×0.53 | Idle, Walk, Run | Dominion unit: horseman<br>Dominion unit: militia |
| [Male Villager](https://polyfork.dev/asset/villager-40255c) | `villager-40255c` | medieval-village-kit-ca0b43 | 3735 | 1.67×1.73×0.38 | Idle, Walk, Run | Dominion unit: villager |

### Characters, soldiers and animals (rigged) (21)

| Model | Id | Kit | Tris | Size (m) | Clips | Used for |
| --- | --- | --- | --- | --- | --- | --- |
| [Barded War Horse](https://polyfork.dev/asset/barded-war-horse-6e921e) | `barded-war-horse-6e921e` | three-kingdoms-settlements-a-1e817b | 3990 | 0.63×1.94×2.21 | Walk, Idle, Run | Dominion building: stable (Kingdom+)<br>Dominion building: stable (Renaissance+)<br>Dominion unit: general (mount)<br>Dominion unit: knight (mount)<br>Dominion unit: paladin (mount) |
| [Bucket-Helmed Broad Knight](https://polyfork.dev/asset/broad-knight-base) | `broad-knight-base` | - | 4810 | 2.19×1.98×0.51 | Idle, Walk, Run | Dominion unit: arbalest |
| [Camel](https://polyfork.dev/asset/camel-base) | `camel-base` | - | 3364 | 0.82×2.33×3.08 | Walk, Idle, Run | Dominion building: bazaar |
| [Crossbowman](https://polyfork.dev/asset/crossbowman-base) | `crossbowman-base` | - | 4992 | 2.14×1.7×0.39 | Idle, Walk, Run | Dominion unit: crossbowman |
| [Draft Horse](https://polyfork.dev/asset/draft-horse-519160) | `draft-horse-519160` | medieval-village-kit-ca0b43 | 3939 | 0.93×2.57×2.8 | Walk, Idle, Run | Dominion unit: trade_cart |
| [Elf Hunter](https://polyfork.dev/asset/elf-hunter-511e25) | `elf-hunter-511e25` | the-ultimate-rpg-character-a066e1 | 5544 | 1.91×1.77×1.46 | Idle, Walk, Run | Dominion unit: archer<br>Dominion unit: horse_archer |
| [Forest Deer](https://polyfork.dev/asset/forest-deer-fe648d) | `forest-deer-fe648d` | nature-forest-kit-f29d6a | 2230 | 0.84×2.12×1.44 | Walk, Idle, Run | Dominion resource: food<br>Dominion scenery: wildlife |
| [Forest Rabbit](https://polyfork.dev/asset/forest-rabbit-ea2da0) | `forest-rabbit-ea2da0` | nature-forest-kit-f29d6a | 2074 | 0.2×0.37×0.4 | Walk, Idle, Run | Dominion scenery: wildlife |
| [General](https://polyfork.dev/asset/general-base) | `general-base` | - | 5000 | 2.01×2.22×0.96 | Idle, Walk, Run | Dominion unit: general |
| [Horse](https://polyfork.dev/asset/horse-base) | `horse-base` | - | 2096 | 0.62×1.87×2.12 | Walk, Idle, Run | Dominion unit: horseman (mount) |
| [Masked Plague Nurse](https://polyfork.dev/asset/hospital-nurse-base) | `hospital-nurse-base` | - | 4956 | 1.58×1.7×0.48 | Idle, Walk, Run | Dominion unit: medic |
| [Human Knight](https://polyfork.dev/asset/human-knight-f544dd) | `human-knight-f544dd` | the-ultimate-rpg-character-a066e1 | 6374 | 1.99×1.8×1.36 | Idle, Walk, Run | Dominion unit: knight |
| [Human priest](https://polyfork.dev/asset/human-priest-base) | `human-priest-base` | - | 6455 | 1.94×1.8×0.44 | Idle, Walk, Run | Dominion unit: priest |
| [Human Warrior](https://polyfork.dev/asset/human-warrior-62c9a5) | `human-warrior-62c9a5` | the-ultimate-rpg-character-a066e1 | 6331 | 2.31×1.81×1.29 | Idle, Walk, Run | Dominion unit: swordsman |
| [Mountain hare](https://polyfork.dev/asset/mountain-hare-base) | `mountain-hare-base` | - | 2975 | 0.21×0.53×0.42 | Walk, Idle, Run | Dominion scenery: wildlife |
| [Red Fox](https://polyfork.dev/asset/red-fox-5c3bc0) | `red-fox-5c3bc0` | nature-forest-kit-f29d6a | 2280 | 0.38×0.95×1.47 | Walk, Idle, Run | Dominion scenery: wildlife |
| [Reef fish](https://polyfork.dev/asset/reef-fish-base) | `reef-fish-base` | - | 2996 | 0.3×0.67×0.79 | Idle, Swim, Swim fast | Dominion resource: fish |
| [Saddled Horse](https://polyfork.dev/asset/saddled-horse-da86d3) | `saddled-horse-da86d3` | frontier-town-a0085b | 2998 | 0.64×1.95×2.59 | Walk, Idle, Run | Dominion building: stable (Renaissance+)<br>Dominion building: stable (Tribal+)<br>Dominion unit: horse_archer (mount)<br>Dominion unit: scout (mount) |
| [Sheep](https://polyfork.dev/asset/sheep-7b0187) | `sheep-7b0187` | cozy-farm-cc979f | 2460 | 0.64×1×1.49 | Walk, Idle, Run | Dominion resource: food |
| [Silver-Crested Order Knight](https://polyfork.dev/asset/slim-knight-base) | `slim-knight-base` | - | 4944 | 1.94×2.09×0.41 | Idle, Walk, Run | Dominion unit: halberdier<br>Dominion unit: paladin |
| [Spear soldier](https://polyfork.dev/asset/spear-soldier-base) | `spear-soldier-base` | - | 4962 | 1.91×1.71×1.75 | Idle, Walk, Run | Dominion unit: pikeman |

### Vehicles and carts (9)

| Model | Id | Kit | Tris | Size (m) | Clips | Used for |
| --- | --- | --- | --- | --- | --- | --- |
| [Caique Fishing Boat](https://polyfork.dev/asset/caique-fishing-boat-262c24) | `caique-fishing-boat-262c24` | mediterranean-island-village-4ac936 | 2636 | 2.69×4.91×7.32 | tick | Dominion unit: fishing_boat |
| [Dragon Boat](https://polyfork.dev/asset/dragon-boat-1c79b1) | `dragon-boat-1c79b1` | this-is-a-whimsical-dd1bde | 3770 | 2.04×2.71×10.8 | - | Dominion unit: galley |
| [Four-Wheel Wagon](https://polyfork.dev/asset/four-wheel-wagon-adb946) | `four-wheel-wagon-adb946` | medieval-village-kit-ca0b43 | 2070 | 2.01×1.83×5.88 | - | Dominion unit: trade_cart |
| [Mounted Bed Crossbow](https://polyfork.dev/asset/mounted-bed-crossbow-edb36f) | `mounted-bed-crossbow-edb36f` | three-kingdoms-settlements-a-1e817b | 3350 | 3.56×2.05×5.3 | - | Dominion unit: mangonel |
| [Pirate Galleon](https://polyfork.dev/asset/pirate-galleon-2e9aea) | `pirate-galleon-2e9aea` | pirate-cove-2ebea4 | 4461 | 7×15.8×26.48 | - | Dominion unit: dromon |
| [Pirate Sloop](https://polyfork.dev/asset/pirate-sloop-d8ead0) | `pirate-sloop-d8ead0` | pirate-cove-2ebea4 | 4773 | 3.21×7.77×9.72 | - | Dominion unit: trade_cog |
| [Pirate Sloop Hull](https://polyfork.dev/asset/pirate-sloop-hull-89cd04) | `pirate-sloop-hull-89cd04` | pirate-cove-2ebea4 | 4347 | 3.71×4.92×9.37 | - | Dominion unit: fire_ship |
| [Traction Trebuchet](https://polyfork.dev/asset/traction-trebuchet-1e5d18) | `traction-trebuchet-1e5d18` | three-kingdoms-settlements-a-1e817b | 2412 | 3.72×7.27×7.35 | tick | Dominion building: siege_workshop<br>Dominion unit: trebuchet |
| [Wooden Hand Cart](https://polyfork.dev/asset/wooden-hand-cart-3ae5b5) | `wooden-hand-cart-3ae5b5` | nature-forest-kit-f29d6a | 1416 | 1.46×0.96×2.41 | - | Dominion unit: ram<br>Dominion unit: siege_tower |

### Props, nature, resources and gear (126)

| Model | Id | Kit | Tris | Size (m) | Clips | Used for |
| --- | --- | --- | --- | --- | --- | --- |
| [Anvil](https://polyfork.dev/asset/anvil-1286cb) | `anvil-1286cb` | medieval-village-kit-ca0b43 | 686 | 0.81×0.82×0.76 | - | Dominion building: blacksmith (Kingdom+)<br>Dominion building: blacksmith (Tribal+) |
| [Archery Target](https://polyfork.dev/asset/archery-target-762034) | `archery-target-762034` | the-ultimate-rpg-character-a066e1 | 680 | 0.96×1.43×0.89 | - | Dominion building: archery_range (Imperial+)<br>Dominion building: archery_range (Tribal+) |
| [Arming Sword](https://polyfork.dev/asset/arming-sword-ab8738) | `arming-sword-ab8738` | the-ultimate-rpg-character-a066e1 | 662 | 0.22×1.01×0.05 | - | Dominion held gear: sword |
| [Armour Stand](https://polyfork.dev/asset/armour-stand-3d77c4) | `armour-stand-3d77c4` | dungeon-crypt-c27d93 | 938 | 1.5×1.87×1 | - | Dominion building: barracks (Renaissance+)<br>Dominion building: blacksmith (Renaissance+) |
| [Barrel](https://polyfork.dev/asset/barrel-aadc94) | `barrel-aadc94` | medieval-village-kit-ca0b43 | 564 | 0.89×0.92×0.89 | - | Dominion upgrade dressing (tier 1) |
| [Basalt Column Outcrop](https://polyfork.dev/asset/basalt-column-outcrop-f1339d) | `basalt-column-outcrop-f1339d` | prehistoric-valley-8638dc | 408 | 1.5×3.01×2 | - | Dominion scenery: mountain |
| [Basket of Produce](https://polyfork.dev/asset/basket-of-produce-7420cf) | `basket-of-produce-7420cf` | cozy-farm-cc979f | 766 | 0.5×0.53×0.5 | - | Dominion building: market (Tribal+)<br>Dominion carried load: berries<br>Dominion carried load: food |
| [Berry Bush](https://polyfork.dev/asset/berry-bush-ee4812) | `berry-bush-ee4812` | cozy-farm-cc979f | 720 | 0.73×0.97×0.65 | - | Dominion resource: food |
| [Birch Tree](https://polyfork.dev/asset/birch-tree-181b33) | `birch-tree-181b33` | nature-forest-kit-f29d6a | 619 | 3.01×6.49×2.1 | - | Dominion tree |
| [Book Trolley](https://polyfork.dev/asset/book-trolley-18b1e1) | `book-trolley-18b1e1` | university-959b66 | 678 | 1×1.08×0.5 | - | Dominion building: printing_press |
| [Boulder Field Cluster](https://polyfork.dev/asset/boulder-field-cluster-08e364) | `boulder-field-cluster-08e364` | alpine-and-snow-092f66 | 734 | 2.5×1.45×2 | tick | Dominion scenery: hill |
| [Broadleaf Oak](https://polyfork.dev/asset/broadleaf-oak-997c22) | `broadleaf-oak-997c22` | nature-forest-kit-f29d6a | 457 | 4.5×6.98×3.57 | - | Dominion tree |
| [Broken Stone Column](https://polyfork.dev/asset/broken-stone-column-c91287) | `broken-stone-column-c91287` | dragons-lair-dark-dragon-782570 | 700 | 2.17×2.51×1.65 | - | Dominion ruins and rubble |
| [Bronze Tripod Cauldron](https://polyfork.dev/asset/bronze-tripod-cauldron-7ee4ba) | `bronze-tripod-cauldron-7ee4ba` | myths-of-olympus-d03622 | 970 | 1.13×1.62×1 | tick | Dominion sacred site |
| [Bush](https://polyfork.dev/asset/bush-8bb596) | `bush-8bb596` | medieval-village-kit-ca0b43 | 260 | 0.95×0.62×0.82 | - | Dominion scenery: grass |
| [Campus Plaza Fountain](https://polyfork.dev/asset/campus-plaza-fountain-a0cab1) | `campus-plaza-fountain-a0cab1` | university-959b66 | 689 | 3×2.43×3 | tick | Dominion building: town_center (Kingdom+)<br>Dominion building: university (Renaissance+) |
| [Cannonball](https://polyfork.dev/asset/cannonball-f87cdc) | `cannonball-f87cdc` | pirate-cove-2ebea4 | 338 | 0.15×0.16×0.16 | - | Dominion building: foundry<br>Dominion unit: cannon |
| [Cattail Reed](https://polyfork.dev/asset/cattail-reed-6abbb3) | `cattail-reed-6abbb3` | nature-forest-kit-f29d6a | 388 | 0.39×1.2×0.29 | - | Dominion scenery: shore |
| [Chopping Block](https://polyfork.dev/asset/chopping-block-073b5e) | `chopping-block-073b5e` | nature-forest-kit-f29d6a | 484 | 0.6×0.85×0.52 | - | Dominion building: lumber_camp (Tribal+) |
| [Clay Wine Jar](https://polyfork.dev/asset/clay-wine-jar-8eea26) | `clay-wine-jar-8eea26` | three-kingdoms-settlements-a-1e817b | 774 | 0.54×0.7×0.58 | tick | Dominion building: bazaar<br>Dominion building: market (Kingdom+)<br>Dominion building: plantation<br>Dominion luxury good: wine<br>Dominion unit: trade_cart |
| [Coal Lump](https://polyfork.dev/asset/coal-lump-8a35e7) | `coal-lump-8a35e7` | loot-lode-kit-63191e | 300 | 0.18×0.15×0.11 | - | Dominion building: caltrops |
| [Coin Hoard Heap](https://polyfork.dev/asset/coin-hoard-heap-07b6e4) | `coin-hoard-heap-07b6e4` | loot-lode-kit-63191e | 970 | 0.54×0.22×0.53 | - | Dominion building: bank |
| [Copper Ore Deposit](https://polyfork.dev/asset/copper-ore-deposit-d5e58b) | `copper-ore-deposit-d5e58b` | loot-lode-kit-63191e | 685 | 1.65×0.9×0.97 | - | Dominion resource: iron |
| [Crossbow](https://polyfork.dev/asset/crossbow-59750a) | `crossbow-59750a` | primal-future-armory-kit-d7c368 | 958 | 0.76×0.29×0.92 | - | Dominion held gear: crossbow |
| [Dead Tree](https://polyfork.dev/asset/dead-tree-6795fa) | `dead-tree-6795fa` | nature-forest-kit-f29d6a | 536 | 3.19×5×1.87 | - | Dominion tree |
| [Deck Cannon](https://polyfork.dev/asset/deck-cannon-17849e) | `deck-cannon-17849e` | pirate-cove-2ebea4 | 692 | 0.85×0.66×1.8 | - | Dominion building: foundry<br>Dominion building: star_fort<br>Dominion unit: cannon |
| [Dirt Ground Tile](https://polyfork.dev/asset/dirt-ground-tile-da4a60) | `dirt-ground-tile-da4a60` | medieval-village-kit-ca0b43 | 414 | 2×0.22×2 | - | Dominion building: fire_trench |
| [Double-Bit Greataxe](https://polyfork.dev/asset/double-bit-greataxe-d4f81b) | `double-bit-greataxe-d4f81b` | the-ultimate-rpg-character-a066e1 | 666 | 0.48×1.25×0.08 | - | Dominion held gear: axe |
| [Dwarf Pine Mat](https://polyfork.dev/asset/dwarf-pine-mat-faee77) | `dwarf-pine-mat-faee77` | alpine-and-snow-092f66 | 798 | 2.5×1.29×2.5 | - | Dominion scenery: snow |
| [Faction Banner Pole](https://polyfork.dev/asset/faction-banner-pole-39835b) | `faction-banner-pole-39835b` | three-kingdoms-settlements-a-1e817b | 766 | 2.12×6.05×1.57 | tick | Dominion building: archery_range (Imperial+)<br>Dominion building: archery_range (Tribal+)<br>Dominion building: bank<br>Dominion building: barracks (Kingdom+)<br>Dominion building: barracks (Renaissance+)<br>Dominion building: barracks (Tribal+)<br>Dominion building: blacksmith (Kingdom+)<br>Dominion building: blacksmith (Renaissance+)<br>Dominion building: blacksmith (Tribal+)<br>Dominion building: castle<br>Dominion building: cathedral<br>Dominion building: council_hall (Imperial+)<br>Dominion building: council_hall (Tribal+)<br>Dominion building: courthouse<br>Dominion building: default<br>Dominion building: dock (Imperial+)<br>Dominion building: dock (Tribal+)<br>Dominion building: foundry<br>Dominion building: hospital<br>Dominion building: house (Tribal+)<br>Dominion building: infirmary (Imperial+)<br>Dominion building: infirmary (Tribal+)<br>Dominion building: lumber_camp (Kingdom+)<br>Dominion building: lumber_camp (Renaissance+)<br>Dominion building: lumber_camp (Tribal+)<br>Dominion building: market (Kingdom+)<br>Dominion building: market (Renaissance+)<br>Dominion building: market (Tribal+)<br>Dominion building: mill (Imperial+)<br>Dominion building: mill (Tribal+)<br>Dominion building: mining_camp (Imperial+)<br>Dominion building: mining_camp (Tribal+)<br>Dominion building: monument<br>Dominion building: plantation<br>Dominion building: printing_press<br>Dominion building: shrine (Imperial+)<br>Dominion building: shrine (Tribal+)<br>Dominion building: siege_workshop<br>Dominion building: stable (Kingdom+)<br>Dominion building: stable (Renaissance+)<br>Dominion building: stable (Tribal+)<br>Dominion building: star_fort<br>Dominion building: temple (Imperial+)<br>Dominion building: temple (Tribal+)<br>Dominion building: town_center (Feudal+)<br>Dominion building: town_center (Imperial+)<br>Dominion building: town_center (Kingdom+)<br>Dominion building: town_center (Renaissance+)<br>Dominion building: town_center (Tribal+)<br>Dominion building: university (Renaissance+)<br>Dominion building: university (Tribal+)<br>Dominion building: wall_tower<br>Dominion building: watch_tower (Imperial+)<br>Dominion building: watch_tower (Tribal+)<br>Dominion building: wonder<br>Dominion construction site<br>Dominion upgrade dressing (tier 4) |
| [Falchion](https://polyfork.dev/asset/falchion-cf01a7) | `falchion-cf01a7` | the-ultimate-rpg-character-a066e1 | 431 | 0.22×0.91×0.08 | - | Dominion held gear: falchion |
| [Fallen Log](https://polyfork.dev/asset/fallen-log-1685fb) | `fallen-log-1685fb` | nature-forest-kit-f29d6a | 484 | 3.09×0.9×0.7 | - | Dominion building: siege_workshop<br>Dominion unit: ram |
| [Feed Sack](https://polyfork.dev/asset/feed-sack-c84641) | `feed-sack-c84641` | cozy-farm-cc979f | 604 | 0.52×0.7×0.39 | - | Dominion luxury good: salt |
| [Fern Plant](https://polyfork.dev/asset/fern-plant-1559b8) | `fern-plant-1559b8` | nature-forest-kit-f29d6a | 802 | 1.02×0.72×0.97 | - | Dominion resource: food<br>Dominion scenery: grass |
| [Firewood Stack](https://polyfork.dev/asset/firewood-stack-810f49) | `firewood-stack-810f49` | cozy-farm-cc979f | 580 | 2×1.1×0.98 | - | Dominion building: lumber_camp (Renaissance+)<br>Dominion construction site |
| [Firewood Stack](https://polyfork.dev/asset/firewood-stack-8a2899) | `firewood-stack-8a2899` | nature-forest-kit-f29d6a | 752 | 1.18×0.76×0.66 | - | Dominion building: lumber_camp (Kingdom+)<br>Dominion building: lumber_camp (Tribal+)<br>Dominion carried load: wood |
| [Fish Crate](https://polyfork.dev/asset/fish-crate-3c3f7b) | `fish-crate-3c3f7b` | mediterranean-island-village-4ac936 | 717 | 0.4×0.26×0.64 | - | Dominion building: dock (Imperial+)<br>Dominion building: dock (Tribal+) |
| [Fishing Net Heap](https://polyfork.dev/asset/fishing-net-heap-d0ce10) | `fishing-net-heap-d0ce10` | mediterranean-island-village-4ac936 | 923 | 1.99×0.61×1.49 | - | Dominion building: dock (Imperial+)<br>Dominion building: dock (Tribal+) |
| [Flower Planter](https://polyfork.dev/asset/flower-planter-500ed2) | `flower-planter-500ed2` | medieval-village-kit-ca0b43 | 606 | 0.82×0.35×0.32 | - | Dominion building: house (Kingdom+) |
| [Founder's Statue](https://polyfork.dev/asset/founder-s-statue-71c269) | `founder-s-statue-71c269` | university-959b66 | 725 | 1.5×4.01×1.5 | - | Dominion building: monument<br>Dominion building: university (Tribal+) |
| [Garden Hoe](https://polyfork.dev/asset/garden-hoe-3974ad) | `garden-hoe-3974ad` | cozy-farm-cc979f | 358 | 0.4×1.5×0.26 | - | Dominion held gear: hoe |
| [Gem Chip Heap](https://polyfork.dev/asset/gem-chip-heap-573355) | `gem-chip-heap-573355` | loot-lode-kit-63191e | 662 | 0.39×0.13×0.4 | - | Dominion building: caltrops |
| [Gold Balance Scale](https://polyfork.dev/asset/gold-balance-scale-66497b) | `gold-balance-scale-66497b` | loot-lode-kit-63191e | 932 | 0.5×0.5×0.22 | - | Dominion building: courthouse<br>Dominion building: market (Kingdom+)<br>Dominion building: market (Renaissance+) |
| [Gold Nugget](https://polyfork.dev/asset/gold-nugget-ccd143) | `gold-nugget-ccd143` | loot-lode-kit-63191e | 587 | 0.1×0.08×0.07 | - | Dominion resource: gold |
| [Gold Ore Chunk](https://polyfork.dev/asset/gold-ore-chunk-6f1d9e) | `gold-ore-chunk-6f1d9e` | loot-lode-kit-63191e | 337 | 0.21×0.15×0.17 | - | Dominion carried load: gold |
| [Gold Ore Deposit](https://polyfork.dev/asset/gold-ore-deposit-9965a4) | `gold-ore-deposit-9965a4` | loot-lode-kit-63191e | 775 | 1.63×0.98×1.15 | - | Dominion resource: gold |
| [Grain Sack](https://polyfork.dev/asset/grain-sack-401d96) | `grain-sack-401d96` | medieval-village-kit-ca0b43 | 448 | 0.58×0.73×0.55 | - | Dominion building: mill (Tribal+) |
| [Grass Tuft](https://polyfork.dev/asset/grass-tuft-5ccff0) | `grass-tuft-5ccff0` | medieval-village-kit-ca0b43 | 544 | 0.67×0.45×0.57 | - | Dominion scenery: grass |
| [Grass Tuft](https://polyfork.dev/asset/grass-tuft-a40a08) | `grass-tuft-a40a08` | nature-forest-kit-f29d6a | 368 | 0.34×0.35×0.31 | - | Dominion resource: food<br>Dominion scenery: grass<br>Dominion scenery: hill |
| [Greatsword](https://polyfork.dev/asset/greatsword-a956f3) | `greatsword-a956f3` | primal-future-armory-kit-d7c368 | 480 | 0.4×1.5×0.09 | - | Dominion held gear: greatsword |
| [Han Weapon Rack](https://polyfork.dev/asset/han-weapon-rack-b51a33) | `han-weapon-rack-b51a33` | three-kingdoms-settlements-a-1e817b | 720 | 2.45×2.02×0.62 | - | Dominion building: barracks (Tribal+) |
| [Hand Axe](https://polyfork.dev/asset/hand-axe-cee9e7) | `hand-axe-cee9e7` | dungeon-crypt-c27d93 | 532 | 0.3×0.6×0.08 | - | Dominion held gear: handAxe |
| [Hay Bale](https://polyfork.dev/asset/hay-bale-079e8c) | `hay-bale-079e8c` | cozy-farm-cc979f | 582 | 0.94×0.52×0.46 | - | Dominion building: farm |
| [Haystack](https://polyfork.dev/asset/haystack-77b0dd) | `haystack-77b0dd` | medieval-village-kit-ca0b43 | 711 | 2.02×1.85×2.04 | - | Dominion building: stable (Tribal+) |
| [Healing Herb Bundle](https://polyfork.dev/asset/healing-herb-bundle-4d9724) | `healing-herb-bundle-4d9724` | the-ultimate-rpg-character-a066e1 | 770 | 0.18×0.31×0.15 | - | Dominion building: infirmary (Tribal+)<br>Dominion held gear: herbs |
| [Hemp Grain Sack](https://polyfork.dev/asset/hemp-grain-sack-f91edc) | `hemp-grain-sack-f91edc` | three-kingdoms-settlements-a-1e817b | 687 | 0.7×0.91×0.52 | tick | Dominion luxury good: spice |
| [Ingot Stack](https://polyfork.dev/asset/ingot-stack-73e1e8) | `ingot-stack-73e1e8` | loot-lode-kit-63191e | 376 | 0.49×0.28×0.59 | - | Dominion building: foundry |
| [Iron Ore Chunk](https://polyfork.dev/asset/iron-ore-chunk-1df386) | `iron-ore-chunk-1df386` | loot-lode-kit-63191e | 666 | 0.21×0.15×0.18 | - | Dominion carried load: iron |
| [Iron Ore Deposit](https://polyfork.dev/asset/iron-ore-deposit-577b67) | `iron-ore-deposit-577b67` | loot-lode-kit-63191e | 802 | 1.64×0.99×1.14 | - | Dominion resource: iron |
| [Iron Standing Brazier](https://polyfork.dev/asset/iron-standing-brazier-89d117) | `iron-standing-brazier-89d117` | the-ultimate-rpg-character-a066e1 | 802 | 0.67×1.59×0.67 | tick | Dominion building: temple (Tribal+)<br>Dominion upgrade dressing (tier 3) |
| [Ji Halberd](https://polyfork.dev/asset/ji-halberd-1257ef) | `ji-halberd-1257ef` | three-kingdoms-settlements-a-1e817b | 710 | 0.49×2.8×0.22 | tick | Dominion held gear: halberd |
| [Kagaribi Fire Basket](https://polyfork.dev/asset/kagaribi-fire-basket-d28c11) | `kagaribi-fire-basket-d28c11` | medieval-japan-cb01ad | 604 | 0.62×1.24×0.62 | - | Dominion building: shrine (Imperial+)<br>Dominion building: shrine (Tribal+) |
| [Kite Shield](https://polyfork.dev/asset/kite-shield-343e62) | `kite-shield-343e62` | the-ultimate-rpg-character-a066e1 | 764 | 0.56×0.92×0.17 | - | Dominion held gear: kiteShield |
| [Kyudo Longbow](https://polyfork.dev/asset/kyudo-longbow-a7f88f) | `kyudo-longbow-a7f88f` | - | 704 | 0.26×2.26×0.05 | - | Dominion held gear: longbow |
| [Lamp Post](https://polyfork.dev/asset/lamp-post-c9e409) | `lamp-post-c9e409` | medieval-village-kit-ca0b43 | 478 | 0.26×2.2×0.58 | - | Dominion building: house (Renaissance+)<br>Dominion upgrade dressing (tier 2) |
| [Large Boulder](https://polyfork.dev/asset/large-boulder-a29b99) | `large-boulder-a29b99` | nature-forest-kit-f29d6a | 566 | 2.2×0.66×1.39 | - | Dominion resource: stone |
| [Library Book Stack (Double-Sided)](https://polyfork.dev/asset/library-book-stack-double-ce8d7f) | `library-book-stack-double-ce8d7f` | university-959b66 | 1274 | 2×1.85×1 | - | Dominion building: university (Renaissance+)<br>Dominion building: university (Tribal+) |
| [Lily Pad](https://polyfork.dev/asset/lily-pad-86edbb) | `lily-pad-86edbb` | nature-forest-kit-f29d6a | 398 | 0.6×0.04×0.59 | - | Dominion resource: fish |
| [Low Stone Wall](https://polyfork.dev/asset/low-stone-wall-8a8ea3) | `low-stone-wall-8a8ea3` | medieval-village-kit-ca0b43 | 801 | 2×0.68×0.38 | - | Dominion upgrade dressing (tier 3) |
| [Marble Statue on a Plinth](https://polyfork.dev/asset/marble-statue-on-a-a2c1e7) | `marble-statue-on-a-a2c1e7` | myths-of-olympus-d03622 | 1787 | 1×3.08×1 | - | Dominion building: town_center (Renaissance+)<br>Dominion building: wonder |
| [Medium Rock](https://polyfork.dev/asset/medium-rock-e08405) | `medium-rock-e08405` | nature-forest-kit-f29d6a | 374 | 1×0.5×0.95 | - | Dominion resource: stone<br>Dominion ruins and rubble<br>Dominion scenery: dry |
| [Mine Cart](https://polyfork.dev/asset/mine-cart-94bd76) | `mine-cart-94bd76` | loot-lode-kit-63191e | 816 | 0.8×0.9×1.23 | - | Dominion building: mining_camp (Imperial+)<br>Dominion building: mining_camp (Tribal+) |
| [Mine Floor Tile](https://polyfork.dev/asset/mine-floor-tile-4caf1f) | `mine-floor-tile-4caf1f` | loot-lode-kit-63191e | 190 | 2×0.06×2 | - | Dominion building: spike_pit |
| [Miner Lantern](https://polyfork.dev/asset/miner-lantern-c13511) | `miner-lantern-c13511` | loot-lode-kit-63191e | 780 | 0.18×0.35×0.15 | - | Dominion building: mining_camp (Tribal+) |
| [Mining Pickaxe](https://polyfork.dev/asset/mining-pickaxe-90bdf6) | `mining-pickaxe-90bdf6` | loot-lode-kit-63191e | 710 | 0.68×0.14×0.9 | - | Dominion held gear: pickaxe |
| [Monk's Quarterstaff](https://polyfork.dev/asset/monk-s-quarterstaff-cbdadd) | `monk-s-quarterstaff-cbdadd` | the-ultimate-rpg-character-a066e1 | 496 | 0.08×1.8×0.08 | - | Dominion held gear: pike<br>Dominion held gear: staff |
| [Mulberry Tree](https://polyfork.dev/asset/mulberry-tree-032f4e) | `mulberry-tree-032f4e` | three-kingdoms-settlements-a-1e817b | 1219 | 3.89×5.09×3.57 | tick | Dominion building: plantation<br>Dominion luxury good: silk<br>Dominion tree |
| [Mushroom Cluster](https://polyfork.dev/asset/mushroom-cluster-f2e3ba) | `mushroom-cluster-f2e3ba` | cozy-farm-cc979f | 531 | 0.27×0.23×0.26 | - | Dominion scenery: grass |
| [Oak Tree](https://polyfork.dev/asset/oak-tree-50ee7c) | `oak-tree-50ee7c` | medieval-village-kit-ca0b43 | 686 | 5.14×6.17×4.22 | - | Dominion tree |
| [Olive Tree](https://polyfork.dev/asset/olive-tree-3cb4a4) | `olive-tree-3cb4a4` | mediterranean-island-village-4ac936 | 884 | 5.49×3.93×3.43 | tick | Dominion building: plantation<br>Dominion luxury good: wine |
| [Ore Sack](https://polyfork.dev/asset/ore-sack-996ddf) | `ore-sack-996ddf` | loot-lode-kit-63191e | 725 | 0.65×0.81×0.74 | - | Dominion building: mining_camp (Imperial+)<br>Dominion building: mining_camp (Tribal+) |
| [Palm Sapling](https://polyfork.dev/asset/palm-sapling-ef7ae4) | `palm-sapling-ef7ae4` | pirate-cove-2ebea4 | 599 | 1.57×1.78×1.62 | - | Dominion tree |
| [Palm Tree](https://polyfork.dev/asset/palm-tree-a307da) | `palm-tree-a307da` | pirate-cove-2ebea4 | 645 | 4.29×5.97×4.07 | - | Dominion tree |
| [Pitch Torch](https://polyfork.dev/asset/pitch-torch-79d752) | `pitch-torch-79d752` | the-ultimate-rpg-character-a066e1 | 679 | 0.15×0.68×0.18 | tick | Dominion held gear: torch |
| [Polearm](https://polyfork.dev/asset/polearm-d46232) | `polearm-d46232` | primal-future-armory-kit-d7c368 | 582 | 0.52×2×0.11 | - | Dominion held gear: polearm |
| [Prickly Pear Cactus](https://polyfork.dev/asset/prickly-pear-cactus-57e065) | `prickly-pear-cactus-57e065` | mediterranean-island-village-4ac936 | 920 | 2.37×2.02×0.57 | - | Dominion luxury good: spice |
| [Quench Barrel](https://polyfork.dev/asset/quench-barrel-0c78fd) | `quench-barrel-0c78fd` | medieval-village-kit-ca0b43 | 576 | 1.08×0.7×1.08 | - | Dominion building: blacksmith (Tribal+) |
| [Recurve Hunting Bow](https://polyfork.dev/asset/recurve-hunting-bow-2903c8) | `recurve-hunting-bow-2903c8` | the-ultimate-rpg-character-a066e1 | 562 | 0.25×1.45×0.07 | - | Dominion held gear: bow |
| [River Reed Cluster](https://polyfork.dev/asset/river-reed-cluster-cba87e) | `river-reed-cluster-cba87e` | prehistoric-valley-8638dc | 900 | 1.5×1.93×1 | tick | Dominion scenery: shore |
| [Rock Outcrop](https://polyfork.dev/asset/rock-outcrop-158ac3) | `rock-outcrop-158ac3` | alpine-and-snow-092f66 | 756 | 2.5×2.05×2.5 | tick | Dominion luxury good: salt<br>Dominion resource: stone<br>Dominion scenery: mountain<br>Dominion scenery: snow |
| [Rock Spire](https://polyfork.dev/asset/rock-spire-13819c) | `rock-spire-13819c` | nature-forest-kit-f29d6a | 378 | 1.29×3.5×1.46 | - | Dominion scenery: mountain |
| [Round Wooden Shield](https://polyfork.dev/asset/round-wooden-shield-b81fe3) | `round-wooden-shield-b81fe3` | the-ultimate-rpg-character-a066e1 | 826 | 0.79×0.79×0.18 | - | Dominion held gear: roundShield |
| [Saguaro Cactus](https://polyfork.dev/asset/saguaro-cactus-6b27eb) | `saguaro-cactus-6b27eb` | frontier-town-a0085b | 525 | 1.15×4×1.09 | - | Dominion scenery: dry |
| [Scaffold Material Stack](https://polyfork.dev/asset/scaffold-material-stack-836dd2) | `scaffold-material-stack-836dd2` | construction-site-9e40b0 | 782 | 4×0.59×1.5 | tick | Dominion construction site |
| [Scarecrow](https://polyfork.dev/asset/scarecrow-334079) | `scarecrow-334079` | cozy-farm-cc979f | 697 | 1.36×1.9×0.58 | - | Dominion building: farm |
| [Scroll Rack](https://polyfork.dev/asset/scroll-rack-f465dd) | `scroll-rack-f465dd` | dungeon-crypt-c27d93 | 774 | 1.5×1.8×0.5 | - | Dominion building: printing_press |
| [Silkworm Tray Rack](https://polyfork.dev/asset/silkworm-tray-rack-bf6067) | `silkworm-tray-rack-bf6067` | three-kingdoms-settlements-a-1e817b | 1690 | 1.3×2.11×0.86 | - | Dominion building: plantation<br>Dominion luxury good: silk |
| [Small Rock](https://polyfork.dev/asset/small-rock-d43710) | `small-rock-d43710` | medieval-village-kit-ca0b43 | 80 | 0.52×0.36×0.46 | - | Dominion scenery: hill |
| [Small Rock](https://polyfork.dev/asset/small-rock-db33a7) | `small-rock-db33a7` | nature-forest-kit-f29d6a | 202 | 0.35×0.22×0.26 | - | Dominion carried load: stone<br>Dominion scenery: dry |
| [Spear](https://polyfork.dev/asset/spear-e9824e) | `spear-e9824e` | dungeon-crypt-c27d93 | 436 | 0.4×2.1×0.15 | - | Dominion held gear: spear |
| [Stake Palisade Run](https://polyfork.dev/asset/stake-palisade-run-548617) | `stake-palisade-run-548617` | three-kingdoms-settlements-a-1e817b | 794 | 4×2.54×2.95 | - | Dominion building: spike_pit<br>Dominion building: stakes |
| [Stone Fire Pit](https://polyfork.dev/asset/stone-fire-pit-4136b0) | `stone-fire-pit-4136b0` | nature-forest-kit-f29d6a | 584 | 1.21×0.42×1.16 | - | Dominion building: fire_trench<br>Dominion unit: fire_ship |
| [Stone-Headed Maul](https://polyfork.dev/asset/stone-headed-maul-27e8cf) | `stone-headed-maul-27e8cf` | the-ultimate-rpg-character-a066e1 | 755 | 0.42×1×0.24 | - | Dominion held gear: hammer |
| [Strategy Table](https://polyfork.dev/asset/strategy-table-882a29) | `strategy-table-882a29` | three-kingdoms-settlements-a-1e817b | 848 | 2×0.76×1 | tick | Dominion building: council_hall (Tribal+) |
| [Straw Training Dummy](https://polyfork.dev/asset/straw-training-dummy-64eeb4) | `straw-training-dummy-64eeb4` | the-ultimate-rpg-character-a066e1 | 701 | 0.86×1.78×0.44 | - | Dominion building: barracks (Tribal+) |
| [Swinging Censer](https://polyfork.dev/asset/swinging-censer-bfd4ad) | `swinging-censer-bfd4ad` | the-ultimate-rpg-character-a066e1 | 811 | 0.23×0.75×0.23 | tick | Dominion held gear: censer |
| [Tall Bronze Brazier](https://polyfork.dev/asset/tall-bronze-brazier-3eaba8) | `tall-bronze-brazier-3eaba8` | myths-of-olympus-d03622 | 903 | 0.5×1.8×0.5 | tick | Dominion building: cathedral<br>Dominion building: monument<br>Dominion building: temple (Imperial+)<br>Dominion sacred site |
| [Tall Pine Tree](https://polyfork.dev/asset/tall-pine-tree-ab4108) | `tall-pine-tree-ab4108` | nature-forest-kit-f29d6a | 350 | 3.67×9×3.56 | - | Dominion tree |
| [Tilled Soil Tile](https://polyfork.dev/asset/tilled-soil-tile-d9152e) | `tilled-soil-tile-d9152e` | cozy-farm-cc979f | 426 | 1×0.05×1 | - | Dominion building: farm |
| [Timber Shaft Frame](https://polyfork.dev/asset/timber-shaft-frame-87f96b) | `timber-shaft-frame-87f96b` | loot-lode-kit-63191e | 560 | 2.4×2.4×0.55 | - | Dominion construction site |
| [Tower Shield](https://polyfork.dev/asset/tower-shield-09ff7d) | `tower-shield-09ff7d` | the-ultimate-rpg-character-a066e1 | 686 | 0.76×1.4×0.19 | - | Dominion held gear: towerShield |
| [Tree Stump](https://polyfork.dev/asset/tree-stump-8c0513) | `tree-stump-8c0513` | medieval-village-kit-ca0b43 | 524 | 1.25×1.32×1.14 | - | Dominion tree stump |
| [Village Well](https://polyfork.dev/asset/village-well-f8e361) | `village-well-f8e361` | medieval-village-kit-ca0b43 | 788 | 1.96×2.56×1.53 | - | Dominion building: town_center (Feudal+)<br>Dominion building: town_center (Tribal+) |
| [War Drum On Stand](https://polyfork.dev/asset/war-drum-on-stand-cbb91a) | `war-drum-on-stand-cbb91a` | medieval-japan-cb01ad | 636 | 1×1.35×1 | - | Dominion building: barracks (Renaissance+) |
| [War Pick](https://polyfork.dev/asset/war-pick-4cd4eb) | `war-pick-4cd4eb` | primal-future-armory-kit-d7c368 | 548 | 0.51×0.8×0.08 | - | Dominion held gear: warPick |
| [Water Trough](https://polyfork.dev/asset/water-trough-318ee1) | `water-trough-318ee1` | medieval-village-kit-ca0b43 | 670 | 2.35×0.65×1.06 | - | Dominion building: stable (Tribal+) |
| [Weapon Rack](https://polyfork.dev/asset/weapon-rack-962f74) | `weapon-rack-962f74` | the-ultimate-rpg-character-a066e1 | 731 | 1.74×1.5×0.5 | - | Dominion building: barracks (Kingdom+)<br>Dominion building: barracks (Tribal+) |
| [Wheat Crop](https://polyfork.dev/asset/wheat-crop-7e08e6) | `wheat-crop-7e08e6` | cozy-farm-cc979f | 672 | 0.58×0.89×0.48 | - | Dominion building: farm |
| [Wheelbarrow](https://polyfork.dev/asset/wheelbarrow-0f8406) | `wheelbarrow-0f8406` | cozy-farm-cc979f | 556 | 0.54×0.75×1.3 | - | Dominion carried load: wheelbarrow |
| [Wildflower](https://polyfork.dev/asset/wildflower-68d3a1) | `wildflower-68d3a1` | nature-forest-kit-f29d6a | 405 | 0.15×0.4×0.15 | - | Dominion scenery: grass |
| [Wooden Crate](https://polyfork.dev/asset/wooden-crate-b9c96a) | `wooden-crate-b9c96a` | medieval-village-kit-ca0b43 | 700 | 0.9×0.61×0.66 | - | Dominion construction site |
| [Wooden Crate](https://polyfork.dev/asset/wooden-crate-e46521) | `wooden-crate-e46521` | cozy-farm-cc979f | 308 | 0.6×0.6×0.6 | - | Dominion building: market (Tribal+) |
| [Wooden Fence](https://polyfork.dev/asset/wooden-fence-3d8ee7) | `wooden-fence-3d8ee7` | medieval-village-kit-ca0b43 | 464 | 2×1.22×0.15 | - | Dominion upgrade dressing (tier 1) |
| [Wooden Gate](https://polyfork.dev/asset/wooden-gate-0e001c) | `wooden-gate-0e001c` | medieval-village-kit-ca0b43 | 630 | 2.03×1.72×0.4 | - | Dominion building: palisade_gate (Tribal+) |
| [Wooden Palisade](https://polyfork.dev/asset/wooden-palisade-d4f4db) | `wooden-palisade-d4f4db` | medieval-japan-cb01ad | 434 | 2×2.4×0.38 | - | Dominion building: palisade (Tribal+)<br>Dominion building: town_center (Feudal+)<br>Dominion upgrade dressing (tier 2) |
| [Young Pine](https://polyfork.dev/asset/young-pine-0d7695) | `young-pine-0d7695` | nature-forest-kit-f29d6a | 270 | 1.84×3×1.87 | - | Dominion tree |

## Credits

- Alpine Hay Barn by Polyfork (https://polyfork.dev/asset/alpine-hay-barn-3965e5), CC BY 4.0
- Ancestral Shrine by Polyfork (https://polyfork.dev/asset/ancestral-shrine-de7ed2), CC BY 4.0
- Anvil by Polyfork (https://polyfork.dev/asset/anvil-1286cb), CC BY 4.0
- Archery Target by Polyfork (https://polyfork.dev/asset/archery-target-762034), CC BY 4.0
- Arming Sword by Polyfork (https://polyfork.dev/asset/arming-sword-ab8738), CC BY 4.0
- Armour Stand by Polyfork (https://polyfork.dev/asset/armour-stand-3d77c4), CC BY 4.0
- Armoured Knight Hero by Polyfork (https://polyfork.dev/asset/armoured-knight-hero-07121f), CC BY 4.0
- Ashigaru Foot Soldier by Polyfork (https://polyfork.dev/asset/ashigaru-foot-soldier-806707), CC BY 4.0
- Bank by Polyfork (https://polyfork.dev/asset/bank-414f6b), CC BY 4.0
- Barded War Horse by Polyfork (https://polyfork.dev/asset/barded-war-horse-6e921e), CC BY 4.0
- Barrel by Polyfork (https://polyfork.dev/asset/barrel-aadc94), CC BY 4.0
- Basalt Column Outcrop by Polyfork (https://polyfork.dev/asset/basalt-column-outcrop-f1339d), CC BY 4.0
- Basket of Produce by Polyfork (https://polyfork.dev/asset/basket-of-produce-7420cf), CC BY 4.0
- Berry Bush by Polyfork (https://polyfork.dev/asset/berry-bush-ee4812), CC BY 4.0
- Birch Tree by Polyfork (https://polyfork.dev/asset/birch-tree-181b33), CC BY 4.0
- Blacksmith Forge by Polyfork (https://polyfork.dev/asset/blacksmith-forge-09fa85), CC BY 4.0
- Blue-Domed Chapel by Polyfork (https://polyfork.dev/asset/blue-domed-chapel-297391), CC BY 4.0
- Book Trolley by Polyfork (https://polyfork.dev/asset/book-trolley-18b1e1), CC BY 4.0
- Boulder Field Cluster by Polyfork (https://polyfork.dev/asset/boulder-field-cluster-08e364), CC BY 4.0
- Bucket-Helmed Broad Knight by Polyfork (https://polyfork.dev/asset/broad-knight-base), CC BY 4.0
- Broadleaf Oak by Polyfork (https://polyfork.dev/asset/broadleaf-oak-997c22), CC BY 4.0
- Broken Stone Column by Polyfork (https://polyfork.dev/asset/broken-stone-column-c91287), CC BY 4.0
- Bronze Tripod Cauldron by Polyfork (https://polyfork.dev/asset/bronze-tripod-cauldron-7ee4ba), CC BY 4.0
- Bush by Polyfork (https://polyfork.dev/asset/bush-8bb596), CC BY 4.0
- Caique Fishing Boat by Polyfork (https://polyfork.dev/asset/caique-fishing-boat-262c24), CC BY 4.0
- Camel by Polyfork (https://polyfork.dev/asset/camel-base), CC BY 4.0
- Campus Plaza Fountain by Polyfork (https://polyfork.dev/asset/campus-plaza-fountain-a0cab1), CC BY 4.0
- Cannonball by Polyfork (https://polyfork.dev/asset/cannonball-f87cdc), CC BY 4.0
- Cattail Reed by Polyfork (https://polyfork.dev/asset/cattail-reed-6abbb3), CC BY 4.0
- Chopping Block by Polyfork (https://polyfork.dev/asset/chopping-block-073b5e), CC BY 4.0
- City Gate by Polyfork (https://polyfork.dev/asset/city-gate-77d012), CC BY 4.0
- Clay Wine Jar by Polyfork (https://polyfork.dev/asset/clay-wine-jar-8eea26), CC BY 4.0
- Climbable Stone Wall by Polyfork (https://polyfork.dev/asset/climbable-stone-wall-0052e0), CC BY 4.0
- Coal Lump by Polyfork (https://polyfork.dev/asset/coal-lump-8a35e7), CC BY 4.0
- Coin Hoard Heap by Polyfork (https://polyfork.dev/asset/coin-hoard-heap-07b6e4), CC BY 4.0
- Colonial House by Polyfork (https://polyfork.dev/asset/colonial-house-d6f8fd), CC BY 4.0
- Column Run by Polyfork (https://polyfork.dev/asset/column-run-018da3), CC BY 4.0
- Commander's Tent by Polyfork (https://polyfork.dev/asset/commander-s-tent-c8b8b5), CC BY 4.0
- Copper Ore Deposit by Polyfork (https://polyfork.dev/asset/copper-ore-deposit-d5e58b), CC BY 4.0
- Courtyard Residence by Polyfork (https://polyfork.dev/asset/courtyard-residence-342ac2), CC BY 4.0
- Crossbow by Polyfork (https://polyfork.dev/asset/crossbow-59750a), CC BY 4.0
- Crossbowman by Polyfork (https://polyfork.dev/asset/crossbowman-base), CC BY 4.0
- Dead Tree by Polyfork (https://polyfork.dev/asset/dead-tree-6795fa), CC BY 4.0
- Deck Cannon by Polyfork (https://polyfork.dev/asset/deck-cannon-17849e), CC BY 4.0
- Dirt Ground Tile by Polyfork (https://polyfork.dev/asset/dirt-ground-tile-da4a60), CC BY 4.0
- Dock Cargo Crane by Polyfork (https://polyfork.dev/asset/dock-cargo-crane-ccd97f), CC BY 4.0
- Double-Bit Greataxe by Polyfork (https://polyfork.dev/asset/double-bit-greataxe-d4f81b), CC BY 4.0
- Draft Horse by Polyfork (https://polyfork.dev/asset/draft-horse-519160), CC BY 4.0
- Dragon Boat by Polyfork (https://polyfork.dev/asset/dragon-boat-1c79b1), CC BY 4.0
- Dwarf Pine Mat by Polyfork (https://polyfork.dev/asset/dwarf-pine-mat-faee77), CC BY 4.0
- Elf Hunter by Polyfork (https://polyfork.dev/asset/elf-hunter-511e25), CC BY 4.0
- Faction Banner Pole by Polyfork (https://polyfork.dev/asset/faction-banner-pole-39835b), CC BY 4.0
- Falchion by Polyfork (https://polyfork.dev/asset/falchion-cf01a7), CC BY 4.0
- Fallen Log by Polyfork (https://polyfork.dev/asset/fallen-log-1685fb), CC BY 4.0
- Farmer by Polyfork (https://polyfork.dev/asset/farmer-304a43), CC BY 4.0
- Feed Sack by Polyfork (https://polyfork.dev/asset/feed-sack-c84641), CC BY 4.0
- Fern Plant by Polyfork (https://polyfork.dev/asset/fern-plant-1559b8), CC BY 4.0
- Field Hospital Marquee by Polyfork (https://polyfork.dev/asset/field-hospital-marquee-8cf79b), CC BY 4.0
- Fire Lookout Tower by Polyfork (https://polyfork.dev/asset/fire-lookout-tower-75a129), CC BY 4.0
- Firewood Stack by Polyfork (https://polyfork.dev/asset/firewood-stack-810f49), CC BY 4.0
- Firewood Stack by Polyfork (https://polyfork.dev/asset/firewood-stack-8a2899), CC BY 4.0
- Fish Crate by Polyfork (https://polyfork.dev/asset/fish-crate-3c3f7b), CC BY 4.0
- Fishing Net Heap by Polyfork (https://polyfork.dev/asset/fishing-net-heap-d0ce10), CC BY 4.0
- Flower Planter by Polyfork (https://polyfork.dev/asset/flower-planter-500ed2), CC BY 4.0
- Forest Deer by Polyfork (https://polyfork.dev/asset/forest-deer-fe648d), CC BY 4.0
- Forest Rabbit by Polyfork (https://polyfork.dev/asset/forest-rabbit-ea2da0), CC BY 4.0
- Forest Ranger by Polyfork (https://polyfork.dev/asset/forest-ranger-6906b0), CC BY 4.0
- Founder's Statue by Polyfork (https://polyfork.dev/asset/founder-s-statue-71c269), CC BY 4.0
- Four-Wheel Wagon by Polyfork (https://polyfork.dev/asset/four-wheel-wagon-adb946), CC BY 4.0
- French Quarter Townhouse by Polyfork (https://polyfork.dev/asset/french-quarter-townhouse-fd109f), CC BY 4.0
- Garden Hoe by Polyfork (https://polyfork.dev/asset/garden-hoe-3974ad), CC BY 4.0
- Gem Chip Heap by Polyfork (https://polyfork.dev/asset/gem-chip-heap-573355), CC BY 4.0
- General by Polyfork (https://polyfork.dev/asset/general-base), CC BY 4.0
- Gold Balance Scale by Polyfork (https://polyfork.dev/asset/gold-balance-scale-66497b), CC BY 4.0
- Gold Nugget by Polyfork (https://polyfork.dev/asset/gold-nugget-ccd143), CC BY 4.0
- Gold Ore Chunk by Polyfork (https://polyfork.dev/asset/gold-ore-chunk-6f1d9e), CC BY 4.0
- Gold Ore Deposit by Polyfork (https://polyfork.dev/asset/gold-ore-deposit-9965a4), CC BY 4.0
- Governor's Audience Hall by Polyfork (https://polyfork.dev/asset/governor-s-audience-hall-a4d777), CC BY 4.0
- Grain Sack by Polyfork (https://polyfork.dev/asset/grain-sack-401d96), CC BY 4.0
- Grain Silo by Polyfork (https://polyfork.dev/asset/grain-silo-58ca67), CC BY 4.0
- Grass Tuft by Polyfork (https://polyfork.dev/asset/grass-tuft-5ccff0), CC BY 4.0
- Grass Tuft by Polyfork (https://polyfork.dev/asset/grass-tuft-a40a08), CC BY 4.0
- Greatsword by Polyfork (https://polyfork.dev/asset/greatsword-a956f3), CC BY 4.0
- Hall of the Gods by Polyfork (https://polyfork.dev/asset/hall-of-the-gods-165e08), CC BY 4.0
- Han Weapon Rack by Polyfork (https://polyfork.dev/asset/han-weapon-rack-b51a33), CC BY 4.0
- Hand Axe by Polyfork (https://polyfork.dev/asset/hand-axe-cee9e7), CC BY 4.0
- Harbour Master's Hut by Polyfork (https://polyfork.dev/asset/harbour-master-s-hut-226f34), CC BY 4.0
- Hay Bale by Polyfork (https://polyfork.dev/asset/hay-bale-079e8c), CC BY 4.0
- Haystack by Polyfork (https://polyfork.dev/asset/haystack-77b0dd), CC BY 4.0
- Healing Herb Bundle by Polyfork (https://polyfork.dev/asset/healing-herb-bundle-4d9724), CC BY 4.0
- Hemp Grain Sack by Polyfork (https://polyfork.dev/asset/hemp-grain-sack-f91edc), CC BY 4.0
- Horse by Polyfork (https://polyfork.dev/asset/horse-base), CC BY 4.0
- Masked Plague Nurse by Polyfork (https://polyfork.dev/asset/hospital-nurse-base), CC BY 4.0
- Human Knight by Polyfork (https://polyfork.dev/asset/human-knight-f544dd), CC BY 4.0
- Human priest by Polyfork (https://polyfork.dev/asset/human-priest-base), CC BY 4.0
- Human Warrior by Polyfork (https://polyfork.dev/asset/human-warrior-62c9a5), CC BY 4.0
- Ingot Stack by Polyfork (https://polyfork.dev/asset/ingot-stack-73e1e8), CC BY 4.0
- Iron Ore Chunk by Polyfork (https://polyfork.dev/asset/iron-ore-chunk-1df386), CC BY 4.0
- Iron Ore Deposit by Polyfork (https://polyfork.dev/asset/iron-ore-deposit-577b67), CC BY 4.0
- Iron Standing Brazier by Polyfork (https://polyfork.dev/asset/iron-standing-brazier-89d117), CC BY 4.0
- Ji Halberd by Polyfork (https://polyfork.dev/asset/ji-halberd-1257ef), CC BY 4.0
- Kagaribi Fire Basket by Polyfork (https://polyfork.dev/asset/kagaribi-fire-basket-d28c11), CC BY 4.0
- Kite Shield by Polyfork (https://polyfork.dev/asset/kite-shield-343e62), CC BY 4.0
- Kyudo Longbow by Polyfork (https://polyfork.dev/asset/kyudo-longbow-a7f88f), CC BY 4.0
- Lamp Post by Polyfork (https://polyfork.dev/asset/lamp-post-c9e409), CC BY 4.0
- Large Boulder by Polyfork (https://polyfork.dev/asset/large-boulder-a29b99), CC BY 4.0
- Lean-To Shelter by Polyfork (https://polyfork.dev/asset/lean-to-shelter-f0709f), CC BY 4.0
- Library Book Stack (Double-Sided) by Polyfork (https://polyfork.dev/asset/library-book-stack-double-ce8d7f), CC BY 4.0
- Lily Pad by Polyfork (https://polyfork.dev/asset/lily-pad-86edbb), CC BY 4.0
- Log Cabin by Polyfork (https://polyfork.dev/asset/log-cabin-4fac3b), CC BY 4.0
- Low Stone Wall by Polyfork (https://polyfork.dev/asset/low-stone-wall-8a8ea3), CC BY 4.0
- Marble Statue on a Plinth by Polyfork (https://polyfork.dev/asset/marble-statue-on-a-a2c1e7), CC BY 4.0
- Market Stall by Polyfork (https://polyfork.dev/asset/market-stall-94937d), CC BY 4.0
- Market Stall by Polyfork (https://polyfork.dev/asset/market-stall-9d0b29), CC BY 4.0
- Medium Rock by Polyfork (https://polyfork.dev/asset/medium-rock-e08405), CC BY 4.0
- Mine Cart by Polyfork (https://polyfork.dev/asset/mine-cart-94bd76), CC BY 4.0
- Mine Floor Tile by Polyfork (https://polyfork.dev/asset/mine-floor-tile-4caf1f), CC BY 4.0
- Mine Headframe by Polyfork (https://polyfork.dev/asset/mine-headframe-de1ad0), CC BY 4.0
- Mine Shack by Polyfork (https://polyfork.dev/asset/mine-shack-fce075), CC BY 4.0
- Miner Lantern by Polyfork (https://polyfork.dev/asset/miner-lantern-c13511), CC BY 4.0
- Mining Pickaxe by Polyfork (https://polyfork.dev/asset/mining-pickaxe-90bdf6), CC BY 4.0
- Mole Lighthouse by Polyfork (https://polyfork.dev/asset/mole-lighthouse-c690b4), CC BY 4.0
- Monk's Quarterstaff by Polyfork (https://polyfork.dev/asset/monk-s-quarterstaff-cbdadd), CC BY 4.0
- Mountain hare by Polyfork (https://polyfork.dev/asset/mountain-hare-base), CC BY 4.0
- Mounted Bed Crossbow by Polyfork (https://polyfork.dev/asset/mounted-bed-crossbow-edb36f), CC BY 4.0
- Mulberry Tree by Polyfork (https://polyfork.dev/asset/mulberry-tree-032f4e), CC BY 4.0
- Mushroom Cluster by Polyfork (https://polyfork.dev/asset/mushroom-cluster-f2e3ba), CC BY 4.0
- Oak Tree by Polyfork (https://polyfork.dev/asset/oak-tree-50ee7c), CC BY 4.0
- Olive Tree by Polyfork (https://polyfork.dev/asset/olive-tree-3cb4a4), CC BY 4.0
- Open Stable by Polyfork (https://polyfork.dev/asset/open-stable-dbf2d5), CC BY 4.0
- Open Woodshed by Polyfork (https://polyfork.dev/asset/open-woodshed-050a0a), CC BY 4.0
- Ore Sack by Polyfork (https://polyfork.dev/asset/ore-sack-996ddf), CC BY 4.0
- Palm Sapling by Polyfork (https://polyfork.dev/asset/palm-sapling-ef7ae4), CC BY 4.0
- Palm Tree by Polyfork (https://polyfork.dev/asset/palm-tree-a307da), CC BY 4.0
- Parish Church by Polyfork (https://polyfork.dev/asset/parish-church-543cf8), CC BY 4.0
- Peripteral Temple by Polyfork (https://polyfork.dev/asset/peripteral-temple-5f6c81), CC BY 4.0
- Pier Deck Section by Polyfork (https://polyfork.dev/asset/pier-deck-section-7047d7), CC BY 4.0
- Pirate Captain by Polyfork (https://polyfork.dev/asset/pirate-captain-91f545), CC BY 4.0
- Pirate Galleon by Polyfork (https://polyfork.dev/asset/pirate-galleon-2e9aea), CC BY 4.0
- Pirate Sloop by Polyfork (https://polyfork.dev/asset/pirate-sloop-d8ead0), CC BY 4.0
- Pirate Sloop Hull by Polyfork (https://polyfork.dev/asset/pirate-sloop-hull-89cd04), CC BY 4.0
- Pitch Torch by Polyfork (https://polyfork.dev/asset/pitch-torch-79d752), CC BY 4.0
- Polearm by Polyfork (https://polyfork.dev/asset/polearm-d46232), CC BY 4.0
- Prickly Pear Cactus by Polyfork (https://polyfork.dev/asset/prickly-pear-cactus-57e065), CC BY 4.0
- Quench Barrel by Polyfork (https://polyfork.dev/asset/quench-barrel-0c78fd), CC BY 4.0
- Recurve Hunting Bow by Polyfork (https://polyfork.dev/asset/recurve-hunting-bow-2903c8), CC BY 4.0
- Red Barn by Polyfork (https://polyfork.dev/asset/red-barn-d41683), CC BY 4.0
- Red Fox by Polyfork (https://polyfork.dev/asset/red-fox-5c3bc0), CC BY 4.0
- Reef fish by Polyfork (https://polyfork.dev/asset/reef-fish-base), CC BY 4.0
- Bolt-Action Service Rifle by Polyfork (https://polyfork.dev/asset/righthand-item-6c7ff0), CC BY 4.0
- River Reed Cluster by Polyfork (https://polyfork.dev/asset/river-reed-cluster-cba87e), CC BY 4.0
- Rock Outcrop by Polyfork (https://polyfork.dev/asset/rock-outcrop-158ac3), CC BY 4.0
- Rock Spire by Polyfork (https://polyfork.dev/asset/rock-spire-13819c), CC BY 4.0
- Round Tholos by Polyfork (https://polyfork.dev/asset/round-tholos-c5c20e), CC BY 4.0
- Round Wooden Shield by Polyfork (https://polyfork.dev/asset/round-wooden-shield-b81fe3), CC BY 4.0
- Ruined Nave Wall by Polyfork (https://polyfork.dev/asset/ruined-nave-wall-43d9a0), CC BY 4.0
- Saddled Horse by Polyfork (https://polyfork.dev/asset/saddled-horse-da86d3), CC BY 4.0
- Saguaro Cactus by Polyfork (https://polyfork.dev/asset/saguaro-cactus-6b27eb), CC BY 4.0
- Scaffold Material Stack by Polyfork (https://polyfork.dev/asset/scaffold-material-stack-836dd2), CC BY 4.0
- Scarecrow by Polyfork (https://polyfork.dev/asset/scarecrow-334079), CC BY 4.0
- Scroll Rack by Polyfork (https://polyfork.dev/asset/scroll-rack-f465dd), CC BY 4.0
- Sheep by Polyfork (https://polyfork.dev/asset/sheep-7b0187), CC BY 4.0
- Signal Beacon Tower by Polyfork (https://polyfork.dev/asset/signal-beacon-tower-9c0d1a), CC BY 4.0
- Silkworm Tray Rack by Polyfork (https://polyfork.dev/asset/silkworm-tray-rack-bf6067), CC BY 4.0
- Silver-Crested Order Knight by Polyfork (https://polyfork.dev/asset/slim-knight-base), CC BY 4.0
- Small Rock by Polyfork (https://polyfork.dev/asset/small-rock-d43710), CC BY 4.0
- Small Rock by Polyfork (https://polyfork.dev/asset/small-rock-db33a7), CC BY 4.0
- Smelting Furnace by Polyfork (https://polyfork.dev/asset/smelting-furnace-3209f1), CC BY 4.0
- Soldiers' Tent by Polyfork (https://polyfork.dev/asset/soldiers-tent-4bd5b9), CC BY 4.0
- Spear by Polyfork (https://polyfork.dev/asset/spear-e9824e), CC BY 4.0
- Spear soldier by Polyfork (https://polyfork.dev/asset/spear-soldier-base), CC BY 4.0
- Stake Palisade Run by Polyfork (https://polyfork.dev/asset/stake-palisade-run-548617), CC BY 4.0
- Stilted Granary by Polyfork (https://polyfork.dev/asset/stilted-granary-3e7d7d), CC BY 4.0
- Stone Chapel by Polyfork (https://polyfork.dev/asset/stone-chapel-03e774), CC BY 4.0
- Stone Farmhouse Billet by Polyfork (https://polyfork.dev/asset/stone-farmhouse-billet-2dbbf2), CC BY 4.0
- Stone Fire Pit by Polyfork (https://polyfork.dev/asset/stone-fire-pit-4136b0), CC BY 4.0
- Stone-Headed Maul by Polyfork (https://polyfork.dev/asset/stone-headed-maul-27e8cf), CC BY 4.0
- Strategy Table by Polyfork (https://polyfork.dev/asset/strategy-table-882a29), CC BY 4.0
- Straw Training Dummy by Polyfork (https://polyfork.dev/asset/straw-training-dummy-64eeb4), CC BY 4.0
- Swinging Censer by Polyfork (https://polyfork.dev/asset/swinging-censer-bfd4ad), CC BY 4.0
- Tall Bronze Brazier by Polyfork (https://polyfork.dev/asset/tall-bronze-brazier-3eaba8), CC BY 4.0
- Tall Pine Tree by Polyfork (https://polyfork.dev/asset/tall-pine-tree-ab4108), CC BY 4.0
- Temple Bell Tower by Polyfork (https://polyfork.dev/asset/temple-bell-tower-745387), CC BY 4.0
- Thatched Cottage by Polyfork (https://polyfork.dev/asset/thatched-cottage-0e63f5), CC BY 4.0
- Tilled Soil Tile by Polyfork (https://polyfork.dev/asset/tilled-soil-tile-d9152e), CC BY 4.0
- Timber Barn by Polyfork (https://polyfork.dev/asset/timber-barn-90b3ce), CC BY 4.0
- Timber Shaft Frame by Polyfork (https://polyfork.dev/asset/timber-shaft-frame-87f96b), CC BY 4.0
- Tower Shield by Polyfork (https://polyfork.dev/asset/tower-shield-09ff7d), CC BY 4.0
- Traction Trebuchet by Polyfork (https://polyfork.dev/asset/traction-trebuchet-1e5d18), CC BY 4.0
- Tradesman by Polyfork (https://polyfork.dev/asset/tradesman-1707b9), CC BY 4.0
- Tree Stump by Polyfork (https://polyfork.dev/asset/tree-stump-8c0513), CC BY 4.0
- Two-Story House by Polyfork (https://polyfork.dev/asset/two-story-house-40f6dc), CC BY 4.0
- Village Gatehouse by Polyfork (https://polyfork.dev/asset/village-gatehouse-181a9e), CC BY 4.0
- Village Guard by Polyfork (https://polyfork.dev/asset/village-guard-5f0f6f), CC BY 4.0
- Village Tavern by Polyfork (https://polyfork.dev/asset/village-tavern-4e94e3), CC BY 4.0
- Village Well by Polyfork (https://polyfork.dev/asset/village-well-f8e361), CC BY 4.0
- Male Villager by Polyfork (https://polyfork.dev/asset/villager-40255c), CC BY 4.0
- Wall Corner Tower by Polyfork (https://polyfork.dev/asset/wall-corner-tower-524c61), CC BY 4.0
- Wall Module by Polyfork (https://polyfork.dev/asset/wall-module-b92556), CC BY 4.0
- Wall Watchtower by Polyfork (https://polyfork.dev/asset/wall-watchtower-721547), CC BY 4.0
- Wall with Door by Polyfork (https://polyfork.dev/asset/wall-with-door-f936e9), CC BY 4.0
- War Drum On Stand by Polyfork (https://polyfork.dev/asset/war-drum-on-stand-cbb91a), CC BY 4.0
- War Pick by Polyfork (https://polyfork.dev/asset/war-pick-4cd4eb), CC BY 4.0
- Watchtower by Polyfork (https://polyfork.dev/asset/watchtower-140f78), CC BY 4.0
- Water Mill by Polyfork (https://polyfork.dev/asset/water-mill-b31972), CC BY 4.0
- Water Trough by Polyfork (https://polyfork.dev/asset/water-trough-318ee1), CC BY 4.0
- Weapon Rack by Polyfork (https://polyfork.dev/asset/weapon-rack-962f74), CC BY 4.0
- Wheat Crop by Polyfork (https://polyfork.dev/asset/wheat-crop-7e08e6), CC BY 4.0
- Wheelbarrow by Polyfork (https://polyfork.dev/asset/wheelbarrow-0f8406), CC BY 4.0
- Wildflower by Polyfork (https://polyfork.dev/asset/wildflower-68d3a1), CC BY 4.0
- Windmill by Polyfork (https://polyfork.dev/asset/windmill-3aad49), CC BY 4.0
- Wine Inn by Polyfork (https://polyfork.dev/asset/wine-inn-a41b12), CC BY 4.0
- Wooden Crate by Polyfork (https://polyfork.dev/asset/wooden-crate-b9c96a), CC BY 4.0
- Wooden Crate by Polyfork (https://polyfork.dev/asset/wooden-crate-e46521), CC BY 4.0
- Wooden Fence by Polyfork (https://polyfork.dev/asset/wooden-fence-3d8ee7), CC BY 4.0
- Wooden Gate by Polyfork (https://polyfork.dev/asset/wooden-gate-0e001c), CC BY 4.0
- Wooden Hand Cart by Polyfork (https://polyfork.dev/asset/wooden-hand-cart-3ae5b5), CC BY 4.0
- Wooden Palisade by Polyfork (https://polyfork.dev/asset/wooden-palisade-d4f4db), CC BY 4.0
- Young Pine by Polyfork (https://polyfork.dev/asset/young-pine-0d7695), CC BY 4.0
