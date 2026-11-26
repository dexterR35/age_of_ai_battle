// Age of AI: Dominion — local server. Zero dependencies: `node server.mjs`, then open http://localhost:8080
// Serves the game, holds the API keys (encrypted, one per provider), runs every model turn with per-nation budget
// metering, and keeps the league: Elo, records and lessons per model, finished matches and analytics.
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { store } from './server/store.mjs';
import { Vault, loadSecret } from './server/vault.mjs';
import { Runner, MAX_OUTPUT } from './server/runner.mjs';
import { League, profileId } from './server/league.mjs';
import { callModel, estimateTokens, PROVIDER_IDS } from './server/providers.mjs';

const ROOT = fileURLToPath(new URL('.', import.meta.url));
const PORT = Number(process.env.PORT || 8080);
const DATA = join(ROOT, 'data');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.glb': 'model/gltf-binary', '.md': 'text/markdown; charset=utf-8' };
// never served: keys, league data, server code, tests, tooling
const PRIVATE = /^\/(data|server|tests|scripts|node_modules)(\/|$)|\/\.|\.mjs$/;

const db = store(DATA);
const vault = new Vault(db, await loadSecret(DATA));
const runner = new Runner(vault, db);
const league = new League(db);

async function body(req, limit) { let s = ''; for await (const c of req) { s += c; if (s.length > limit) throw Object.assign(new Error('Request too large'), { status: 413 }); } return s ? JSON.parse(s) : {}; }
// only this page may call the API (blocks other sites from spending your keys through your browser)
function sameOrigin(req) { const o = req.headers.origin; return !o || o === `http://localhost:${PORT}` || o === `http://127.0.0.1:${PORT}`; }
const send = (res, code, data) => { res.writeHead(code, { 'content-type': 'application/json', 'cache-control': 'no-store' }); res.end(JSON.stringify(data)); };

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://x'), path = decodeURIComponent(url.pathname);
    if (path.startsWith('/api/')) {
      if (!sameOrigin(req)) return send(res, 403, { error: 'Cross-origin requests are not allowed' });
      // ---- keys: save / remove / which providers are ready (never returns a key)
      if (path === '/api/keys' && req.method === 'GET') return send(res, 200, await vault.status());
      if (path === '/api/keys' && req.method === 'POST') { const b = await body(req, 4000); if (b.key) await vault.set(b.provider, b.key); else await vault.remove(b.provider); return send(res, 200, await vault.status()); }
      // ---- one model turn for one nation
      if (path === '/api/turn' && req.method === 'POST') return send(res, 200, await runner.turn(await body(req, 600000)));
      // ---- end-of-match reflection: the model writes its own lesson (charged to the same nation budget)
      if (path === '/api/reflect' && req.method === 'POST') {
        const b = await body(req, 200000);
        const out = await runner.turn({ ...b, system: 'You just finished a match of an AI-only medieval strategy game. Write the lesson you want to remember for your next match: what worked, what failed, which mistakes to avoid, what to do differently. Plain text, at most 600 characters, no preamble.', user: b.user });
        return send(res, 200, out.text ? { text: String(out.text).slice(0, 900), costUSD: out.costUSD } : out);
      }
      // ---- league, lessons and match records
      if (path === '/api/briefing' && req.method === 'POST') { const b = await body(req, 20000); return send(res, 200, await league.briefing((b.models || []).map(m => profileId(m.provider, m.model)))); }
      if (path === '/api/league' && req.method === 'GET') return send(res, 200, await league.table());
      if (path === '/api/matches' && req.method === 'GET') return send(res, 200, await league.list());
      if (path === '/api/matches' && req.method === 'POST') { const m = await body(req, 8e6); m.players?.forEach(p => { p.profile = p.provider && p.model ? profileId(p.provider, p.model) : null; }); return send(res, 200, await league.finish(m)); }
      if (path.startsWith('/api/matches/') && req.method === 'GET') { const m = await league.get(path.slice(13)); return m ? send(res, 200, m) : send(res, 404, { error: 'No such match' }); }
      // ---- AI Analyst on the analytics screen (one call, provider key from the vault)
      if (path === '/api/llm' && req.method === 'POST') {
        const b = await body(req, 400000);
        if (!PROVIDER_IDS.includes(b.provider)) return send(res, 400, { error: 'Unsupported provider' });
        const out = await callModel({ provider: b.provider, model: b.model, key: await vault.key(b.provider), system: b.system, user: b.user, maxOutput: MAX_OUTPUT });
        return send(res, 200, { text: out.text, model: out.model, usage: out.usage || { in: estimateTokens(b.system) + estimateTokens(b.user), out: estimateTokens(out.text), estimated: true } });
      }
      // ---- cross-match analytics records (unchanged format)
      if (path === '/api/analytics') {
        const cur = await db.read('analytics.json', { matches: [], records: [] });
        if (req.method === 'POST') {
          const add = await body(req, 4e6);
          if (add.match) cur.matches = [add.match, ...cur.matches].slice(0, 200);
          if (Array.isArray(add.records)) cur.records = [...add.records, ...cur.records].slice(0, 5000);
          await db.write('analytics.json', cur);
          return send(res, 200, { ok: true, matches: cur.matches.length, records: cur.records.length });
        }
        return send(res, 200, cur);
      }
      return send(res, 404, { error: 'Unknown API route' });
    }
    // ---- static files
    let p = path === '/' ? '/index.html' : path;
    if (PRIVATE.test(p)) { res.writeHead(404); return res.end('Not found'); }
    const file = normalize(join(ROOT, p));
    if (!file.startsWith(normalize(ROOT + sep))) { res.writeHead(403); return res.end(); }
    const info = await stat(file).catch(() => null);
    if (!info || !info.isFile()) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream', 'cache-control': 'no-cache' });
    res.end(await readFile(file));
  } catch (err) {
    send(res, err.status || 500, { error: String(err.message || err).slice(0, 300) });
  }
});
server.listen(PORT, () => console.log(`Age of AI: Dominion → http://localhost:${PORT}`));
