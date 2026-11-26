// Main menu: battle setup, API keys and models, codex.
import { AI, AI_KEYS, CIVS, PLAYER_COLORS, MAP_TYPES, PROVIDERS, UNITS, BUILDINGS, GOVERNMENTS, DOCTRINES, DEPARTMENTS, AGES, RITES } from '../config.js';
import { listReplays, deleteReplay, importReplay, downloadJSON } from '../replay.js';
import { loadPrices, savePrices } from '../records.js';
import { DEFAULT_PRICES } from '../analytics.js';
const fmtMin = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const escH = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const $ = s => document.querySelector(s);
const el = (tag, attrs = {}, html = '') => { const e = document.createElement(tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (html) e.innerHTML = html; return e; };
const LS = 'aoai-dominion';
const load = () => { try { return JSON.parse(localStorage.getItem(LS) || '{}'); } catch { return {}; } };
const save = d => { try { localStorage.setItem(LS, JSON.stringify(d)); } catch { /* private mode */ } };
const MAP_SW = { continental: 'linear-gradient(90deg,#2a5a8a,#5a8a3c 30%,#6a9a46 60%,#2a5a8a)', steppe: 'linear-gradient(90deg,#a89a56,#8aa04a,#b0a05a)', highlands: 'linear-gradient(90deg,#6a7a4a,#8a8070,#e8ecef 70%,#7a8a5a)', rivers: 'repeating-linear-gradient(90deg,#5a8a3c 0 22px,#3a7ab0 22px 28px)', forest: 'linear-gradient(90deg,#2c5530,#3c6a36,#2c5530)' };

export class Menu {
  constructor(onStart, onReplay) {
    this.onStart = onStart; this.onReplay = onReplay;
    const saved = load();
    this.keyStatus = {};
    this.models = saved.models || {};
    this.setup = saved.setup || null;
    this.mapType = this.setup?.mapType || 'continental';
    this.players = this.setup?.players || this.defaultPlayers(4);
    this.bind();
    this.renderMaps(); this.renderPlayers(); this.renderKeys(); this.renderCodex(); this.renderReplays();
    $('#opt-seed').value = (Math.random() * 1e6) | 0;
    if (this.setup) for (const [id, k] of [['#opt-budget', 'budget'], ['#opt-smart', 'smart'], ['#opt-defeat', 'defeat'], ['#opt-llm', 'llmInterval'], ['#opt-victory', 'victory'], ['#opt-size', 'size'], ['#opt-mode', 'mode'], ['#opt-res', 'resources'], ['#opt-peace', 'peace'], ['#opt-speed', 'speed']]) if (this.setup[k] != null) $(id).value = this.setup[k];
    this.refreshKeys();
  }
  defaultPlayers(n) { return AI_KEYS.slice(0, n).map((k, i) => ({ ai: k, civ: AI[k].civ, color: i, team: i % 2 })); }
  show(which = 'home') {
    $('#menu').classList.remove('hidden');
    for (const p of ['home', 'setup', 'keys', 'codex', 'replays', 'league']) $('#menu-' + p).classList.toggle('hidden', p !== which);
    if (which === 'replays') this.renderReplays();
    if (which === 'league') this.renderLeague();
    if (which === 'keys' || which === 'setup') this.refreshKeys();
  }
  hide() { $('#menu').classList.add('hidden'); }
  bind() {
    document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => this.show(b.dataset.go));
    $('#reseed').onclick = () => { $('#opt-seed').value = (Math.random() * 1e6) | 0; };
    $('#addp').onclick = () => { if (this.players.length >= 8) return; const used = new Set(this.players.map(p => p.ai)); const k = AI_KEYS.find(a => !used.has(a)) || AI_KEYS[this.players.length % 8]; const usedC = new Set(this.players.map(p => p.color)); this.players.push({ ai: k, civ: AI[k].civ, color: [...Array(8).keys()].find(c => !usedC.has(c)), team: this.players.length % 2 }); this.renderPlayers(); };
    $('#all8').onclick = () => { this.players = this.defaultPlayers(8); this.renderPlayers(); };
    $('#duel').onclick = () => { this.players = [{ ai: 'claude', civ: AI.claude.civ, color: 0, team: 0 }, { ai: 'chatgpt', civ: AI.chatgpt.civ, color: 1, team: 1 }]; $('#opt-size').value = '256'; this.renderPlayers(); };
    $('#opt-mode').onchange = () => this.renderPlayers();
    $('#start').onclick = () => this.start();
    $('#quick8').onclick = () => { this.players = this.defaultPlayers(8); this.mapType = 'continental'; $('#opt-size').value = '512'; $('#opt-mode').value = 'ffa'; this.renderPlayers(); this.renderMaps(); this.start(); };
    $('#lg-refresh').onclick = () => this.renderLeague();
  }
  persist() { save({ models: this.models, setup: this.setup }); }
  // which providers have a key on the server (the keys themselves never come back)
  refreshKeys() { return fetch('/api/keys').then(r => r.json()).then(st => { this.keyStatus = st; this.renderBadges(); this.renderPlayers(); }).catch(() => {}); }
  async saveKey(provider, key) {
    const r = await fetch('/api/keys', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ provider, key }) });
    const d = await r.json(); if (!r.ok) throw new Error(d.error || 'Could not save the key');
    this.keyStatus = d; this.renderBadges(); this.renderPlayers();
  }
  seat(p) { const a = AI[p.ai]; return { provider: this.models[p.ai + ':p'] || a.provider, model: this.models[p.ai] || a.model }; }
  renderMaps() {
    const box = $('#map-types'); box.innerHTML = '';
    for (const [k, m] of Object.entries(MAP_TYPES)) {
      const d = el('div', { class: 'map-card' + (k === this.mapType ? ' on' : '') }, `<div class="swatch" style="background:${MAP_SW[k]}"></div><b>${m.name}</b><span>${m.desc}</span>`);
      d.onclick = () => { this.mapType = k; this.renderMaps(); };
      box.appendChild(d);
    }
  }
  renderPlayers() {
    const box = $('#players'); box.innerHTML = '';
    const teams = $('#opt-mode').value === 'teams';
    $('#pcount').textContent = `· ${this.players.length} / 8`;
    this.players.forEach((p, i) => {
      const prof = AI[p.ai];
      const row = el('div', { class: 'prow' });
      const sw = el('div', { class: 'sw', title: 'Change colour', style: `background:${PLAYER_COLORS[p.color].hex}` });
      sw.onclick = () => { const used = new Set(this.players.map(q => q.color)); let c = p.color; do { c = (c + 1) % 8; } while (used.has(c) && c !== p.color); p.color = c; this.renderPlayers(); };
      const ai = el('select', { title: 'Seat: name and default model' }); for (const k of AI_KEYS) ai.appendChild(el('option', { value: k, ...(k === p.ai ? { selected: '' } : {}) }, AI[k].name));
      ai.onchange = () => { p.ai = ai.value; p.civ = AI[p.ai].civ; this.renderPlayers(); };
      const civ = el('select'); civ.appendChild(el('option', { value: 'random' }, '🎲 Random nation'));
      for (const [k, c] of Object.entries(CIVS)) civ.appendChild(el('option', { value: k, ...(k === p.civ ? { selected: '' } : {}) }, `${c.name} (${c.kind})`));
      civ.onchange = () => { p.civ = civ.value; this.renderPlayers(); };
      const team = el('select', { class: 'teamsel' }); for (let t = 0; t < 4; t++) team.appendChild(el('option', { value: t, ...(t === p.team ? { selected: '' } : {}) }, `Team ${t + 1}`));
      team.onchange = () => { p.team = +team.value; };
      if (!teams) team.disabled = true;
      const st = this.seat(p), ready = !!this.keyStatus[st.provider];
      const live = el('span', { class: 'live' + (ready ? '' : ' missing'), title: ready ? 'This model rules the nation' : `No ${PROVIDERS[st.provider]} key saved: add it under AI Keys & Models` }, `🧠 ${escH(st.model)}${ready ? '' : ' · no key'}`);
      void prof;
      const x = el('button', { class: 'x', title: 'Remove' }, '✕'); x.onclick = () => { if (this.players.length > 2) { this.players.splice(i, 1); this.renderPlayers(); } };
      row.append(sw, ai, civ, team, live, x);
      const C = CIVS[p.civ];
      row.appendChild(el('div', { class: 'civd' }, C ? `<b>${C.name}</b>: ${C.desc}` : 'A random nation is drawn at the start.'));
      box.appendChild(row);
    });
  }
  renderKeys() {
    const box = $('#keys'); box.innerHTML = '';
    for (const [k, name] of Object.entries(PROVIDERS)) {
      const row = el('div', { class: 'krow' });
      row.appendChild(el('div', {}, `<b>${name}</b>`));
      const inp = el('input', { type: 'password', placeholder: 'Paste a key and press Save', autocomplete: 'off' });
      const saveB = el('button', { class: 'btn small' }, 'Save'), del = el('button', { class: 'btn ghost small', title: 'Remove the saved key' }, 'Remove');
      saveB.onclick = async () => { if (!inp.value.trim()) return; saveB.disabled = true; try { await this.saveKey(k, inp.value.trim()); inp.value = ''; } catch (e) { alert(e.message); } saveB.disabled = false; };
      del.onclick = async () => { try { await this.saveKey(k, ''); } catch (e) { alert(e.message); } };
      row.append(inp, el('span', { class: 'badge', 'data-badge': k }), saveB, del);
      box.appendChild(row);
    }
    this.renderBadges();
    const mb = $('#models'); mb.innerHTML = '';
    for (const k of AI_KEYS) {
      const a = AI[k], row = el('div', { class: 'mrow' });
      row.appendChild(el('b', {}, a.name));
      const prov = el('select'); for (const [pk, pn] of Object.entries(PROVIDERS)) prov.appendChild(el('option', { value: pk, ...((this.models[k + ':p'] || a.provider) === pk ? { selected: '' } : {}) }, pn));
      prov.onchange = () => { this.models[k + ':p'] = prov.value; this.persist(); };
      const mi = el('input', { type: 'text', value: this.models[k] || a.model });
      // price per million tokens (input / output), used by the analytics to show cost
      const prices = loadPrices(), cur = () => this.models[k] || a.model;
      const pin = el('input', { type: 'number', class: 'price', step: '0.01', min: '0', title: '$ per million input tokens', placeholder: '$ in' }), pout = el('input', { type: 'number', class: 'price', step: '0.01', min: '0', title: '$ per million output tokens', placeholder: '$ out' });
      const fill = () => { const pr = loadPrices()[cur()] || DEFAULT_PRICES[cur()]; pin.value = pr ? pr[0] : ''; pout.value = pr ? pr[1] : ''; };
      const store = () => { const all = loadPrices(); if (pin.value !== '' && pout.value !== '') all[cur()] = [+pin.value, +pout.value]; else delete all[cur()]; savePrices(all); };
      pin.oninput = pout.oninput = store; fill(); void prices;
      mi.oninput = () => { this.models[k] = mi.value.trim(); this.persist(); fill(); };
      row.append(prov, mi, pin, pout); mb.appendChild(row);
    }
  }
  renderBadges() { document.querySelectorAll('[data-badge]').forEach(b => { const st = this.keyStatus[b.dataset.badge]; b.className = 'badge' + (st ? ' ok' : ''); b.textContent = st === 'saved' ? 'key saved' : st === 'env' ? 'env key' : 'no key'; }); }
  // ------------------------------------------------------------ league: Elo, record, spend and lessons per model; finished matches
  async renderLeague() {
    const [table, matches] = await Promise.all([fetch('/api/league').then(r => r.json()).catch(() => []), fetch('/api/matches').then(r => r.json()).catch(() => [])]);
    $('#league-table').innerHTML = table.length ? `<table class="ladder"><tr><th>#</th><th>Model</th><th>Elo</th><th>Games</th><th>W</th><th>L</th><th>Win %</th><th>Tokens</th><th>Spent</th><th>Lessons</th></tr>${table.map((p, i) => `<tr><td>${i + 1}</td><td><b>${escH(p.id)}</b></td><td>${p.elo}</td><td>${p.games}</td><td>${p.wins}</td><td>${p.losses}</td><td>${p.games ? Math.round(p.wins / p.games * 100) : 0}%</td><td>${(p.tokens / 1000).toFixed(0)}k</td><td>$${(p.cost || 0).toFixed(2)}</td><td>${p.lessons}</td></tr>`).join('')}</table>` : '<p class="hint">No finished matches yet. Every model starts at 1200.</p>';
    $('#league-matches').innerHTML = matches.length ? matches.slice(0, 60).map(m => `<div class="rep-row"><b>${new Date(m.at).toLocaleString()}</b> · ${escH(m.map)} · ${m.minutes} min · ${m.over?.how ? escH(m.over.how) + ' · ' : ''}${[...m.players].sort((a, b) => a.placement - b.placement).map(p => `${p.placement}. ${escH(p.name)} <small>${escH(p.model)} ${p.eloChange >= 0 ? '+' : ''}${p.eloChange ?? ''} · $${(p.stats?.cost || 0).toFixed(2)} · ${p.stats?.accepted || 0}✓/${p.stats?.rejected || 0}✗</small>`).join(' · ')} <button class="btn ghost small" data-report="${escH(m.id)}">Report JSON</button></div>`).join('') : '<p class="hint">Finished matches appear here.</p>';
    document.querySelectorAll('[data-report]').forEach(b => b.onclick = async () => { const m = await fetch('/api/matches/' + encodeURIComponent(b.dataset.report)).then(r => r.json()); downloadJSON(m.report || m, `dominion-report-${b.dataset.report}.json`); });
  }
  renderCodex() {
    const box = $('#codex');
    const t = rows => `<table>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
    const cost = c => Object.entries(c).map(([r, v]) => `${v} ${r}`).join(', ');
    box.innerHTML = [
      `<div class="cx"><h4>How a battle works</h4><p class="hint">Every nation is played by an AI. Villagers gather food, wood, stone, gold and iron, build towns and feed everyone. Ages are a pyramid: each new age needs two different buildings from the age before. Armies march in formation, fight with flanking, charges, high ground and morale, and can rout. Fallen soldiers may survive as wounded and walk to an infirmary or hospital to heal. Under total conquest a nation falls only when every building and every person it has is destroyed; once its last Town Center and Castle are gone its remnants are revealed and hunted. With the faster rule, losing all Town Centers and Castles is enough. Villagers repair damaged buildings and rebuild destroyed ones on their ruins. Last nation (or team) standing wins, or a Wonder that stands for 15 minutes, or the best score when the optional time limit runs out.</p></div>`,
      `<div class="cx"><h4>Ages</h4>${t(AGES.map(a => [a.name, a.cost ? `${cost(a.cost)} · needs ${a.need} of: ${a.from.join(', ').replaceAll('_', ' ')}` : 'start']))}</div>`,
      `<div class="cx"><h4>Nations</h4>${t(Object.values(CIVS).map(c => [`${c.name}<br><small>${c.kind}</small>`, c.desc]))}</div>`,
      `<div class="cx"><h4>Units · population</h4>${t(Object.values(UNITS).map(u => [u.name, `${u.pop} pop · ${u.hp} hp · ${u.atk} atk · ${cost(u.cost)}`]))}</div>`,
      `<div class="cx"><h4>Buildings</h4>${t(Object.values(BUILDINGS).map(b => [b.name, `Age ${b.age} · ${cost(b.cost)}${b.requires ? ' · needs ' + b.requires.join(', ').replaceAll('_', ' ') : ''}`]))}</div>`,
      `<div class="cx"><h4>Governments</h4>${t(Object.values(GOVERNMENTS).map(g => [g.name, `Age ${g.age} · ${g.desc}`]))}</div>`,
      `<div class="cx"><h4>Ministries (Council Hall)</h4>${t(Object.values(DEPARTMENTS).map(d => [d.name, Object.entries(d.fx).map(([k, v]) => `${k} ${v > 0 ? '+' : ''}${v}`).join(', ') + ' per level']))}</div>`,
      `<div class="cx"><h4>Invented religions</h4>${t(Object.values(DOCTRINES).map(d => [d.name, `${d.deity}. ${d.desc}`]))}<p class="hint">Rites: ${Object.values(RITES).map(r => `${r.name} (${r.faith} faith)`).join(', ')}.</p></div>`,
    ].join('');
  }
  // ------------------------------------------------------------ replays
  renderReplays() {
    const box = $('#replays'); if (!box) return;
    const list = listReplays();
    box.innerHTML = list.length ? '' : '<p class="hint">No replays yet. Watch a battle; it is saved when it ends or when you return to the menu.</p>';
    for (const r of list) {
      const s = r.summary || {};
      const row = el('div', { class: 'reprow' }, `<div><b>${(s.players || []).map(p => `<span style="color:${p.color}">${escH(p.name)}</span>`).join(' · ')}</b>
        <div class="hint">${new Date(r.date).toLocaleString()} · ${escH(s.map || '')} ${s.size || ''} · ${fmtMin(s.time || 0)} · ${s.winners?.length ? '🏆 ' + escH(s.winners.join(' & ')) + ' (' + escH(s.how) + ')' : escH(s.how || 'unfinished')}</div></div>`);
      const watch = el('button', { class: 'btn primary small' }, '▶ Watch'); watch.onclick = () => this.onReplay(r);
      const dl = el('button', { class: 'btn small' }, '💾'); dl.title = 'Download file'; dl.onclick = () => downloadJSON(r, `dominion-replay-${r.setup.seed}.json`);
      const del = el('button', { class: 'btn ghost small' }, '✕'); del.title = 'Delete'; del.onclick = () => { deleteReplay(r.id); this.renderReplays(); };
      const acts = el('div', { class: 'acts' }); acts.append(watch, dl, del); row.appendChild(acts);
      box.appendChild(row);
    }
    const f = $('#rep-file');
    if (f && !f.onchange) f.onchange = () => { const file = f.files[0]; if (!file) return; file.text().then(t => { try { importReplay(t); this.renderReplays(); } catch (e) { alert('Could not open this replay: ' + e.message); } f.value = ''; }); };
  }

  start() {
    const mode = $('#opt-mode').value, civKeys = Object.keys(CIVS);
    const seed = (+$('#opt-seed').value || (Math.random() * 1e6) | 0) >>> 0;
    const players = this.players.map((p, i) => {
      const prof = AI[p.ai];
      const civ = p.civ === 'random' ? civKeys[(seed + i * 7) % civKeys.length] : p.civ;
      const dup = this.players.filter((q, j) => j < i && q.ai === p.ai).length;
      const saved = this.models[p.ai + ':p'], provider = PROVIDERS[saved] ? saved : prof.provider;
      return { ai: p.ai, name: prof.name + (dup ? ' ' + ['II', 'III', 'IV', 'V'][dup - 1] : ''), civ, color: PLAYER_COLORS[p.color].hex, team: mode === 'teams' ? p.team : null,
        llm: { enabled: true, provider, model: this.models[p.ai] || prof.model, interval: +$('#opt-llm').value || 90, smart: $('#opt-smart').value !== 'fixed', budget: +$('#opt-budget').value || 1 } };
    });
    const missing = [...new Set(players.filter(p => !this.keyStatus[p.llm.provider]).map(p => PROVIDERS[p.llm.provider]))];
    const err = $('#start-error');
    if (missing.length) { err.textContent = `Every nation is ruled by a real model. Save a key for: ${missing.join(', ')} (AI Keys & Models), or pick other models.`; err.classList.remove('hidden'); return; }
    err.classList.add('hidden');
    this.setup = { mapType: this.mapType, budget: $('#opt-budget').value, smart: $('#opt-smart').value, defeat: $('#opt-defeat').value, llmInterval: $('#opt-llm').value, victory: $('#opt-victory').value, size: $('#opt-size').value, mode, resources: $('#opt-res').value, peace: $('#opt-peace').value, speed: $('#opt-speed').value, players: this.players };
    this.persist();
    const vic = $('#opt-victory').value;
    this.onStart({ seed, defeat: $('#opt-defeat').value, victory: vic === 'conquest' ? 'conquest' : 'wonder', timeLimit: vic === 'wonder180' ? 180 : vic === 'wonder120' ? 120 : 0, size: +$('#opt-size').value, mapType: this.mapType, mapName: MAP_TYPES[this.mapType].name, players, teams: mode === 'teams', resources: $('#opt-res').value, peace: +$('#opt-peace').value, speed: +$('#opt-speed').value });
  }
}
