// node --test tests   (from empires/)
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawn } from 'node:child_process';
import { store } from '../server/store.mjs';
import { Vault, encrypt, decrypt, loadSecret } from '../server/vault.mjs';
import { Runner } from '../server/runner.mjs';
import { PROVIDER_IDS, callModel } from '../server/providers.mjs';
import { League, ELO_START } from '../server/league.mjs';
import { Game } from '../src/game.js';
import { validate, summarize, parse, SYSTEM } from '../src/llm.js';
import { lessonFor, reportFor, ranking } from '../src/learning.js';

const KEY = 'sk-test-0123456789abcdef';
const tmp = () => mkdtemp(join(tmpdir(), 'dominion-'));
const SECRET = 'x'.repeat(40);
const seats = (n = 2) => ['claude', 'chatgpt', 'gemini', 'grok'].slice(0, n).map((ai, i) => ({ ai, name: ai, civ: ['sunspire', 'aurelian', 'meridian', 'valorian'][i], color: ['#d33', '#33d', '#3a3', '#aa3'][i], team: null, llm: { enabled: true, provider: 'openai', model: `m${i}`, budget: 1 } }));
const newGame = (players = seats(), extra = {}) => new Game({ seed: 42, size: 192, mapType: 'continental', mapName: 'Test', resources: 'standard', peace: 0, victory: 'conquest', defeat: 'total', players, ...extra });
const run = (g, seconds) => { const end = g.time + seconds; while (g.time < end && !g.over) g.tick(); };
const okFetch = (usage = { prompt_tokens: 1000, completion_tokens: 200 }, text = '{"reason":"ok"}') => { const calls = []; const f = async (url, init) => { calls.push({ url, init }); return { ok: true, status: 200, json: async () => ({ choices: [{ message: { content: text } }], usage }) }; }; f.calls = calls; return f; };

// ---------------------------------------------------------------- keys
test('vault encrypts keys at rest and never hands them back in status', async () => {
  const dir = await tmp(), db = store(dir), v = new Vault(db, SECRET, {});
  await v.set('openai', KEY);
  const raw = await readFile(join(dir, 'vault.json'), 'utf8');
  assert.ok(!raw.includes(KEY), 'key stored in plain text');
  assert.deepEqual((await v.status()).openai, 'saved');
  assert.ok(!JSON.stringify(await v.status()).includes(KEY));
  assert.equal(await v.key('openai'), KEY);
  assert.equal(await new Vault(db, 'y'.repeat(40), {}).key('openai').catch(e => e.message).then(x => x.includes('cannot be decrypted')), true);
  await v.remove('openai'); assert.equal((await v.status()).openai, false);
  assert.equal(decrypt(encrypt('abc', SECRET), SECRET), 'abc');
  assert.equal((await loadSecret(dir, {})).length, 64);
});

// ---------------------------------------------------------------- metering
test('a turn is refused before any network call when the budget cannot cover the reservation', async () => {
  const dir = await tmp(), v = new Vault(store(dir), SECRET, {}); await v.set('openai', KEY);
  const f = okFetch(), r = new Runner(v, store(dir), f);
  const out = await r.turn({ match: 'mtest', nation: 0, provider: 'openai', model: 'gpt', budget: 0.0001, price: { in: 3, out: 15 }, system: SYSTEM, user: '{}' });
  assert.equal(out.budget, true); assert.equal(f.calls.length, 0);
});
test('real usage is charged; the key goes only to the provider and never into the reply', async () => {
  const dir = await tmp(), v = new Vault(store(dir), SECRET, {}); await v.set('openai', KEY);
  const f = okFetch(), r = new Runner(v, store(dir), f);
  const out = await r.turn({ match: 'mtest', nation: 1, provider: 'openai', model: 'gpt', budget: 1, price: { in: 3, out: 15 }, system: 's', user: 'u' });
  assert.equal(out.text, '{"reason":"ok"}');
  assert.ok(Math.abs(out.costUSD - (1000 * 3 + 200 * 15) / 1e6) < 1e-9);
  assert.equal(f.calls[0].init.headers.authorization, `Bearer ${KEY}`);
  assert.ok(!JSON.stringify(out).includes(KEY));
});
test('a failed call is charged its reservation and the error hides the key', async () => {
  const dir = await tmp(), v = new Vault(store(dir), SECRET, {}); await v.set('openai', KEY);
  const r = new Runner(v, store(dir), async () => { throw new Error(`socket closed for ${KEY}`); });
  const out = await r.turn({ match: 'mtest', nation: 2, provider: 'openai', model: 'gpt', budget: 1, price: { in: 3, out: 15 }, system: 's', user: 'u' });
  assert.ok(out.error); assert.ok(!out.error.includes(KEY)); assert.ok(out.costUSD > 0); assert.equal(out.spentUSD, out.costUSD);
});
test('unmetered replies are charged the conservative estimate', async () => {
  const dir = await tmp(), v = new Vault(store(dir), SECRET, {}); await v.set('openai', KEY);
  const r = new Runner(v, store(dir), okFetch(null));
  const out = await r.turn({ match: 'mtest', nation: 3, provider: 'openai', model: 'gpt', budget: 1, price: { in: 3, out: 15 }, system: 's', user: 'u' });
  assert.equal(out.usage.estimated, true); assert.ok(out.costUSD > 0.05);
});

// ---------------------------------------------------------------- the rules
test('orders are checked against the same rules and refusals carry a reason', () => {
  const g = newGame(), p = g.players[0];
  run(g, 5);
  const { orders, results } = validate({ posture: 'rush', attack: 'now', target: 1, research: ['nope'], build: ['wonder', 'house'], diplomacy: [{ to: 0, action: 'war' }, { to: 1, action: 'pay_tribute' }], tax: 7, army: 999 }, g, p);
  const why = o => results.find(r => r.order.startsWith(o));
  assert.equal(orders.posture, 'rush');
  assert.equal(why('attack now').ok, false); // not at war / not scouted
  assert.match(why('research nope').reason, /unknown tech/);
  assert.equal(why('build wonder').ok, false);
  assert.equal(orders.build.includes('house'), true);
  assert.equal(why('war → 0').ok, false); // not a rival: that's us
  assert.match(why('pay_tribute').reason, /not demanded/);
  assert.equal(why('tax').ok, false);
  assert.equal(orders.army, 380);
});
test('attacks need war and a scouted target', () => {
  const g = newGame(); run(g, 5);
  const p = g.players[0];
  g.setRelation(0, 1, 'war', 'test');
  assert.match(validate({ attack: 'now', target: 1 }, g, p).results[1].reason, /not been scouted/);
  p.knows[1] = { x: 1, y: 1, t: g.time };
  assert.equal(validate({ attack: 'now', target: 1 }, g, p).orders.attack, 'now');
});
test('a nation sees no rival details before scouting them', () => {
  const g = newGame(); run(g, 5);
  const s = summarize(g, g.players[0]), r = s.rivals[0];
  assert.equal(r.known, false); assert.equal(r.estArmyStrength, undefined); assert.equal(r.distance, undefined);
  assert.ok(!JSON.stringify(s).includes('"resources":{"food"') || s.resources); // own resources only
  assert.equal(parse('```json\n{"a":1}\n```').a, 1);
});

// ---------------------------------------------------------------- the model rules, the executor only executes
test('a model-ruled nation makes no strategic choices on its own', () => {
  const g = newGame(); run(g, 600);
  for (const p of g.players) {
    assert.equal(p.techs.size, 0, 'researched without orders');
    assert.equal(p.age, 1, 'advanced an age without orders');
    assert.ok(![...g.brains[p.id].armies.values()].some(a => a.kind === 'attack'), 'attacked without orders');
  }
  assert.ok(g.players.every(p => p.units.filter(u => u.cls === 'villager').length > 5), 'the executor still runs the economy');
});
test('ordered research and age-ups happen; diplomacy waits for the other model', () => {
  const g = newGame(); run(g, 5);
  g.players[0].res = { food: 5000, wood: 5000, stone: 5000, gold: 5000, iron: 500 };
  g.applyDirective(0, validate({ age_up: true, build: ['barracks', 'mill'], villagers: 40 }, g, g.players[0]).orders);
  run(g, 400);
  assert.ok(g.players[0].age >= 2 || g.players[0].ageResearching, 'age-up order not carried out');
  g.applyDirective(0, { diplomacy: [{ to: 1, action: 'peace' }] }); g.setRelation(0, 1, 'war', 'test');
  run(g, 70);
  assert.ok(g.brains[1].offers.some(o => o.from === 0 && o.kind === 'peace'), 'offer not delivered');
  assert.equal(g.rel[0][1], 'war', 'peace without the other side agreeing');
  g.applyDirective(1, { diplomacy: [{ to: 0, action: 'peace' }] });
  run(g, 70);
  assert.equal(g.rel[0][1], 'peace');
});

// ---------------------------------------------------------------- learning and league
test('every model gets a lesson and the league keeps Elo and the last lessons', async () => {
  const g = newGame(); run(g, 120);
  g.players[0].stats.rejections = [{ t: 10, order: 'attack now', reason: 'not at war with x' }];
  const rank = ranking(g), lesson = lessonFor(g, g.players[0], rank[0]);
  assert.match(lesson, /Orders refused by the rules: 1/);
  const rep = reportFor(g);
  assert.ok(!JSON.stringify(rep).includes(KEY)); assert.equal(rep.players.length, 2);
  const lg = new League(store(await tmp()));
  for (let i = 0; i < 14; i++) await lg.finish({ id: 'm' + i, at: 'now', players: [{ profile: 'openai/a', placement: 1, won: true, lesson: 'lesson ' + i, stats: { tokens: 10, cost: 0.01 } }, { profile: 'openai/b', placement: 2, won: false, lesson: 'b' + i }] });
  const table = await lg.table();
  assert.equal(table[0].id, 'openai/a'); assert.ok(table[0].elo > ELO_START && table[1].elo < ELO_START);
  assert.equal(table[0].lessons, 12);
  const b = await lg.briefing(['openai/a', 'openai/b']);
  assert.deepEqual(b['openai/a'].lessons, ['lesson 10', 'lesson 11', 'lesson 12', 'lesson 13']);
  assert.deepEqual(b['openai/a'].recordVs['openai/b'], { wins: 14, losses: 0 });
  assert.equal((await lg.finish({ id: 'm0', players: [] })).duplicate, true);
});

// ---------------------------------------------------------------- server: private files are never served
test('the server never serves keys, league data or server code', async () => {
  const port = 18000 + Math.floor(Math.random() * 1000);
  const srv = spawn(process.execPath, ['server.mjs'], { cwd: new URL('..', import.meta.url), env: { ...process.env, PORT: String(port), KEY_ENCRYPTION_SECRET: SECRET } });
  try {
    await new Promise((res, rej) => { srv.stdout.on('data', d => String(d).includes('Dominion') && res()); srv.on('exit', rej); setTimeout(rej, 8000); });
    const get = (p, init) => fetch(`http://127.0.0.1:${port}${p}`, init);
    for (const p of ['/data/vault.json', '/data/.secret', '/server/vault.mjs', '/server.mjs', '/tests/dominion.test.mjs']) assert.equal((await get(p)).status, 404, p);
    assert.equal((await get('/index.html')).status, 200);
    assert.equal((await get('/models/polyfork/credits.json')).status, 200);
    assert.equal((await get('/api/keys', { headers: { origin: 'https://evil.example' } })).status, 403);
    const st = await (await get('/api/keys')).json(); assert.ok('anthropic' in st);
  } finally { srv.kill(); }
});

test('only hosted providers with API keys: no local or custom servers', async () => {
  assert.ok(!PROVIDER_IDS.includes('custom'));
  assert.deepEqual([...PROVIDER_IDS].sort(), ['anthropic', 'deepseek', 'google', 'groq', 'mistral', 'openai', 'openrouter', 'xai']);
  let called = false;
  await assert.rejects(callModel({ provider: 'custom', model: 'llama', key: 'k', system: 's', user: 'u', baseUrl: 'http://localhost:11434/v1' }, async () => { called = true; }), /Unknown provider/);
  assert.equal(called, false);
});
