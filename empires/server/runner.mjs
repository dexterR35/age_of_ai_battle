// Model turns for every nation, metered per match and nation. The browser runs the simulation and sends the
// nation's own observation; this side picks the provider key from the vault, reserves the worst-case cost against
// the nation's budget before calling, and charges the real usage afterwards (or the reservation when the provider
// fails or does not report usage). Keys never leave the server.
import { callModel, costUSD, estimateTokens, PROVIDER_IDS } from './providers.mjs';

export const MAX_OUTPUT = 4000;

export class Runner {
  constructor(vault, db, fetcher = fetch) { this.vault = vault; this.db = db; this.fetcher = fetcher; this.ledger = new Map(); }
  entry(match, nation) {
    const k = `${match}:${nation}`;
    if (!this.ledger.has(k)) this.ledger.set(k, { spent: 0, calls: 0, errors: 0, in: 0, out: 0 });
    return this.ledger.get(k);
  }
  async turn(body) {
    const { match, nation, provider, model, system, user } = body;
    if (typeof match !== 'string' || !/^[\w-]{4,64}$/.test(match) || !Number.isInteger(nation) || nation < 0 || nation > 63) throw new Error('Bad turn request');
    if (!PROVIDER_IDS.includes(provider)) throw new Error('Unsupported provider');
    if (!model || typeof model !== 'string' || model.length > 120) throw new Error('Every nation needs a model id');
    const budget = Number(body.budget), price = { in: Math.max(0, Number(body.price?.in) || 3), out: Math.max(0, Number(body.price?.out) || 15) };
    if (!(budget > 0)) throw new Error('Every nation needs a budget above $0');
    const e = this.entry(match, nation);
    // reserve the worst case: the whole prompt uncached plus the full output allowance
    const reserve = costUSD({ in: estimateTokens(system) + estimateTokens(user), out: MAX_OUTPUT }, price);
    if (e.spent + reserve > budget) return { budget: true, spentUSD: e.spent, reserveUSD: reserve };
    const key = await this.vault.key(provider);
    if (!key) throw new Error(`No API key saved for ${provider}. Add it under AI Keys & Models.`);
    e.calls++;
    let out;
    try {
      out = await callModel({ provider, model, key, system, user, maxOutput: MAX_OUTPUT }, this.fetcher);
    } catch (err) {
      // a failed or timed-out call may still have been billed: charge the reservation, never replay it
      e.errors++; e.spent += reserve;
      return { error: String(err.message || err).replace(key, '***').slice(0, 240), usage: { estimated: true }, costUSD: reserve, spentUSD: e.spent };
    }
    const usage = out.usage || { in: estimateTokens(system) + estimateTokens(user), out: MAX_OUTPUT, estimated: true };
    const cost = out.usage ? costUSD(usage, price) : reserve;
    e.spent += cost; e.in += (usage.in || 0) + (usage.cached || 0); e.out += usage.out || 0;
    return { text: out.text, model: out.model, usage, costUSD: cost, spentUSD: e.spent };
  }
}
