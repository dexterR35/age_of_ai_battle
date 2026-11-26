// Learning across matches. Before a match each model gets a briefing (its Elo, record against the other models
// present, and its last lessons). After a match every model gets a lesson built from what actually happened
// (result, timing, economy, orders the rules refused, graded decisions, how it fell) plus its own written
// reflection, and the match report goes to the league on the server.
import { AGES } from './config.js';

const tokens = p => (p.llm.log || []).reduce((a, c) => a + (c.in || 0) + (c.cached || 0) + (c.cacheWrite || 0) + (c.out || 0), 0);
const cost = p => (p.llm.log || []).reduce((a, c) => a + (c.cost || 0), 0);

// 1 = winner; the rest by survival time, then score
export function ranking(g) {
  const main = g.players.filter(p => !p.rebel), win = new Set(g.over?.winners || []);
  const order = [...main].sort((a, b) => (win.has(b.id) - win.has(a.id)) || (b.alive - a.alive) || ((b.eliminatedAt || 1e9) - (a.eliminatedAt || 1e9)) || (b.score() - a.score()));
  return Object.fromEntries(order.map((p, i) => [p.id, i + 1]));
}

export async function briefing(players) {
  const models = players.filter(p => p.llm?.enabled).map(p => ({ provider: p.llm.provider, model: p.llm.model }));
  if (!models.length) return {};
  try { const r = await fetch('/api/briefing', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ models }) }); return r.ok ? await r.json() : {}; } catch { return {}; }
}

// the facts of one nation's match, written for its model to read next time
export function lessonFor(g, p, rank) {
  const s = p.stats, n = g.players.filter(q => !q.rebel).length, won = (g.over?.winners || []).includes(p.id);
  const min = t => `${Math.round(t / 60)}m`, lines = [];
  lines.push(`${won ? 'WON' : `Placed ${rank}/${n}`}${g.over?.how ? ` (${g.over.how})` : ''} after ${min(g.time)} on ${g.setup.mapName || g.setup.mapType}; reached the ${AGES[p.age - 1].name}${p.alive ? '' : `, eliminated at ${min(p.eliminatedAt)}`}.`);
  lines.push(`Kills ${s.kills}, losses ${s.losses}, buildings lost ${s.lost}, techs ${p.techs.size}, peak villagers ${Math.max(0, ...(s.timeline || []).map(t => t.vil || 0))}.`);
  const camps = s.campaigns || [];
  if (camps.length) lines.push(`Attacks: ${camps.length} (${camps.filter(c => c.result === 'victory').length} won, ${camps.filter(c => c.result === 'destroyed').length} destroyed). First attack at ${min(camps[0].t0)}.`);
  else lines.push('Never launched an attack.');
  if (s.starveSecs > 60 || (s.timeline || []).some(t => t.happy < 30)) lines.push('Suffered famine or very low happiness: feed people and keep taxes moderate.');
  const rej = s.rejections || [];
  if (rej.length) {
    const why = {}; for (const r of rej) { const k = r.reason.replace(/\d+/g, '#'); why[k] = (why[k] || 0) + 1; }
    lines.push(`Orders refused by the rules: ${rej.length} (accepted ${s.accepted || 0}). Most common: ${Object.entries(why).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, c]) => `${k} ×${c}`).join('; ')}.`);
  }
  const graded = (s.decisions || []).filter(d => d.grade);
  if (graded.length) {
    const best = [...graded].sort((a, b) => b.value - a.value)[0], worst = [...graded].sort((a, b) => a.value - b.value)[0];
    lines.push(`Best decision: ${best.text} (${best.grade}). Worst: ${worst.text} (${worst.grade}).`);
  }
  const killers = Object.entries(p.attackedBy || {}).sort((a, b) => b[1] - a[1]).map(([id]) => g.players[id]?.name).filter(Boolean);
  if (!p.alive && killers.length) lines.push(`Fell to attacks from ${killers.slice(0, 2).join(' and ')}.`);
  if (!Object.keys(p.knows).length) lines.push('Never scouted a rival: scout early, attacks need a scouted target.');
  return lines.join(' ');
}

// full match report (no keys): who played which model, stats, cost, timeline, decisions with grades, refused orders
export function reportFor(g) {
  const rank = ranking(g);
  return {
    version: 2, id: g.matchId, at: new Date().toISOString(), minutes: Math.round(g.time / 60), seed: g.seed,
    setup: { map: g.setup.mapType, size: g.setup.size, victory: g.setup.victory, defeat: g.setup.defeat },
    over: g.over ? { how: g.over.how || null, winners: g.over.winners.map(i => g.players[i].name) } : null,
    players: g.players.filter(p => !p.rebel).map(p => ({
      nation: p.id, name: p.name, civ: p.civKey, provider: p.cfg.llm?.provider, model: p.cfg.llm?.model, placement: rank[p.id], alive: p.alive,
      stats: { score: p.score(), kills: p.stats.kills, losses: p.stats.losses, techs: p.techs.size, age: p.age, gathered: p.stats.gathered, turns: p.llm.log?.length || 0, errors: p.llm.errors || 0, accepted: p.stats.accepted || 0, rejected: p.stats.rejected || 0, tokens: tokens(p), cost: +cost(p).toFixed(4) },
      timeline: p.stats.timeline, rejections: p.stats.rejections || [],
      decisions: (p.stats.decisions || []).map(d => ({ t: Math.round(d.t), kind: d.kind, text: d.text, source: d.source, grade: d.grade || null })),
      orders: (p.llm.history || []).map(h => ({ t: Math.round(h.t), reason: h.d.reason, plan: h.d.plan, council: h.d.council, results: h.results })),
    })),
    events: g.events.slice(0, 200).map(e => ({ t: Math.round(e.t), kind: e.kind, text: e.text })),
  };
}

// at the end of a match: each model reflects (if its budget allows), lessons are stored, Elo is updated
export async function finishMatch(g, director) {
  if (!g.matchId || g.finishing) return null; g.finishing = true;
  const rank = ranking(g), report = reportFor(g), won = new Set(g.over?.winners || []);
  const players = await Promise.all(g.players.filter(p => !p.rebel && p.cfg.llm?.enabled).map(async p => {
    const facts = lessonFor(g, p, rank[p.id]), cfg = p.cfg.llm;
    let reflection = '';
    try {
      const r = await fetch('/api/reflect', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ match: g.matchId, nation: p.id, provider: cfg.provider, model: cfg.model, budget: cfg.budget, price: director?.price(cfg.model), user: JSON.stringify({ whatHappened: facts, yourLastPlan: p.llm.last?.plan || null, yourPreviousLessons: cfg.lessons || [] }) }) });
      const d = await r.json(); if (d.text) { reflection = d.text.trim(); (p.llm.log ||= []).push({ t: Math.round(g.time), ok: true, why: 'end-of-match reflection', cost: d.costUSD || 0, model: cfg.model }); }
    } catch { /* the facts alone still make a lesson */ }
    return { nation: p.id, name: p.name, provider: cfg.provider, model: cfg.model, placement: rank[p.id], won: won.has(p.id), stats: report.players.find(x => x.nation === p.id).stats, lesson: reflection ? `${facts} My reflection: ${reflection}` : facts };
  }));
  try {
    const r = await fetch('/api/matches', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id: g.matchId, at: report.at, minutes: report.minutes, map: report.setup.map, over: report.over, draw: !g.over || !g.over.winners.length, players, report }) });
    return await r.json();
  } catch { return null; }
}
