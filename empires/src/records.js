// Cross-match records for the regression: one row per nation per finished match, kept by the local server in
// data/analytics.json (GET/POST /api/analytics).
export function addRecords(rows, match = null) {
  if (!rows?.length) return;
  fetch('/api/analytics', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ records: rows, match }) }).catch(() => {});
}
export async function fetchRecords() {
  try { const r = await fetch('/api/analytics'); return r.ok ? (await r.json()).records || [] : []; } catch { return []; }
}
// prices per model ($ per million tokens) the user set on the analytics screen
const PLS = 'aoai-prices';
export function loadPrices() { try { return JSON.parse(localStorage.getItem(PLS) || '{}'); } catch { return {}; } }
export function savePrices(p) { try { localStorage.setItem(PLS, JSON.stringify(p)); } catch { /* ignore */ } }
