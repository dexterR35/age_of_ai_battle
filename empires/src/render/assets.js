// Dominion's 3D asset manifest: every building, person, ship, tree and deposit is a Polyfork model
// (https://polyfork.dev, CC BY 4.0). The GLBs live in models/polyfork;
// `node scripts/fetch-polyfork-assets.mjs` downloads anything listed here.
//
// Units of measure: tiles. fit = widest horizontal side in tiles, h = height in tiles,
// x/z = offset from the footprint centre, r = yaw in degrees, team = tinted with the owner's colour.
// A building is a list of parts, or {tiers: [[minAge, parts], ...]} where age is 0 (Tribal) .. 4 (Renaissance).

export const MODEL_DIR = '/models/polyfork';
export const modelUrl = id => `${MODEL_DIR}/${id}.glb`;
const banner = (x, z, h = 1.25) => ({m: 'faction-banner-pole-39835b', h, x, z, team: true});
const ring = (n, r, part) => Array.from({length: n}, (_, i) => ({...part, x: Math.cos(i / n * Math.PI * 2) * r, z: Math.sin(i / n * Math.PI * 2) * r, r: -i / n * 360}));

export const BUILDINGS = {
  town_center: {tiers: [
    [0, [{m: 'village-tavern-4e94e3', fit: 3.6}, {m: 'village-well-f8e361', h: .55, x: 1.6, z: 1.5}, banner(1.6, -1.5, 1.6), banner(-1.6, -1.5, 1.6)]],
    [1, [{m: 'village-tavern-4e94e3', fit: 3.4}, {m: 'watchtower-140f78', h: 2.1, x: 1.7, z: -1.6}, ...[-1, 0, 1].map(i => ({m: 'wooden-palisade-d4f4db', fit: 1.1, x: i * 1.1, z: -1.95})), {m: 'village-well-f8e361', h: .55, x: 1.6, z: 1.5}, banner(-1.6, -1.5, 1.6)]],
    [2, [{m: 'governor-s-audience-hall-a4d777', fit: 3.5}, {m: 'wall-watchtower-721547', h: 1.5, x: 1.8, z: -1.8}, {m: 'wall-watchtower-721547', h: 1.5, x: -1.8, z: -1.8}, {m: 'campus-plaza-fountain-a0cab1', fit: .8, x: 1.6, z: 1.6}, banner(1.3, 1.9, 1.8), banner(-1.3, 1.9, 1.8)]],
    [3, [{m: 'governor-s-audience-hall-a4d777', fit: 3.3}, ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => ({m: 'wall-watchtower-721547', h: 1.6, x: a * 1.95, z: b * 1.95})), {m: 'city-gate-77d012', fit: 1.8, z: 2.05}, banner(2, 0, 2), banner(-2, 0, 2)]],
    [4, [{m: 'governor-s-audience-hall-a4d777', fit: 3.3}, ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => ({m: 'wall-corner-tower-524c61', fit: 1.2, x: a * 1.95, z: b * 1.95})), {m: 'city-gate-77d012', fit: 1.8, z: 2.05}, {m: 'marble-statue-on-a-a2c1e7', h: 1, x: 1.1, z: 2.1}, {m: 'marble-statue-on-a-a2c1e7', h: 1, x: -1.1, z: 2.1}, banner(2, 0, 2.2), banner(-2, 0, 2.2)]],
  ]},
  house: {tiers: [
    [0, [{m: 'thatched-cottage-0e63f5', fit: 1.75}, banner(-.75, .6, .7)]],
    [2, [{m: 'two-story-house-40f6dc', h: 1.8}, {m: 'flower-planter-500ed2', h: .12, x: .55, z: .8}]],
    [4, [{m: 'colonial-house-d6f8fd', h: 1.85}, {m: 'lamp-post-c9e409', h: .55, x: .8, z: .8}]],
  ]},
  farm: [
    ...[-1, 0, 1].flatMap(i => [-1, 0, 1].map(j => ({m: 'tilled-soil-tile-d9152e', fit: 1, x: i, z: j}))),
    ...[-1, 0, 1].flatMap(i => [-.5, 0, .5].map(j => ({m: 'wheat-crop-7e08e6', h: .5, x: i + j * .4, z: j * 1.8}))),
    {m: 'scarecrow-334079', h: .7, x: .3, z: -.2}, {m: 'hay-bale-079e8c', h: .22, x: 1.3, z: -1.3}],
  mill: [{m: 'windmill-3aad49', h: 2.3, x: -.3, z: -.3}, {m: 'stilted-granary-3e7d7d', h: .85, x: .6, z: .6}, {m: 'grain-sack-401d96', h: .24, x: -.6, z: .8}, banner(.8, -.7, .9)],
  lumber_camp: [{m: 'log-cabin-4fac3b', fit: 1.4, x: -.2, z: -.2}, {m: 'firewood-stack-8a2899', fit: .7, x: .6, z: .6}, {m: 'chopping-block-073b5e', h: .26, x: -.5, z: .75}, banner(.8, -.7, .9)],
  mining_camp: [{m: 'mine-shack-fce075', fit: 1.4, x: -.2, z: -.2}, {m: 'mine-cart-94bd76', h: .36, x: .6, z: .6, r: 30}, {m: 'ore-sack-996ddf', h: .28, x: -.6, z: .75}, {m: 'miner-lantern-c13511', h: .18, x: .1, z: .85}, banner(.8, -.7, .9)],
  barracks: [{m: 'commander-s-tent-c8b8b5', fit: 2.2}, {m: 'weapon-rack-962f74', h: .5, x: 1.1, z: 1.1, r: -20}, {m: 'straw-training-dummy-64eeb4', h: .55, x: 1.3, z: .1}, {m: 'han-weapon-rack-b51a33', h: .5, x: -1.2, z: .8}, banner(1.2, -1.1, 1.2)],
  shrine: [{m: 'ancestral-shrine-de7ed2', fit: 1.6}, {m: 'kagaribi-fire-basket-d28c11', h: .4, x: .75, z: .75}, banner(-.75, .75, .8)],
  dock: [{m: 'pier-deck-section-7047d7', fit: 2.6, x: 0, z: .3}, {m: 'dock-cargo-crane-ccd97f', h: 1.8, x: -.8, z: -.6}, {m: 'harbour-master-s-hut-226f34', fit: 1.1, x: .8, z: -.8}, {m: 'fish-crate-3c3f7b', h: .15, x: .6, z: .6}, {m: 'fishing-net-heap-d0ce10', fit: .6, x: -.4, z: .8}, banner(1.2, .1, 1)],
  palisade: {wall: true, tiers: [[0, [{m: 'wooden-palisade-d4f4db', fit: 1.05, wall: true}]]]},
  palisade_gate: {wall: true, tiers: [[0, [{m: 'wooden-gate-0e001c', fit: 1.05, wall: true}]]]},
  stone_wall: {wall: true, tiers: [[0, [{m: 'wall-module-b92556', fit: 1.05, wall: true}]], [3, [{m: 'climbable-stone-wall-0052e0', fit: 1.05, wall: true}]]]},
  stone_gate: {wall: true, tiers: [[0, [{m: 'wall-with-door-f936e9', fit: 1.05, wall: true}]]]},
  wall_tower: [{m: 'wall-watchtower-721547', fit: 1.1}, banner(.35, .35, .9)],
  watch_tower: {tiers: [[0, [{m: 'watchtower-140f78', h: 2.3}, banner(.45, .45, 1)]], [3, [{m: 'signal-beacon-tower-9c0d1a', h: 2.5}, banner(.45, .45, 1.1)]]]},
  stakes: [{m: 'stake-palisade-run-548617', fit: .95}],
  spike_pit: [{m: 'mine-floor-tile-4caf1f', fit: .9}, ...[-1, 0, 1].map(i => ({m: 'stake-palisade-run-548617', fit: .35, x: i * .25, z: 0, r: 90}))],
  caltrops: [{m: 'gem-chip-heap-573355', fit: .7}, {m: 'coal-lump-8a35e7', fit: .15, x: .25, z: .2}],
  fire_trench: [{m: 'dirt-ground-tile-da4a60', fit: .95}, {m: 'stone-fire-pit-4136b0', fit: .6}],
  courthouse: [{m: 'courtyard-residence-342ac2', fit: 2.7}, {m: 'gold-balance-scale-66497b', h: .25, x: 1.1, z: 1.2}, banner(-1.2, 1.2, 1.2)],
  plantation: [{m: 'olive-tree-3cb4a4', h: .9, x: -.5, z: -.5}, {m: 'mulberry-tree-032f4e', h: .9, x: .5, z: -.5}, {m: 'silkworm-tray-rack-bf6067', h: .5, x: -.5, z: .5}, {m: 'clay-wine-jar-8eea26', h: .25, x: .5, z: .5}, banner(.8, .8, .8)],
  monument: [{m: 'founder-s-statue-71c269', h: 2.3}, ...ring(4, 1.15, {m: 'tall-bronze-brazier-3eaba8', h: .6}), banner(1.3, -1.3, 1.2)],
  printing_press: [{m: 'french-quarter-townhouse-fd109f', fit: 2.4}, {m: 'book-trolley-18b1e1', h: .3, x: 1.1, z: 1.1}, {m: 'scroll-rack-f465dd', h: .5, x: -1.1, z: 1.1}, banner(1.2, -1.2, 1.1)],
  foundry: [{m: 'smelting-furnace-3209f1', h: 1.6, x: -.5, z: -.4}, {m: 'deck-cannon-17849e', fit: .9, x: .7, z: .7, r: 30}, {m: 'cannonball-f87cdc', fit: .12, x: .1, z: 1.1}, {m: 'ingot-stack-73e1e8', fit: .4, x: -.8, z: .9}, banner(1.1, -1, 1.1)],
  bank: [{m: 'bank-414f6b', fit: 2.4}, {m: 'coin-hoard-heap-07b6e4', fit: .5, x: 1.1, z: 1.1}, banner(-1.1, 1.1, 1.1)],
  star_fort: [...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => ({m: 'wall-corner-tower-524c61', fit: 1.8, x: a * 1.6, z: b * 1.6})), {m: 'city-gate-77d012', fit: 2.2, z: 2.1}, {m: 'governor-s-audience-hall-a4d777', fit: 2.2}, ...[[-1.1, 0], [1.1, 0]].map(([x, z]) => ({m: 'deck-cannon-17849e', fit: .7, x, z: z + 1.2})), banner(2.2, 0, 1.8), banner(-2.2, 0, 1.8)],
  archery_range: [{m: 'lean-to-shelter-f0709f', fit: 1.4, x: -.6, z: -.6}, ...[-1, 0, 1].map(i => ({m: 'archery-target-762034', h: .5, x: .9, z: i * .85, r: -90})), banner(-1.2, 1, 1)],
  stable: [{m: 'open-stable-dbf2d5', fit: 2.3}, {m: 'saddled-horse-da86d3', h: .75, x: 1.1, z: 1.1, r: 60}, {m: 'water-trough-318ee1', fit: .7, x: -1, z: 1.2}, {m: 'haystack-77b0dd', h: .5, x: -1.4, z: -.9}, banner(1.4, -1.1, 1.1)],
  market: {tiers: [
    [0, [...[-1, 0, 1].map(i => ({m: 'market-stall-94937d', h: .75, x: i * 1.1, z: Math.abs(i) * -.4, r: i * -15})), {m: 'basket-of-produce-7420cf', h: .2, x: -.4, z: .9}, {m: 'wooden-crate-e46521', h: .22, x: .5, z: 1}, banner(0, -1.6, 1.3)]],
    [2, [{m: 'market-stall-9d0b29', fit: 1.8, x: -.6, z: -.6}, {m: 'market-stall-9d0b29', fit: 1.6, x: .9, z: .4, r: -90}, {m: 'clay-wine-jar-8eea26', h: .25, x: -.7, z: 1.1}, {m: 'gold-balance-scale-66497b', h: .22, x: 0, z: 1.2}, banner(1.5, -1.5, 1.4)]],
  ]},
  blacksmith: [{m: 'blacksmith-forge-09fa85', fit: 2}, {m: 'anvil-1286cb', h: .25, x: .9, z: 1}, {m: 'quench-barrel-0c78fd', h: .22, x: -.8, z: 1}, banner(-1.1, -.9, 1)],
  temple: {tiers: [[0, [{m: 'stone-chapel-03e774', h: 2.3}, {m: 'iron-standing-brazier-89d117', h: .45, x: .9, z: 1.1}, {m: 'iron-standing-brazier-89d117', h: .45, x: -.9, z: 1.1}, banner(1.2, -1, 1)]], [3, [{m: 'blue-domed-chapel-297391', h: 2.3}, {m: 'tall-bronze-brazier-3eaba8', h: .6, x: 1, z: 1.2}, banner(-1.2, 1.1, 1.1)]]]},
  infirmary: [{m: 'field-hospital-marquee-8cf79b', fit: 2.2}, {m: 'healing-herb-bundle-4d9724', h: .15, x: -.9, z: 1.2}, banner(-1.2, -1, 1)],
  council_hall: [{m: 'hall-of-the-gods-165e08', fit: 2.5}, {m: 'strategy-table-882a29', fit: .6, x: 1.1, z: 1.2}, banner(-1.3, 1.1, 1.2), banner(1.3, -1.1, 1.2)],
  castle: [{m: 'wall-corner-tower-524c61', fit: 2.3}, ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => ({m: 'wall-watchtower-721547', h: 1.5, x: a * 1.7, z: b * 1.7})), {m: 'village-gatehouse-181a9e', fit: 1.8, z: 1.75}, banner(1.75, 0, 1.9), banner(-1.75, 0, 1.9)],
  siege_workshop: [{m: 'open-woodshed-050a0a', fit: 2.2}, {m: 'traction-trebuchet-1e5d18', h: 1.3, x: 1, z: 1, r: 30}, {m: 'fallen-log-1685fb', fit: 1, x: -.9, z: 1.1}, banner(1.3, -1.1, 1.1)],
  school: [{m: 'two-story-house-40f6dc', fit: 1.8, x: -.2, z: -.2}, {m: 'library-book-stack-double-ce8d7f', fit: .6, x: .9, z: .9}, {m: 'scroll-rack-f465dd', h: .5, x: -.9, z: .9}, {m: 'book-trolley-18b1e1', h: .35, x: .9, z: -.2}, banner(1, -1, .9)],
  university: [{m: 'round-tholos-c5c20e', fit: 2}, {m: 'library-book-stack-double-ce8d7f', fit: .7, x: 1.1, z: 1}, {m: 'founder-s-statue-71c269', h: .8, x: -1.1, z: 1.1}, banner(-1.1, -1.1, 1.1)],
  hospital: [{m: 'stone-farmhouse-billet-2dbbf2', h: 2}, {m: 'field-hospital-marquee-8cf79b', fit: 1, x: 1.1, z: 1.1}, banner(-1.2, 1.1, 1.1)],
  cathedral: [{m: 'parish-church-543cf8', h: 3}, ...ring(2, 1.6, {m: 'tall-bronze-brazier-3eaba8', h: .6}), banner(1.6, -1.6, 1.4)],
  wonder: [{m: 'peripteral-temple-5f6c81', fit: 4.6}, {m: 'marble-statue-on-a-a2c1e7', h: 1.1, x: 2.3, z: 2.3}, {m: 'marble-statue-on-a-a2c1e7', h: 1.1, x: -2.3, z: 2.3}, banner(2.4, -2.4, 2), banner(-2.4, -2.4, 2)],
  bazaar: [{m: 'wine-inn-a41b12', fit: 2.4}, ...ring(5, 2.1, {m: 'market-stall-9d0b29', fit: 1.1}), {m: 'camel-base', h: .85, x: 1.2, z: 2.3, r: 30}, {m: 'clay-wine-jar-8eea26', h: .25, x: -.6, z: 1.6}],
  default: [{m: 'thatched-cottage-0e63f5', fit: 1.8}, banner(1, -.8, 1)],
};
export const SACRED = [{m: 'bronze-tripod-cauldron-7ee4ba', h: .7}, ...ring(6, 1.3, {m: 'column-run-018da3', h: 1.2}), ...ring(3, .7, {m: 'tall-bronze-brazier-3eaba8', h: .55})];
export const SACRED_BANNER = banner(1.4, 1.4, 1.5);
export const CONSTRUCTION = [{m: 'timber-shaft-frame-87f96b', fit: 1.4, z: .2}, {m: 'wooden-crate-b9c96a', h: .28, x: -.8, z: .8}, {m: 'firewood-stack-810f49', fit: .7, x: .8, z: .8}, {m: 'scaffold-material-stack-836dd2', fit: 1, x: 0, z: -.9}, banner(.9, -.9, .9)];
export const RUBBLE = [{m: 'ruined-nave-wall-43d9a0', h: .9, r: 25}, {m: 'broken-stone-column-c91287', h: .5, x: .6, z: .5}, {m: 'medium-rock-e08405', fit: .45, x: -.6, z: .5}];
export const NO_DRESSING = new Set(['house', 'town_center', 'castle', 'star_fort', 'palisade', 'palisade_gate', 'stone_wall', 'stone_gate', 'wall_tower', 'watch_tower', 'stakes', 'spike_pit', 'caltrops', 'fire_trench', 'bazaar', 'monument', 'wonder', 'plantation']);

// Each age changes the building itself: a bigger or stone main structure (tiers below), and a compound that
// grows around it: fence -> palisade -> low stone wall with watchtowers -> curtain wall with corner towers and a gatehouse.
const up = (type, ...more) => { const base = BUILDINGS[type], first = Array.isArray(base) ? [[0, base]] : base.tiers; BUILDINGS[type] = { tiers: [...first, ...more].sort((a, b) => a[0] - b[0]) }; };
up('barracks', [2, [{ m: 'timber-barn-90b3ce', h: 1.6, x: -.2, z: -.3 }, { m: 'soldiers-tent-4bd5b9', fit: 1, x: .9, z: .8 }, { m: 'weapon-rack-962f74', h: .5, x: -1, z: 1 }, banner(1.1, -1, 1.3)]], [4, [{ m: 'stone-farmhouse-billet-2dbbf2', h: 2.1, x: -.2, z: -.3 }, { m: 'armour-stand-3d77c4', h: .55, x: 1, z: .8 }, { m: 'war-drum-on-stand-cbb91a', h: .45, x: -.9, z: 1 }, banner(1.1, -1, 1.5)]]);
up('archery_range', [3, [{ m: 'wall-watchtower-721547', h: 1.6, x: -.6, z: -.6 }, ...[-1, 0, 1].map(i => ({ m: 'archery-target-762034', h: .5, x: .9, z: i * .85, r: -90 })), banner(-1.1, 1, 1.2)]]);
up('stable', [2, [{ m: 'alpine-hay-barn-3965e5', fit: 2.3 }, { m: 'barded-war-horse-6e921e', h: .75, x: 1.1, z: 1.1, r: 60 }, banner(1.3, -1.1, 1.2)]], [4, [{ m: 'red-barn-d41683', h: 1.9, x: -.2, z: -.3 }, { m: 'barded-war-horse-6e921e', h: .75, x: 1, z: 1.1, r: 60 }, { m: 'saddled-horse-da86d3', h: .75, x: -.9, z: 1.1, r: -30 }, banner(1.3, -1.1, 1.4)]]);
up('lumber_camp', [2, [{ m: 'open-woodshed-050a0a', fit: 1.6 }, { m: 'firewood-stack-8a2899', fit: .6, x: .6, z: .7 }, banner(.7, -.7, 1)]], [4, [{ m: 'water-mill-b31972', h: 1.9, x: -.2, z: -.2 }, { m: 'firewood-stack-810f49', fit: .7, x: .6, z: .7 }, banner(.7, -.7, 1.1)]]);
up('mining_camp', [3, [{ m: 'mine-headframe-de1ad0', h: 1.8, x: -.2, z: -.3 }, { m: 'mine-cart-94bd76', h: .36, x: .6, z: .6, r: 30 }, { m: 'ore-sack-996ddf', h: .28, x: -.6, z: .75 }, banner(.7, -.7, 1)]]);
up('mill', [3, [{ m: 'windmill-3aad49', h: 2.6, x: -.3, z: -.3 }, { m: 'grain-silo-58ca67', h: 1.3, x: .6, z: .5 }, banner(.7, -.7, 1)]]);
up('blacksmith', [2, [{ m: 'blacksmith-forge-09fa85', fit: 2 }, { m: 'smelting-furnace-3209f1', h: 1.1, x: -.9, z: .8 }, { m: 'anvil-1286cb', h: .25, x: .9, z: 1 }, banner(-1.1, -.9, 1.1)]], [4, [{ m: 'blacksmith-forge-09fa85', fit: 2.1 }, { m: 'smelting-furnace-3209f1', h: 1.3, x: -1, z: .7 }, { m: 'armour-stand-3d77c4', h: .6, x: .9, z: 1 }, banner(-1.1, -1, 1.3)]]);
up('dock', [3, [...BUILDINGS.dock, { m: 'mole-lighthouse-c690b4', h: 1.7, x: 1, z: 1 }]]);
up('market', [4, [{ m: 'wine-inn-a41b12', fit: 1.9, x: -.6, z: -.6 }, { m: 'market-stall-9d0b29', fit: 1.4, x: .9, z: .5, r: -90 }, { m: 'gold-balance-scale-66497b', h: .22, x: -.2, z: 1.2 }, banner(1.5, -1.5, 1.5)]]);
up('infirmary', [3, [{ m: 'colonial-house-d6f8fd', h: 1.9 }, { m: 'field-hospital-marquee-8cf79b', fit: 1, x: 1, z: 1 }, banner(-1.1, -1, 1.1)]]);
up('shrine', [3, [{ m: 'temple-bell-tower-745387', h: 2 }, { m: 'kagaribi-fire-basket-d28c11', h: .4, x: .7, z: .7 }, banner(-.7, .7, .9)]]);
up('council_hall', [3, [{ m: 'hall-of-the-gods-165e08', fit: 2.7 }, ...[-1, 1].map(s => ({ m: 'column-run-018da3', h: 1, x: s * 1.2, z: 1.3 })), banner(-1.3, -1.1, 1.4)]]);
up('university', [4, [{ m: 'round-tholos-c5c20e', fit: 2.1 }, { m: 'library-book-stack-double-ce8d7f', fit: .7, x: 1.1, z: 1 }, { m: 'campus-plaza-fountain-a0cab1', fit: .8, x: -1, z: 1 }, banner(-1.1, -1.1, 1.3)]]);

function compound(R, piece, sy = 1) {
  const out = [], n = Math.max(2, Math.round(2 * R / 1.05)), step = 2 * R / n;
  for (const side of [0, 1, 2, 3]) for (let i = 0; i < n; i++) {
    const t = -R + step * (i + .5);
    if (side === 0 && Math.abs(t) < step) continue; // gate in front
    const [x, z] = side === 0 ? [t, R] : side === 1 ? [R, t] : side === 2 ? [t, -R] : [-R, t];
    out.push({ m: piece, fit: step * 1.04, sy, x, z, r: side % 2 ? 90 : 0 });
  }
  return out;
}
const corners = (R, part) => [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => ({ ...part, x: a * R, z: b * R }));
export function dressing(rank, R, type) {
  if (type === 'farm') return rank ? compound(R, rank >= 3 ? 'low-stone-wall-8a8ea3' : 'wooden-fence-3d8ee7') : [];
  switch (Math.min(rank, 4)) {
    case 1: return [...compound(R, 'wooden-fence-3d8ee7'), { m: 'barrel-aadc94', h: .3, x: R * .75, z: R * .8 }];
    case 2: return [...compound(R, 'wooden-palisade-d4f4db', .65), { m: 'lamp-post-c9e409', h: .6, x: .7, z: R + .1 }];
    case 3: return [...compound(R, 'low-stone-wall-8a8ea3'), ...corners(R, { m: 'watchtower-140f78', h: 1.5 }).slice(2), { m: 'iron-standing-brazier-89d117', h: .45, x: .55, z: R + .15 }, { m: 'iron-standing-brazier-89d117', h: .45, x: -.55, z: R + .15 }];
    case 4: return [...compound(R, 'wall-module-b92556', .42), ...corners(R, { m: 'wall-watchtower-721547', h: 1.25 }), { m: 'village-gatehouse-181a9e', h: 1, z: R }, banner(R, 0, 1.5), banner(-R, 0, 1.5)];
    default: return [];
  }
}
export const DRESSING = [0, 1, 2, 3, 4].map(r => dressing(r, 2, 'x'));
export const tierParts = (spec, age) => Array.isArray(spec) ? spec : spec.tiers.reduce((best, [min, parts]) => (age >= min ? parts : best), spec.tiers[0][1]);
export const tierIndex = (spec, age) => Array.isArray(spec) ? 0 : spec.tiers.reduce((best, [min], i) => (age >= min ? i : best), 0);

// ---------------------------------------------------------------- nature and resources
export const TREES = { // map.treeKind: 1 oak, 2 pine, 3 birch, 4 palm, 5 dead
  1: [[{m: 'oak-tree-50ee7c', h: 1.7}], [{m: 'broadleaf-oak-997c22', h: 1.8}], [{m: 'mulberry-tree-032f4e', h: 1.6}]],
  2: [[{m: 'tall-pine-tree-ab4108', h: 2.1}], [{m: 'young-pine-0d7695', h: 1.4}]],
  3: [[{m: 'birch-tree-181b33', h: 1.8}]],
  4: [[{m: 'palm-tree-a307da', h: 1.8}], [{m: 'palm-sapling-ef7ae4', h: 1}]],
  5: [[{m: 'dead-tree-6795fa', h: 1.4}]],
};
export const STUMP = [{m: 'tree-stump-8c0513', h: .3}];
export const NODES = {
  food: [[{m: 'berry-bush-ee4812', h: .55}, {m: 'berry-bush-ee4812', h: .45, x: .3, z: .25, r: 70}], [{m: 'forest-deer-fe648d', h: .7, r: 120}, {m: 'fern-plant-1559b8', h: .3, x: .3, z: .3}], [{m: 'sheep-7b0187', h: .45, r: 30}, {m: 'grass-tuft-a40a08', h: .15, x: -.3, z: .2}]],
  fish: [[{m: 'reef-fish-base', fit: .5, y: -.12}, {m: 'lily-pad-86edbb', fit: .3, x: .3, z: .2, y: -.08}]],
  gold: [[{m: 'gold-ore-deposit-9965a4', fit: 1.1}, {m: 'gold-nugget-ccd143', fit: .12, x: .45, z: .35}]],
  stone: [[{m: 'large-boulder-a29b99', fit: 1.15}, {m: 'medium-rock-e08405', fit: .5, x: .45, z: .35}], [{m: 'rock-outcrop-158ac3', fit: 1}]],
  iron: [[{m: 'iron-ore-deposit-577b67', fit: 1.1}], [{m: 'copper-ore-deposit-d5e58b', fit: 1.1}]],
};
export const LUX = {silk: [{m: 'mulberry-tree-032f4e', h: 1.2}, {m: 'silkworm-tray-rack-bf6067', h: .45, x: .4, z: .3}], spice: [{m: 'prickly-pear-cactus-57e065', h: .8}, {m: 'hemp-grain-sack-f91edc', h: .28, x: .35, z: .3}], wine: [{m: 'olive-tree-3cb4a4', h: 1}, {m: 'clay-wine-jar-8eea26', h: .3, x: .4, z: .3}], salt: [{m: 'rock-outcrop-158ac3', fit: .9}, {m: 'feed-sack-c84641', h: .25, x: .4, z: .3}]};
export const DECOR = {
  grass: [{m: 'grass-tuft-a40a08', h: .18}, {m: 'grass-tuft-5ccff0', h: .2}, {m: 'wildflower-68d3a1', h: .2}, {m: 'fern-plant-1559b8', h: .25}, {m: 'bush-8bb596', h: .3}, {m: 'mushroom-cluster-f2e3ba', h: .1}],
  dry: [{m: 'small-rock-db33a7', h: .15}, {m: 'saguaro-cactus-6b27eb', h: .8}, {m: 'medium-rock-e08405', h: .25}],
  hill: [{m: 'small-rock-d43710', h: .15}, {m: 'boulder-field-cluster-08e364', fit: .9}, {m: 'grass-tuft-a40a08', h: .18}],
  mountain: [{m: 'rock-spire-13819c', h: 1.4}, {m: 'rock-outcrop-158ac3', fit: 1.2}, {m: 'basalt-column-outcrop-f1339d', h: 1.3}],
  snow: [{m: 'dwarf-pine-mat-faee77', fit: .9}, {m: 'rock-outcrop-158ac3', fit: 1}],
  shore: [{m: 'cattail-reed-6abbb3', h: .4}, {m: 'river-reed-cluster-cba87e', h: .45}],
  wildlife: [{m: 'forest-rabbit-ea2da0', h: .18}, {m: 'red-fox-5c3bc0', h: .3}, {m: 'forest-deer-fe648d', h: .7}, {m: 'mountain-hare-base', h: .2}],
};

// ---------------------------------------------------------------- people, ships and engines
// Gear is welded to the hand bones when a pose is baked (see library.js).
export const ATTACHMENTS = {
  handAxe: {m: 'hand-axe-cee9e7', h: .3, hand: 'R'},
  axe: {m: 'double-bit-greataxe-d4f81b', h: .42, hand: 'R'},
  pickaxe: {m: 'mining-pickaxe-90bdf6', h: .36, rx: -90, hand: 'R'},
  warPick: {m: 'war-pick-4cd4eb', h: .36, hand: 'R'},
  hoe: {m: 'garden-hoe-3974ad', h: .5, hand: 'R'},
  hammer: {m: 'stone-headed-maul-27e8cf', h: .34, hand: 'R'},
  sword: {m: 'arming-sword-ab8738', h: .42, hand: 'R'},
  falchion: {m: 'falchion-cf01a7', h: .42, hand: 'R'},
  greatsword: {m: 'greatsword-a956f3', h: .6, hand: 'R'},
  spear: {m: 'spear-e9824e', h: .95, hand: 'R'},
  pike: {m: 'monk-s-quarterstaff-cbdadd', h: 1.15, hand: 'R'},
  halberd: {m: 'ji-halberd-1257ef', h: 1.1, hand: 'R'},
  polearm: {m: 'polearm-d46232', h: 1.05, hand: 'R'},
  bow: {m: 'recurve-hunting-bow-2903c8', h: .55, hand: 'L'},
  longbow: {m: 'kyudo-longbow-a7f88f', h: .75, hand: 'L'},
  crossbow: {m: 'crossbow-59750a', fit: .34, hand: 'R'},
  musket: {m: 'righthand-item-6c7ff0', fit: .55, rz: 70, hand: 'R'},
  staff: {m: 'monk-s-quarterstaff-cbdadd', h: .8, hand: 'R'},
  censer: {m: 'swinging-censer-bfd4ad', h: .3, hand: 'L'},
  herbs: {m: 'healing-herb-bundle-4d9724', h: .14, hand: 'L'},
  torch: {m: 'pitch-torch-79d752', h: .25, hand: 'L'},
  roundShield: {m: 'round-wooden-shield-b81fe3', h: .3, hand: 'L'},
  kiteShield: {m: 'kite-shield-343e62', h: .36, hand: 'L'},
  towerShield: {m: 'tower-shield-09ff7d', h: .5, hand: 'L'},
  wood: {m: 'firewood-stack-8a2899', fit: .22, carry: true},
  stone: {m: 'small-rock-db33a7', fit: .2, carry: true},
  iron: {m: 'iron-ore-chunk-1df386', fit: .2, carry: true},
  gold: {m: 'gold-ore-chunk-6f1d9e', fit: .2, carry: true},
  food: {m: 'basket-of-produce-7420cf', fit: .22, carry: true},
  berries: {m: 'basket-of-produce-7420cf', fit: .22, carry: true},
  wheelbarrow: {m: 'wheelbarrow-0f8406', fit: .42, carry: true},
};
// h = height in tiles; shield: 'auto' follows the mail techs (scale/chain/plate)
export const UNITS = {
  villager: {m: 'villager-40255c', h: .62, variants: {food: 'farmer-304a43', build: 'tradesman-1707b9'}},
  scout: {m: 'forest-ranger-6906b0', h: .6, mount: {m: 'saddled-horse-da86d3', h: .72}, gear: ['sword']},
  militia: {m: 'village-guard-5f0f6f', h: .62, gear: ['sword', 'roundShield'], shield: 'auto'},
  swordsman: {m: 'human-warrior-62c9a5', h: .66, gear: ['falchion', 'kiteShield'], shield: 'auto'},
  champion: {m: 'armoured-knight-hero-07121f', h: .7, gear: ['greatsword', 'towerShield']},
  spearman: {m: 'ashigaru-foot-soldier-806707', h: .62, gear: ['spear', 'roundShield'], shield: 'auto'},
  pikeman: {m: 'spear-soldier-base', h: .64, gear: ['pike']},
  halberdier: {m: 'slim-knight-base', h: .68, gear: ['halberd']},
  archer: {m: 'elf-hunter-511e25', h: .62, gear: ['bow']},
  crossbowman: {m: 'crossbowman-base', h: .64, gear: ['crossbow']},
  arbalest: {m: 'broad-knight-base', h: .66, gear: ['crossbow']},
  horseman: {m: 'village-guard-5f0f6f', h: .58, mount: {m: 'horse-base', h: .72}, gear: ['sword', 'roundShield']},
  knight: {m: 'human-knight-f544dd', h: .6, mount: {m: 'barded-war-horse-6e921e', h: .78}, gear: ['spear', 'kiteShield']},
  paladin: {m: 'slim-knight-base', h: .62, mount: {m: 'barded-war-horse-6e921e', h: .82}, gear: ['greatsword', 'towerShield']},
  horse_archer: {m: 'elf-hunter-511e25', h: .58, mount: {m: 'saddled-horse-da86d3', h: .72}, gear: ['bow']},
  general: {m: 'general-base', h: .66, mount: {m: 'barded-war-horse-6e921e', h: .84}, gear: ['greatsword', 'kiteShield']},
  priest: {m: 'human-priest-base', h: .64, gear: ['censer']},
  medic: {m: 'hospital-nurse-base', h: .62, gear: ['herbs']},
  musketeer: {m: 'pirate-captain-91f545', h: .66, gear: ['musket']},
  trade_cart: {static: [{m: 'four-wheel-wagon-adb946', fit: 1.1, z: -.3}, {m: 'draft-horse-519160', h: .7, z: .2, clip: 'Walk'}, {m: 'clay-wine-jar-8eea26', h: .2, z: -.45}]},
  ram: {static: [{m: 'wooden-hand-cart-3ae5b5', fit: .9}, {m: 'fallen-log-1685fb', fit: 1.05, z: .1, y: .32, r: 90}]},
  mangonel: {static: [{m: 'mounted-bed-crossbow-edb36f', fit: 1.1}]},
  trebuchet: {static: [{m: 'traction-trebuchet-1e5d18', h: 1.5}]},
  siege_tower: {static: [{m: 'fire-lookout-tower-75a129', h: 1.8}, {m: 'wooden-hand-cart-3ae5b5', fit: 1}]},
  cannon: {static: [{m: 'deck-cannon-17849e', fit: .95}, {m: 'cannonball-f87cdc', fit: .1, x: .25, z: -.35}]},
  fishing_boat: {static: [{m: 'caique-fishing-boat-262c24', fit: 1.4}], naval: true},
  trade_cog: {static: [{m: 'pirate-sloop-d8ead0', fit: 1.9}], naval: true},
  galley: {static: [{m: 'dragon-boat-1c79b1', fit: 2}], naval: true},
  fire_ship: {static: [{m: 'pirate-sloop-hull-89cd04', fit: 1.7}, {m: 'stone-fire-pit-4136b0', fit: .4, y: .35}], naval: true},
  dromon: {static: [{m: 'pirate-galleon-2e9aea', fit: 2.6}], naval: true},
};
// Mail techs show as shields on the line infantry that carry one.
export const MAIL_SHIELDS = [['plate_mail', 'towerShield'], ['chain_mail', 'kiteShield'], ['scale_mail', 'kiteShield']];
// Gathering techs show as better tools; Wheelbarrow and Hand Cart change how loads are carried.
export const TOOLS = {wood: [['two_man_saw', 'axe'], ['double_axe', 'axe'], [null, 'handAxe']], gold: [['shaft_mine', 'warPick'], [null, 'pickaxe']], stone: [['shaft_mine', 'warPick'], [null, 'pickaxe']], iron: [['iron_smelting', 'warPick'], [null, 'pickaxe']], food: [[null, 'hoe']], build: [[null, 'hammer']]};

const collect = (parts, out) => {for (const p of parts) if (p?.m) out.add(p.m);};
export function allModelIds() {
  const ids = new Set();
  for (const spec of Object.values(BUILDINGS)) (Array.isArray(spec) ? [spec] : spec.tiers.map(t => t[1])).forEach(p => collect(p, ids));
  [SACRED, [SACRED_BANNER], CONSTRUCTION, RUBBLE, STUMP, ...DRESSING].forEach(p => collect(p, ids));
  Object.values(TREES).forEach(l => l.forEach(p => collect(p, ids)));
  Object.values(NODES).forEach(l => l.forEach(p => collect(p, ids)));
  Object.values(LUX).forEach(p => collect(p, ids));
  Object.values(DECOR).forEach(p => collect(p, ids));
  Object.values(ATTACHMENTS).forEach(a => ids.add(a.m));
  for (const u of Object.values(UNITS)) {
    if (u.m) ids.add(u.m);
    Object.values(u.variants || {}).forEach(v => ids.add(v));
    if (u.mount) ids.add(u.mount.m);
    if (u.static) collect(u.static, ids);
  }
  return [...ids].sort();
}
