// Cross-match memory per model (provider/model): Elo, record, spend, and lessons from its own past matches,
// plus the list of finished matches. Stored in data/profiles.json and data/matches.json.
export const ELO_START = 1200, LESSONS_KEPT = 12;
export const profileId = (provider, model) => `${provider}/${model}`.slice(0, 160);

export class League {
  constructor(db) { this.db = db; this.profiles = null; this.matches = null; }
  async load() {
    if (!this.profiles) this.profiles = await this.db.read('profiles.json', {});
    if (!this.matches) this.matches = await this.db.read('matches.json', []);
  }
  profile(id) { return this.profiles[id] ||= { id, elo: ELO_START, games: 0, wins: 0, losses: 0, draws: 0, tokens: 0, cost: 0, lessons: [] }; }
  // lessons for the next match of each model, plus its record against the other models in it
  async briefing(ids) {
    await this.load();
    return Object.fromEntries(ids.map(id => {
      const p = this.profiles[id], vs = {};
      for (const m of this.matches) {
        const me = m.players.find(x => x.profile === id); if (!me) continue;
        for (const o of m.players) if (o.profile !== id && ids.includes(o.profile)) { const r = vs[o.profile] ||= { wins: 0, losses: 0 }; if (me.placement < o.placement) r.wins++; else if (me.placement > o.placement) r.losses++; }
      }
      return [id, { elo: Math.round(p?.elo ?? ELO_START), games: p?.games || 0, wins: p?.wins || 0, lessons: (p?.lessons || []).slice(-4).map(l => l.text), recordVs: vs }];
    }));
  }
  // m: {id, at, duration, setup, players:[{nation, name, profile, provider, model, placement, won, stats, lesson}]}
  async finish(m) {
    await this.load();
    if (this.matches.some(x => x.id === m.id)) return { duplicate: true };
    const ps = m.players.filter(p => p.profile);
    // multiplayer Elo: every pair is a game decided by placement, K scaled by the number of opponents
    const before = Object.fromEntries(ps.map(p => [p.profile, this.profile(p.profile).elo])), delta = {};
    for (const a of ps) for (const b of ps) {
      if (a === b || a.profile === b.profile) continue;
      const ea = 1 / (1 + 10 ** ((before[b.profile] - before[a.profile]) / 400)), sa = a.placement < b.placement ? 1 : a.placement > b.placement ? 0 : 0.5;
      delta[a.profile] = (delta[a.profile] || 0) + 32 * (sa - ea) / Math.max(1, ps.length - 1);
    }
    for (const p of ps) {
      const pr = this.profile(p.profile);
      pr.elo += delta[p.profile] || 0; pr.games++;
      if (p.won) pr.wins++; else if (m.draw) pr.draws++; else pr.losses++;
      pr.tokens += p.stats?.tokens || 0; pr.cost += p.stats?.cost || 0;
      if (p.lesson) { pr.lessons.push({ match: m.id, at: m.at, result: p.won ? 'win' : m.draw ? 'draw' : 'loss', text: String(p.lesson).slice(0, 900) }); pr.lessons = pr.lessons.slice(-LESSONS_KEPT); }
      p.eloAfter = Math.round(pr.elo); p.eloChange = Math.round(delta[p.profile] || 0);
    }
    this.matches.unshift(m); this.matches = this.matches.slice(0, 300);
    await this.db.write('profiles.json', this.profiles); await this.db.write('matches.json', this.matches);
    return { ok: true, players: ps.map(p => ({ profile: p.profile, elo: p.eloAfter, change: p.eloChange })) };
  }
  async table() { await this.load(); return Object.values(this.profiles).sort((a, b) => b.elo - a.elo).map(p => ({ ...p, elo: Math.round(p.elo), lessons: p.lessons.length })); }
  async list() { await this.load(); return this.matches.map(({ report, ...m }) => m); }
  async get(id) { await this.load(); return this.matches.find(m => m.id === id) || null; }
}
