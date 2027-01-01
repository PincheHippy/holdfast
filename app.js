(() => {
'use strict';
const N = window.Android || null;
const KEY = 'holdfast.v1';
const $ = s => document.querySelector(s);
const view = $('#view'), player = $('#player');

/* ---------------- dates ---------------- */
const pad = n => String(n).padStart(2, '0');
const dkey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (k, n) => { const d = parseKey(k); d.setDate(d.getDate() + n); return dkey(d); };
const daysBetween = (a, b) => Math.round((parseKey(b) - parseKey(a)) / 86400000);
const fmtDate = k => parseKey(k).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

/* ---------------- state ---------------- */
const DEFAULT_SETTINGS = { sound: true, voice: true, vibrate: true, warmup: true, rest: 0, reminder: { on: false, h: 7, m: 0 } };
const DEFAULT_BODY = { start: null, goal: null, protein: 160, steps: 8000, log: [] };
const fresh = () => ({ v: 1, onboarded: false, startDate: dkey(), tier: 1, levels: {}, clean: {}, weights: {}, xp: 0,
  sessions: [], tests: [], best: {}, overrides: {}, habits: {}, health: {}, body: JSON.parse(JSON.stringify(DEFAULT_BODY)),
  settings: JSON.parse(JSON.stringify(DEFAULT_SETTINGS)) });
function merge(s) {
  const f = fresh();
  return Object.assign(f, s, { settings: Object.assign(f.settings, s.settings || {}), body: Object.assign(f.body, s.body || {}), habits: s.habits || {}, health: s.health || {} });
}
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && s.v) return merge(s);
  } catch (e) { /* fall through */ }
  return fresh();
}
let S = load();
const save = () => localStorage.setItem(KEY, JSON.stringify(S));
const level = id => (S.levels[id] ?? (EX[id].type === 'cardio' ? 0 : S.tier));
const weightOf = id => (S.weights[id] ?? EX[id].startWeight);

/* ---------------- native bridge (Android app) with web fallbacks ---------------- */
let wakeLock = null;
const native = {
  awake(on) {
    try {
      if (N) { N.keepAwake(!!on); return; }
      if (on && navigator.wakeLock) navigator.wakeLock.request('screen').then(l => { wakeLock = l; }).catch(() => {});
      else if (!on && wakeLock) { wakeLock.release(); wakeLock = null; }
    } catch (e) {}
  },
  buzz(ms) { if (!S.settings.vibrate) return; try { N ? N.vibrate(ms) : (navigator.vibrate && navigator.vibrate(ms)); } catch (e) {} },
  say(t) {
    if (!S.settings.voice) return;
    const f = window.VOICE && window.VOICE[hfVoiceKey(t)];
    if (f) { playClip(f); return; }
    try {
      if (N) N.speak(t);
      else if (window.speechSynthesis) { speechSynthesis.cancel(); speechSynthesis.speak(new SpeechSynthesisUtterance(t)); }
    } catch (e) {}
  },
  open(u) { try { N ? N.openUrl(u) : window.open(u, '_blank'); } catch (e) {} },
  share(t) {
    try {
      if (N) return N.share(t);
      const file = new File([t], `holdfast-backup-${dkey()}.json`, { type: 'application/json' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) navigator.share({ files: [file], title: 'Hold Fast backup' }).catch(() => {});
      else if (navigator.share) navigator.share({ title: 'Hold Fast backup', text: t }).catch(() => {});
      else if (navigator.clipboard) navigator.clipboard.writeText(t).then(() => toast('Backup copied. Paste it somewhere safe.'));
    } catch (e) {}
  },
  reminder(on, h, m) { try { return N ? N.setReminder(!!on, h, m) : 'web'; } catch (e) { return 'err'; } }
};

/* ---------------- sound ---------------- */
let AC = null;
function unlockAudio() { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) {} }
function beep(freq = 880, dur = 0.12, vol = 0.25) {
  if (!S.settings.sound) return;
  try {
    unlockAudio();
    const o = AC.createOscillator(), g = AC.createGain();
    o.type = 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, AC.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, AC.currentTime + dur);
    o.connect(g); g.connect(AC.destination);
    o.start(); o.stop(AC.currentTime + dur + 0.02);
  } catch (e) {}
}
/* Pre-recorded voice clips (natural neural voice), all packed in voice.bin; decoded once and cached. */
const clipCache = {}; let clipSeq = 0, curClip = null, voiceBin = null;
async function playClip(ref) {
  const my = ++clipSeq, key = ref.join(':');
  try {
    unlockAudio();
    let buf = clipCache[key];
    if (!buf) {
      voiceBin = voiceBin || fetch('voice.bin').then(r => r.arrayBuffer());
      const all = await voiceBin;
      buf = clipCache[key] = await AC.decodeAudioData(all.slice(ref[0], ref[0] + ref[1]));
    }
    if (my !== clipSeq) return;
    if (curClip) { try { curClip.stop(); } catch (e) {} }
    const src = AC.createBufferSource(); src.buffer = buf; src.connect(AC.destination); src.start(); curClip = src;
  } catch (e) {}
}
const sfx = {
  tick: () => beep(660, 0.08, 0.2),
  go: () => { beep(988, 0.22, 0.32); native.buzz(250); },
  done: () => { beep(784, 0.12); setTimeout(() => beep(988, 0.12), 140); setTimeout(() => beep(1319, 0.25), 280); native.buzz(120); },
  fight: () => beep(523, 0.1, 0.25)
};

/* ---------------- helpers ---------------- */
function toast(msg, ms = 2600) {
  const t = $('#toast'); t.innerHTML = msg; t.classList.remove('hidden');
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.add('hidden'), ms);
}
function modal(html, buttons) {
  const wrap = document.createElement('div');
  wrap.className = 'modal-wrap';
  wrap.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.65);z-index:50;display:flex;align-items:center;justify-content:center;padding:20px';
  wrap.innerHTML = `<div class="card" style="max-width:420px;width:100%">${html}<div class="row" style="margin-top:14px;gap:8px">${
    buttons.map((b, i) => `<button class="btn ${b.cls || ''}" style="flex:1" data-i="${i}">${b.label}</button>`).join('')}</div></div>`;
  wrap.addEventListener('click', e => {
    const b = e.target.closest('button[data-i]'); if (!b) return;
    const fn = buttons[+b.dataset.i].fn;
    if (fn && fn(wrap) === false) return;
    wrap.remove();
  });
  document.body.appendChild(wrap);
  modal.close = () => wrap.remove();
}
const rankOf = xp => { let i = 0; while (i < RANKS.length - 1 && xp >= xpFor(i + 1)) i++; return i; };
function xpFor(i) { return 150 * i * (i + 1) / 2; }
function addXP(n) {
  const before = rankOf(S.xp); S.xp += n; save();
  const after = rankOf(S.xp);
  if (after > before) setTimeout(() => modal(`<div class="levelup"><div class="emoji">⚓</div><h2>Rank up!</h2><p>You're now <b style="color:var(--green)">${RANKS[after]}</b>.</p></div>`, [{ label: 'Aye!', cls: 'primary' }]), 400);
}
const planKeyFor = k => S.overrides[k] || WEEK[parseKey(k).getDay()];
const doneOn = k => S.sessions.some(s => s.date === k && s.completed && !isExtra(s.plan));
const cardioDone = k => S.sessions.some(s => s.date === k && s.completed && s.plan === 'T');
const cardioFor = k => CARDIO[parseKey(k).getDay()];
const treadPlan = k => { const id = cardioFor(k); return { name: 'Treadmill', icon: EX[id].icon, blurb: EX[id].name, items: [[id]], cardio: true }; };
/* extras (treadmill, Morning Abs) are logged separately and don't count toward the main streak */
const isExtra = pk => pk === 'T' || !!(PLANS[pk] && PLANS[pk].extra);
const extraDone = (k, pk) => S.sessions.some(s => s.date === k && s.completed && s.plan === pk);
const phaseIdx = (k = dkey()) => Math.max(0, Math.min(3, Math.floor(daysBetween(S.startDate, k) / 91)));
const curEquip = () => Object.assign({ db: true, band: true, tf: false }, S.settings.equip || {});
/* swap a move for one that fits the equipment you have */
function equipFor(id) {
  const alt = EQUIP_ALTS[id], eq = curEquip();
  if (!alt || eq[alt.need]) return id;
  return eq.tf ? alt.tf : alt.none;
}
/* a day's plan with this phase's harder swaps and your equipment applied (no move twice in one day) */
function planFor(pk, k = dkey()) {
  if (pk === 'T') return treadPlan(k);
  const p = PLANS[pk], sw = PHASES[phaseIdx(k)].swaps, seen = new Set(), items = [];
  p.items.forEach(([id, r]) => {
    const ph = sw[id] || id, eid = equipFor(ph);
    if (seen.has(eid)) return; seen.add(eid);
    items.push(eid === id ? [id, r] : [eid]);
  });
  return Object.assign({}, p, { items });
}
function streak() {
  let k = dkey(); if (!doneOn(k)) k = addDays(k, -1);
  let n = 0; while (doneOn(k)) { n++; k = addDays(k, -1); }
  return n;
}
const lastTest = () => S.tests[S.tests.length - 1];

/* Program start: everything dated before it is cleared; the latest setup weight and push-up test carry over to day 1. */
function applyStart(newStart) {
  const before = d => d < newStart, byDate = (a, b) => a.date < b.date ? -1 : 1;
  S.startDate = newStart;
  S.sessions = S.sessions.filter(s => !before(s.date));
  [S.habits, S.overrides].forEach(o => Object.keys(o).forEach(d => { if (before(d)) delete o[d]; }));
  const preW = S.body.log.filter(x => before(x.date)).sort(byDate);
  S.body.log = S.body.log.filter(x => !before(x.date));
  if (preW.length && !S.body.log.some(x => x.date === newStart)) S.body.log.push({ date: newStart, lb: preW[preW.length - 1].lb });
  const preT = S.tests.filter(t => before(t.date)).sort(byDate);
  S.tests = S.tests.filter(t => !before(t.date));
  if (preT.length && !S.tests.some(t => t.date === newStart)) S.tests.push({ date: newStart, secs: preT[preT.length - 1].secs });
  S.tests.sort(byDate);
  S.best = {}; S.clean = {};
  if (S.tests.length) S.best.pushHold = Math.max(...S.tests.map(t => t.secs));
  S.xp = S.sessions.reduce((a, s) => a + (s.xp || 0), 0) + 25 * S.tests.length
    + Object.values(S.habits).reduce((a, h) => a + Object.values(h).filter(Boolean).length * 5, 0);
  save();
}
const preStart = () => dkey() < S.startDate;

/* ---------------- body & habits ---------------- */
const avg = a => a.reduce((x, y) => x + y, 0) / a.length;
const curKg = () => ((bodyStats() || {}).trend || S.body.start) * 0.45359;
/* ACSM walking equation: kcal for a treadmill segment */
function walkKcal(mph, inc, mins) {
  const sp = parseFloat(mph) * 26.8224, vo2 = 0.1 * sp + 1.8 * sp * (inc / 100) + 3.5;
  return vo2 * curKg() / 1000 * 5 * mins;
}

/* ---------------- Samsung Health (through Android Health Connect) ---------------- */
const healthState = () => { try { return N && N.healthStatus ? N.healthStatus() : 'unavailable'; } catch (e) { return 'unavailable'; } };
function healthLabel() {
  const s = healthState(), h = S.health || {};
  if (s === 'unavailable') return N ? 'Health Connect needs Android 14 or newer.' : 'Works in the Android app.';
  if (s === 'granted') return `Connected${h.lastSync ? ` · synced ${new Date(h.lastSync).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}` : ''}`;
  if (s === 'partial') return 'Partly connected. Tap Connect to allow everything.';
  return 'Not connected';
}
const health = {
  connect() { try { N.healthConnect(); } catch (e) {} },
  sync() { if (healthState() === 'granted') { try { N.healthSync(); } catch (e) {} } },
  weight(lb) { if (healthState() === 'granted') { try { N.healthWriteWeight(lb, Date.now()); } catch (e) {} } },
  workouts(list) { if (list.length && healthState() === 'granted') { try { N.healthWriteWorkouts(JSON.stringify(list)); } catch (e) {} } }
};
window.onHealth = (kind, data) => {
  if (kind === 'perm') {
    if (data === 'granted') { toast('❤️ Linked to Samsung Health'); health.sync(); } else toast('Health Connect access wasn’t fully granted');
    if (player.classList.contains('hidden')) render();
    return;
  }
  if (kind === 'data') {
    const k = dkey();
    if (typeof data.steps === 'number') {
      S.health.steps = data.steps; S.health.stepsDate = k;
      S.habits[k] = S.habits[k] || {};
      if (data.steps >= S.body.steps && !S.habits[k].steps) { S.habits[k].steps = true; addXP(5); toast(`👟 ${data.steps.toLocaleString()} steps. Habit checked!`); }
    }
    const byDay = {}; let added = 0;
    (data.weights || []).forEach(w => { const d = dkey(new Date(w.t)); if (!byDay[d] || w.t > byDay[d].t) byDay[d] = w; });
    Object.keys(byDay).forEach(d => { if (!S.body.log.some(x => x.date === d)) { S.body.log.push({ date: d, lb: Math.round(byDay[d].lb * 10) / 10, src: 'samsung' }); added++; } });
    S.health.lastSync = Date.now(); save();
    if (added) toast(`⚖️ Pulled in ${added} weigh-in${added > 1 ? 's' : ''} from Samsung Health`);
    if (player.classList.contains('hidden')) { const y = view.scrollTop; render(); view.scrollTop = y; }
    return;
  }
  if (kind === 'write') toast(data && data.ok ? '❤️ Saved to Samsung Health' : 'Couldn’t save to Samsung Health');
};
const HABITS = () => {
  const h = S.health || {}, kk = Math.round(S.body.steps / 1000);
  const steps = h.stepsDate === dkey() && typeof h.steps === 'number' ? `👟 ${h.steps.toLocaleString()} / ${kk}k steps` : `👟 ${kk}k steps`;
  return [['protein', `🥩 ${S.body.protein} g protein`], ['steps', steps], ['water', '💧 Drink your water'], ['sleep', '😴 7+ hours sleep']];
};
function bodyStats() {
  const L = S.body.log.slice().sort((a, b) => a.date < b.date ? -1 : 1);
  if (!L.length) return null;
  const last = L[L.length - 1];
  const trend = avg(L.filter(x => daysBetween(x.date, last.date) < 7).map(x => x.lb));
  const win = L.filter(x => daysBetween(x.date, last.date) <= 28);
  let rate = null; /* lb per week, negative = losing */
  if (win.length >= 3 && daysBetween(win[0].date, last.date) >= 10) {
    const xs = win.map(x => daysBetween(win[0].date, x.date)), ys = win.map(x => x.lb), mx = avg(xs), my = avg(ys);
    let num = 0, den = 0; xs.forEach((x, i) => { num += (x - mx) * (ys[i] - my); den += (x - mx) ** 2; });
    rate = den ? num / den * 7 : null;
  }
  const toGo = Math.max(0, trend - S.body.goal);
  const eta = rate && rate < -0.2 && toGo > 0 ? addDays(last.date, Math.round(toGo / -rate * 7)) : null;
  const pct = Math.max(0, Math.min(100, (S.body.start - trend) / Math.max(1, S.body.start - S.body.goal) * 100));
  return { L, last, trend, rate, toGo, eta, pct, lost: S.body.start - trend, days: daysBetween(L[0].date, last.date) };
}
function goalLine(st) {
  const cur = st ? st.trend : S.body.start;
  return `<div class="small muted row between" style="margin-top:6px"><span>${S.body.start} lb</span><span><b style="color:var(--text)">${cur.toFixed(1)} lb</b>${st && st.lost > 0.05 ? ` · ${st.lost.toFixed(1)} lost` : ''}</span><span>🎯 ${S.body.goal}</span></div>
    <div class="goalbar"><i style="width:${st ? st.pct : 0}%"></i></div>`;
}
function habitsCard() {
  const k = dkey(), h = S.habits[k] || {}, st = bodyStats();
  return `<div class="card">
    <div class="row between"><b>Daily habits</b><button class="btn small" data-logw="1">⚖️ ${st && st.last.date === k ? st.last.lb + ' lb' : 'Log weight'}</button></div>
    <div class="habits">${HABITS().map(([id, l]) => `<button data-habit="${id}" class="${h[id] ? 'on' : ''}">${h[id] ? '✅' : '⬜'} ${l}</button>`).join('')}</div>
    ${goalLine(st)}</div>`;
}
function logWeight() {
  const st = bodyStats();
  modal(`<h3>⚖️ Today's weight</h3><p class="small muted">Weigh first thing in the morning, after the bathroom, before eating. Daily jumps are mostly water; the weekly trend is what counts.</p>
    <div class="weight"><input type="number" inputmode="decimal" step="0.1" id="wIn" value="${st ? st.last.lb : S.body.start}"><span>lb</span></div>`,
  [{ label: 'Cancel' }, { label: 'Save', cls: 'primary', fn: w => {
    const v = parseFloat(w.querySelector('#wIn').value);
    if (!(v > 80 && v < 700)) { toast('Enter your weight in pounds'); return false; }
    const k = dkey(), first = !S.body.log.some(x => x.date === k);
    S.body.log = S.body.log.filter(x => x.date !== k); S.body.log.push({ date: k, lb: v }); save();
    health.weight(v);
    if (first) addXP(10);
    const s = bodyStats(); setTimeout(() => { toast(`Logged ${v} lb · 7-day trend ${s.trend.toFixed(1)} lb`); render(); }, 30);
  } }]);
}
document.addEventListener('click', e => {
  if (e.target.closest('[data-logw]')) { logWeight(); return; }
  const b = e.target.closest('[data-habit]'); if (!b) return;
  const k = dkey(), id = b.dataset.habit; S.habits[k] = S.habits[k] || {};
  S.habits[k][id] = !S.habits[k][id];
  if (S.habits[k][id]) { addXP(5); native.buzz(40); } else { S.xp = Math.max(0, S.xp - 5); save(); }
  save(); const y = view.scrollTop; render(); view.scrollTop = y;
});
function weightChart(st) {
  const L = st.L.filter(x => daysBetween(x.date, st.last.date) <= 120); if (L.length < 2) return '';
  const W = 320, H = 150, pd = 26;
  const lo = Math.min(S.body.goal, ...L.map(x => x.lb)) - 2, hi = Math.max(...L.map(x => x.lb)) + 2;
  const span = daysBetween(L[0].date, st.last.date) || 1;
  const xs = k => pd + daysBetween(L[0].date, k) / span * (W - 2 * pd), ys = v => H - pd - (v - lo) / (hi - lo) * (H - 2 * pd);
  const ma = L.map(x => [x.date, avg(L.filter(y => { const d = daysBetween(y.date, x.date); return d >= 0 && d < 7; }).map(y => y.lb))]);
  return `<div class="chart"><svg viewBox="0 0 ${W} ${H}">
    <line x1="${pd}" x2="${W - pd}" y1="${ys(S.body.goal)}" y2="${ys(S.body.goal)}" stroke="#2fe36b" stroke-dasharray="5 5" opacity=".6"/>
    <text x="${W - pd}" y="${ys(S.body.goal) - 4}" fill="#2fe36b" font-size="10" text-anchor="end">goal ${S.body.goal}</text>
    ${L.map(x => `<circle cx="${xs(x.date)}" cy="${ys(x.lb)}" r="2.5" fill="#a39cb5"/>`).join('')}
    <polyline points="${ma.map(([d, v]) => `${xs(d)},${ys(v)}`).join(' ')}" fill="none" stroke="#c6ff4d" stroke-width="3"/>
    <text x="${pd}" y="${H - 6}" fill="#a39cb5" font-size="10">${fmtDate(L[0].date)}</text>
    <text x="${W - pd}" y="${H - 6}" fill="#a39cb5" font-size="10" text-anchor="end">${fmtDate(st.last.date)}</text>
    <text x="2" y="${ys(hi - 2) + 4}" fill="#a39cb5" font-size="10">${Math.round(hi - 2)}</text>
  </svg></div>`;
}
function muscleSets(from, to) {
  const c = {}; MUSCLES.forEach(m => { c[m] = 0; });
  S.sessions.filter(s => s.date >= from && s.date <= to).forEach(s => Object.keys(s.results || {}).forEach(id => {
    const ex = EX[id], r = s.results[id]; if (!ex) return;
    if (ex.type === 'circuit') {
      const d = r.done || 0, per = Math.floor(d / ex.moves.length), rem = d % ex.moves.length;
      ex.moves.forEach((m, i) => (MG[m] || []).forEach(g => { c[g] += per + (i < rem ? 1 : 0); }));
      return;
    }
    const n = (r.holds && r.holds.length) || (r.sets && r.sets.length) || r.bursts || 0;
    (MG[id] || []).forEach(g => { c[g] += n; });
  }));
  return c;
}
function musclesCard() {
  const k = dkey(), ws = addDays(k, -parseKey(k).getDay()), c = muscleSets(ws, addDays(ws, 6));
  const max = Math.max(8, ...Object.values(c)), zero = MUSCLES.filter(m => !c[m]);
  return `<div class="card"><b>💪 Muscles this week</b><div class="small muted" style="margin:2px 0 8px">Sets per muscle group, Sun → Sat. Aim for 4+ each week.</div>
    ${MUSCLES.map(m => `<div class="row" style="gap:8px;margin:4px 0"><span class="small" style="width:84px">${m}</span>
      <div class="goalbar" style="flex:1;margin:0"><i style="width:${c[m] / max * 100}%;${c[m] ? '' : 'background:none'}"></i></div>
      <span class="small" style="width:26px;text-align:right;${c[m] ? '' : 'color:var(--red)'}">${c[m]}</span></div>`).join('')}
    <div class="small muted" style="margin-top:6px">${zero.length === MUSCLES.length ? 'Fills in as you train. The weekly plan covers all 11.' : zero.length ? `Still at zero: <b style="color:var(--red)">${zero.join(', ')}</b>. The rest of this week's plan should cover them.` : '✅ Every muscle group trained this week.'}</div></div>`;
}
function yearCard() {
  const ph = phaseIdx();
  return `<div class="card"><b>🗺️ Your year</b><div class="small muted" style="margin:2px 0 6px">Four phases of about 13 weeks. Harder moves rotate in automatically.</div>
    ${PHASES.map((p, i) => { const a = addDays(S.startDate, 91 * i), b = addDays(S.startDate, 91 * (i + 1) - 1);
      return `<div class="summary-line" style="${i === ph ? 'color:var(--green)' : i < ph ? 'opacity:.55' : ''}"><span>${i < ph ? '✅' : i === ph ? '▶' : '○'} <b>${i + 1}. ${p.name}</b><div class="small muted">${p.blurb}</div></span><span class="small" style="white-space:nowrap">${fmtDate(a)} – ${fmtDate(b)}</span></div>`; }).join('')}</div>`;
}
function bodyCard() {
  const st = bodyStats();
  let advice = "Log your weight a few mornings a week. After two weeks you'll see your real rate of loss here.";
  if (st && st.rate != null && st.days >= 14) {
    if (st.rate < -2.5) advice = "⚠️ Losing faster than 2.5 lb a week. Hit your protein and don't under-eat, or you'll lose muscle too.";
    else if (st.rate <= -0.75) advice = '✅ Right on track. 1–2 lb a week is the sweet spot for losing fat while keeping and building muscle.';
    else if (st.rate < -0.25) advice = '🟡 Slow but moving. Hit protein every day and add a 10-minute walk after dinner.';
    else advice = '🔴 Stalled for 2+ weeks. Trim about 200 calories a day or add 2,000 steps, then give it 2 weeks.';
  }
  return `<div class="card"><div class="row between"><b>🎯 ${S.body.start} → ${S.body.goal} lb</b><button class="btn small" data-logw="1">⚖️ Log</button></div>
    ${goalLine(st)}
    ${st ? `<div class="stat-grid" style="margin-top:8px"><div class="stat"><b>${st.lost.toFixed(1)}</b><span>lb lost</span></div>
      <div class="stat"><b>${st.toGo.toFixed(1)}</b><span>lb to go</span></div>
      <div class="stat"><b>${st.rate != null ? (st.rate > 0 ? '+' : '') + st.rate.toFixed(1) : '—'}</b><span>lb / week</span></div></div>
      ${weightChart(st)}
      ${st.eta ? `<p class="small">At this pace you'll reach <b>${S.body.goal} lb</b> around <b style="color:var(--green)">${parseKey(st.eta).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</b>.</p>` : ''}` : ''}
    <p class="small muted">${advice}</p></div>
  <div class="card"><b>🍽️ Fat-loss basics</b><ul class="cues small">
    <li><b>Protein:</b> ${S.body.protein} g a day (about 1 g per pound of goal weight). It protects your muscle while the fat comes off.</li>
    <li><b>Calories:</b> about 500 a day under maintenance ≈ 1 lb a week. Your walks and workouts push that toward 1.5–2.</li>
    <li><b>Steps:</b> ${S.body.steps.toLocaleString()} a day. Walking is the easiest fat-burner there is.</li>
    <li><b>Weigh-ins:</b> same time each morning. Watch the trend line, not the daily number.</li>
    <li><b>Sleep:</b> 7+ hours. Short sleep makes you hungrier and weaker.</li>
    <li>At your starting size, get a doctor's OK before hard training, especially if your blood pressure runs high.</li></ul></div>`;
}
const tierFromSecs = s => s < 15 ? 0 : s < 30 ? 1 : s < 60 ? 2 : 3;
const variant = id => { const ex = EX[id]; return ex.levels ? ex.levels[level(id)].v : ''; };
function exDetail(id, rounds) {
  const ex = EX[id];
  if (ex.type === 'flow') return `${ex.steps.length} moves · ${ex.steps.reduce((a, s) => a + s.secs, 0) / 60} min`;
  if (ex.type === 'weights') return `${rounds || ex.sets} × ${ex.lo}–${ex.hi} reps · ${weightOf(id)} lb`;
  if (ex.type === 'move') return ex.muscles;
  const lv = ex.levels[level(id)];
  if (ex.type === 'hold') return `${rounds || 4} × ${lv.secs}s · ${lv.v}`;
  if (ex.type === 'hold2') return `${rounds || 4} × ${lv.secs}s each leg · ${lv.v}`;
  if (ex.type === 'burst') return `${ex.reps} × ${ex.goSecs}s all-out`;
  if (ex.type === 'reps') return `${rounds || lv.sets} × ${lv.lo}–${lv.hi}${ex.per ? ' ' + ex.per : ''} · ${lv.v}`;
  if (ex.type === 'circuit') return `${ex.moves.length} moves · ${lv.v}`;
  if (ex.type === 'cardio') { const s = lv.seg.find(x => x[0] !== 'Warm up' && x[0] !== 'Cool down') || lv.seg[0]; return `${lv.v} · ${s[2]} mph`; }
  return '';
}

/* ---------------- video ---------------- */
function videoBox(id, which = 0) {
  const vids = EX[id].videos || []; if (!vids.length) return '';
  const [vid] = vids[which];
  return `<div class="video" data-vid="${vid}"><img src="https://i.ytimg.com/vi/${vid}/hqdefault.jpg" alt=""><div class="play"><span>▶</span></div></div>
    <div class="vlinks">${vids.map((v, i) => `<button data-ex="${id}" data-vi="${i}" class="${i === which ? 'on' : ''}">${v[1]}</button>`).join('')}
    <button data-yt="${vid}">↗ YouTube app</button></div>`;
}
document.addEventListener('click', e => {
  const box = e.target.closest('.video[data-vid]');
  if (box && !box.querySelector('iframe')) {
    const vid = box.dataset.vid;
    box.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${vid}?autoplay=1&playsinline=1&rel=0&modestbranding=1" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
    return;
  }
  const chip = e.target.closest('.vlinks button[data-vi]');
  if (chip) { const holder = chip.closest('.vwrap'); holder.innerHTML = videoBox(chip.dataset.ex, +chip.dataset.vi); return; }
  const yt = e.target.closest('button[data-yt]');
  if (yt) native.open('https://www.youtube.com/watch?v=' + yt.dataset.yt);
});

/* ================= TABS ================= */
let tab = 'today', libDetail = null;
document.querySelectorAll('#tabs button').forEach(b => b.addEventListener('click', () => go(b.dataset.tab)));
function go(t) {
  tab = t; libDetail = null;
  document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === t));
  render();
}
function renderTop() {
  $('#topStats').innerHTML = S.onboarded ? `<span class="chip">🔥 <b>${streak()}</b></span><span class="chip">⚓ <b>${S.xp}</b> XP</span>` : '';
}
function render() {
  renderTop();
  $('#tabs').classList.toggle('hidden', !S.onboarded);
  if (!S.onboarded) return renderWelcome();
  ({ today: renderToday, library: renderLibrary, progress: renderProgress, settings: renderSettings })[tab]();
  view.scrollTop = 0;
}

/* ---------------- welcome ---------------- */
function renderWelcome() {
  view.innerHTML = `
  <div class="card hero" style="margin-top:14px">
    <div class="day">Welcome aboard</div>
    <div class="title">Hold Fast ⚓</div>
    <p>Your daily routine for losing fat and building muscle: isometric holds, Mike Tyson push-ups, a two-dumbbell back day, resistance bands, Army PRT and treadmill walks. About 30–40 minutes a day, with a 5-minute express option when life gets busy.</p>
  </div>
  <div class="card">
    <h3>The week</h3>
    ${['A', 'B', 'C', 'D', 'S', 'M', 'L'].map(k => `<div class="row" style="margin:6px 0"><span style="font-size:22px">${PLANS[k].icon}</span><div><b>${PLANS[k].name}</b><div class="small muted">${WEEK.map((w, i) => w === k ? DAY_SHORT[i] : null).filter(Boolean).join(' · ')} — ${PLANS[k].blurb}</div></div></div>`).join('')}
    <div class="small muted" style="margin-top:6px">Each main routine is about 10–15 minutes. The treadmill is a separate session you can do any time of day.</div>
  </div>
  <div class="card warnbox">
    <h3 style="color:var(--warn)">Stay safe</h3>
    <ul class="cues small">
      <li>Breathe OUT as you push. Never hold your breath.</li>
      <li>Stop if a joint actually hurts (not just burns).</li>
      <li>Hard holds raise blood pressure while you hold. If yours is high, check with a doctor first.</li>
    </ul>
  </div>
  <div class="card">
    <h3>Step 1: your goal</h3>
    <div class="set-row"><span>Current weight (lb)</span><input type="number" inputmode="decimal" id="obStart" placeholder="e.g. 230" style="width:120px"></div>
    <div class="set-row"><span>Goal weight (lb)</span><input type="number" inputmode="decimal" id="obGoal" placeholder="e.g. 190" style="width:120px"></div>
    <div class="small muted" style="margin-top:6px">Stays on this phone only.</div>
  </div>
  <div class="card">
    <h3>Step 2: find your number</h3>
    <p class="small">Hold the bottom of a push-up (chest a fist off the floor) as long as your body stays straight. Your time sets your starting level for every move.</p>
    <button class="btn primary block" id="startTest">⏱️ Take the push-up test</button>
    <button class="btn block" id="skipTest">Skip — start me at Standard</button>
  </div>`;
  const goalsOk = () => {
    const a = parseFloat($('#obStart').value), b = parseFloat($('#obGoal').value);
    if (!(a > 80 && a < 700 && b > 80 && b < 700)) { toast('Enter your current and goal weight first'); return false; }
    S.body.start = a; S.body.goal = b; S.body.protein = Math.round(b / 5) * 5;
    S.body.log = [{ date: dkey(), lb: a }]; save(); return true;
  };
  $('#startTest').onclick = () => { if (goalsOk()) startTest(true); };
  $('#skipTest').onclick = () => { if (!goalsOk()) return; S.onboarded = true; S.tier = 1; S.startDate = dkey(); save(); nyCheck(); render(); };
}

/* ---------------- today ---------------- */
function estMinutes(planKey) {
  const { steps } = buildSteps(planKey);
  let s = 0; steps.forEach(st => { s += st.secs || (st.kind === 'reps' || st.kind === 'weights' ? 45 : st.kind === 'intro' ? 20 : 0); });
  return Math.max(5, Math.round(s / 60));
}
function equipCard(prompt) {
  const e = curEquip();
  return `<div class="card ${prompt ? 'hero' : ''}" ${prompt ? 'style="margin-top:12px"' : ''}><b>🧰 ${prompt ? 'What equipment do you have?' : 'Equipment'}</b>
    <div class="small muted" style="margin:2px 0 6px">Moves swap automatically to fit what you own. Change it any time in Settings.</div>
    <div class="set-row"><span>🏋️ Dumbbells</span>${sw('eqDb', e.db)}</div>
    <div class="set-row"><span>🎗️ Resistance bands + door anchor</span>${sw('eqBand', e.band)}</div>
    <div class="set-row"><span>🛋️ Total Flex Compact (handles, ankle cuffs, foot plate)</span>${sw('eqTf', e.tf)}</div>
    ${prompt ? '<button class="btn primary block" id="eqSave">Save my equipment</button>' : ''}</div>`;
}
function readEquip() {
  S.settings.equip = { db: $('#eqDb').checked, band: $('#eqBand').checked, tf: $('#eqTf').checked };
  S.settings.equipSet = true; save();
}
function treadCard(k, pre) {
  const id = cardioFor(k), done = cardioDone(k);
  return `<div class="card"><div class="row between"><div><b>🚶 Treadmill</b> <span class="small muted">separate session</span>
      <div class="small muted">${EX[id].name} · ${exDetail(id)}</div></div>
    ${pre ? '' : done ? '<span class="done-badge">✅ Done</span>' : '<button class="btn small primary" id="goT">▶ Start</button>'}</div>
    ${done && !pre ? '<button class="btn small block" id="goT">Go again</button>' : ''}</div>`;
}
function absCard(k, pre) {
  const done = extraDone(k, 'AB');
  return `<div class="card"><div class="row between"><div><b>🔥 Morning Abs</b> <span class="small muted">optional · ~${estMinutes('AB')} min</span>
      <div class="small muted">Crucifix crunches, the hold series, side plank raises.</div></div>
    ${pre ? '' : done ? '<span class="done-badge">✅ Done</span>' : '<button class="btn small primary" id="goAB">▶ Start</button>'}</div></div>`;
}
function renderPreStart() {
  const s = S.startDate, pk = planKeyFor(s), plan = planFor(pk, s), days = daysBetween(dkey(), s);
  view.innerHTML = `
  <div class="card hero" style="margin-top:12px">
    <div class="day">Program starts ${days === 1 ? 'tomorrow' : `in ${days} days`}</div>
    <div class="title">🎆 Day 1: ${parseKey(s).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}</div>
    <div class="muted small">Nothing counts until then, so today isn't a missed day. Rest up.</div>
    <h3>${plan.icon} First up: ${plan.name}</h3>
    <div class="small muted">${plan.blurb} · ~${estMinutes(pk)} min</div>
    <div class="exlist" style="margin-top:6px">
      ${plan.items.filter(([id]) => id !== 'warmup' || S.settings.warmup).map(([id, r]) => `
        <div class="ex" data-open="${id}"><div class="ico">${EX[id].icon}</div><div><div class="nm">${EX[id].name}</div><div class="dt">${exDetail(id, r)}</div></div><div class="go">›</div></div>`).join('')}
    </div>
  </div>
  ${treadCard(s, true)}
  ${absCard(s, true)}
  <div class="card"><b>Before day 1</b><ul class="cues small">
    <li>Gear check: dumbbells, a resistance band with a door anchor, a sturdy table or low bar for rows, a bench or chair, and a towel.</li>
    <li>Weigh in first thing on day 1, after the bathroom and before eating.</li>
    <li>Watch the demo videos for ${plan.name} tonight (tap any move above).</li>
  </ul></div>`;
  view.querySelectorAll('[data-open]').forEach(el => el.onclick = () => { tab = 'library'; go('library'); openDetail(el.dataset.open); });
}
function renderToday() {
  if (preStart()) return renderPreStart();
  const k = dkey(), pk = planKeyFor(k), plan = planFor(pk, k), ph = phaseIdx(k);
  const done = doneOn(k);
  const wk = Math.floor(daysBetween(S.startDate, k) / 7) + 1;
  const lt = lastTest(); const testDue = !lt || daysBetween(lt.date, k) >= 28;
  const weekStart = addDays(k, -parseKey(k).getDay());
  view.innerHTML = `
  ${S.settings.equipSet ? '' : equipCard(true)}
  <div class="card hero" style="margin-top:12px">
    <div class="row between"><div class="day">${parseKey(k).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}</div>
      <div class="small muted">Week ${wk} of 52 · Phase ${ph + 1}: ${PHASES[ph].name}</div></div>
    <div class="title">${plan.icon} ${plan.name}</div>
    <div class="muted small">${plan.blurb} · ~${estMinutes(pk)} min</div>
    <div class="exlist" style="margin-top:8px">
      ${plan.items.filter(([id]) => id !== 'warmup' || S.settings.warmup).map(([id, r]) => `
        <div class="ex" data-open="${id}"><div class="ico">${EX[id].icon}</div><div><div class="nm">${EX[id].name}</div><div class="dt">${exDetail(id, r)}</div></div><div class="go">›</div></div>`).join('')}
    </div>
    ${done ? `<div class="done-badge" style="margin-top:10px">✅ Done today. Nice work.</div>
      <button class="btn block" id="go">Do it again (bonus XP)</button>`
      : `<button class="btn primary block" id="go">▶ Start today's workout</button>`}
    <div class="row" style="margin-top:8px;gap:8px">
      ${pk !== 'X' ? `<button class="btn small" style="flex:1" id="express">⏱️ Busy? 5-min express</button>` : ''}
      <button class="btn small" style="flex:1" id="swap">🔀 Swap workout</button>
    </div>
  </div>
  ${treadCard(k, false)}
  ${absCard(k, false)}
  ${habitsCard()}
  ${['none', 'partial'].includes(healthState()) && !S.health.hideBanner ? `<div class="card"><div class="row between"><div><b>❤️ Link Samsung Health</b><div class="small muted">Send workouts & weigh-ins, pull in your steps.</div></div>
    <div class="row" style="gap:6px"><button class="btn small" id="hcHide">Later</button><button class="btn small primary" id="hcLink">Link</button></div></div></div>` : ''}
  ${testDue ? `<div class="card warnbox"><div class="row between"><div><b>📏 Push-up test ${lt ? 'due' : ''}</b><div class="small muted">${lt ? `Last: ${lt.secs}s on ${fmtDate(lt.date)}. Retest every 4 weeks.` : 'Find your number to set your levels.'}</div></div>
    <button class="btn small primary" id="test">Test</button></div></div>` : ''}
  <div class="card">
    <div class="row between"><b>This week</b><span class="small muted">🔥 ${streak()} day streak</span></div>
    <div class="week">${[0, 1, 2, 3, 4, 5, 6].map(i => { const d = addDays(weekStart, i); const p = PLANS[planKeyFor(d)];
      return `<div class="${d === k ? 'today' : ''} ${doneOn(d) ? 'hit' : ''} ${d < S.startDate ? 'pre' : ''}">${DAY_SHORT[i]}<b>${doneOn(d) ? '✅' : d < S.startDate ? '·' : p.icon}</b></div>`; }).join('')}</div>
  </div>
  <p class="small muted" style="text-align:center">Make the last 5 seconds of every long hold a real fight (7/10). Every burst is a 10.</p>`;
  $('#go').onclick = () => startWorkout(pk);
  const es = $('#eqSave'); if (es) es.onclick = () => { readEquip(); toast('🧰 Equipment saved. Moves updated.'); render(); };
  const gt = $('#goT'); if (gt) gt.onclick = () => startWorkout('T');
  const ga = $('#goAB'); if (ga) ga.onclick = () => startWorkout('AB');
  const ex = $('#express'); if (ex) ex.onclick = () => startWorkout('X');
  $('#swap').onclick = () => modal(`<h3>Swap today's workout</h3><p class="small muted">Changes today only.</p>
    ${['A', 'B', 'C', 'D', 'S', 'M', 'L', 'X'].map(p => `<button class="btn block" data-swap="${p}">${PLANS[p].icon} ${PLANS[p].name}</button>`).join('')}`, [{ label: 'Cancel' }]);
  const t = $('#test'); if (t) t.onclick = () => startTest(false);
  const hl = $('#hcLink'); if (hl) hl.onclick = () => health.connect();
  const hh = $('#hcHide'); if (hh) hh.onclick = () => { S.health.hideBanner = true; save(); render(); };
  view.querySelectorAll('[data-open]').forEach(el => el.onclick = () => { tab = 'library'; go('library'); openDetail(el.dataset.open); });
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-swap]'); if (!b) return;
  S.overrides[dkey()] = b.dataset.swap; save(); modal.close && modal.close(); render();
});

/* ---------------- library ---------------- */
const LIB_ORDER = ['tyson', 'pushHold', 'declinePush', 'pikePush', 'benchDip', 'split', 'bulgarian', 'benchSquat', 'rdl', 'gluteBridge', 'calfRaise', 'lsit', 'burst', 'hollow', 'handstand',
  'row', 'auRow', 'bandPulldown', 'curl', 'ohExt', 'diamondPush', 'sphinxPush', 'bandPushdown', 'lateralRaise', 'fly', 'shrug', 'facePull', 'pullApart', 'pallof',
  'tfRow', 'tfLatPull', 'tfCurl', 'tfTriExt', 'tfKickback', 'tfLateral', 'tfRearFly', 'tfShrug', 'tfHighRow', 'tfShoulderPress', 'hingeRDL', 'ytRaise', 'doorLatPull', 'deadBug',
  'crucifix', 'holdSeries', 'sideRaises',
  'milCircuit', 'hrpu', 'airSquat', 'squatThrust', 'climber', 'plank', 'armyCore', 'bentLeg', 'sideL', 'backBridge', 'quadraplex',
  'inclineWalk', 'walkIntervals', 'longWalk', 'warmup'];
function renderLibrary() {
  if (libDetail) return openDetail(libDetail);
  view.innerHTML = `<h2>Moves</h2><div class="card exlist">${LIB_ORDER.map(id => `
    <div class="ex" data-open="${id}"><div class="ico">${EX[id].icon}</div><div><div class="nm">${EX[id].name}</div><div class="dt">${EX[id].muscles}</div></div><div class="go">›</div></div>`).join('')}</div>`;
  view.querySelectorAll('[data-open]').forEach(el => el.onclick = () => openDetail(el.dataset.open));
}
function levelPicker(id) {
  const ex = EX[id]; if (!ex.levels || ex.type === 'burst') return '';
  return `<div class="tier" data-tierfor="${id}">${LEVEL_NAMES.map((n, i) => `<button data-lv="${i}" class="${level(id) === i ? 'on' : ''}">${n}</button>`).join('')}</div>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('.tier button[data-lv]'); if (!b) return;
  const id = b.parentElement.dataset.tierfor; S.levels[id] = +b.dataset.lv; S.clean[id] = 0; save();
  if (P && !player.classList.contains('hidden')) { rebuildFrom(id); return; }
  openDetail(id);
});
function openDetail(id) {
  libDetail = id; const ex = EX[id];
  view.innerHTML = `
  <button class="btn small" id="back" style="margin-top:12px">‹ Moves</button>
  <h2>${ex.icon} ${ex.name}</h2>
  <div class="muted small">${ex.muscles}</div>
  <div class="vwrap">${videoBox(id)}</div>
  ${ex.type === 'flow' ? `<div class="card"><ul class="cues">${ex.steps.map(s => `<li><b>${s.name}</b> (${s.secs}s): ${s.cue}</li>`).join('')}</ul></div>` : ''}
  ${ex.type === 'circuit' ? `<div class="card"><b>The moves</b><div class="exlist">${ex.moves.map(m => `<div class="ex" data-open="${m}"><div class="ico">${EX[m].icon}</div><div><div class="nm">${EX[m].name}</div><div class="dt">${EX[m].muscles}</div></div><div class="go">›</div></div>`).join('')}</div></div>` : ''}
  ${ex.levels && ex.type !== 'burst' ? `<div class="card"><b>Your level</b>${levelPicker(id)}<div class="small" style="color:var(--green)">${variant(id)}</div>
     <div class="small muted" style="margin-top:4px">${exDetail(id)}</div>
     ${ex.type === 'cardio' ? `<table class="t" style="margin-top:6px">${ex.levels[level(id)].seg.map(s => `<tr><td>${s[0]} · ${s[1]} min</td><td>${s[2]} mph · ${s[3]}%</td></tr>`).join('')}</table>` : ''}</div>` : ''}
  ${ex.type === 'weights' ? `<div class="card"><b>Working weight</b><div class="weight" style="justify-content:flex-start"><input type="number" inputmode="decimal" id="wt" value="${weightOf(id)}"> <span>lb per dumbbell</span></div>
     <div class="small muted">${ex.sets} sets of ${ex.lo}–${ex.hi}. When you hit ${ex.hi} on every set, the app bumps you up ${ex.step} lb. No dumbbells yet? Use a loaded backpack or water jugs.</div></div>` : ''}
  ${ex.cues.length ? `<div class="card"><h3>How to</h3><ul class="cues">${ex.cues.map(c => `<li>${c}</li>`).join('')}</ul>
    ${ex.mistakes.length ? `<h3 style="color:var(--warn)">Avoid</h3><ul class="cues">${ex.mistakes.map(c => `<li>${c}</li>`).join('')}</ul>` : ''}</div>` : ''}
  ${S.best[id] ? `<div class="small muted">Best hold: <b style="color:var(--green)">${S.best[id]}s</b></div>` : ''}
  <button class="btn primary block" id="practice">▶ Practice this move</button>`;
  view.querySelectorAll('[data-open]').forEach(el => el.onclick = () => openDetail(el.dataset.open));
  $('#back').onclick = () => { libDetail = null; renderLibrary(); };
  $('#practice').onclick = () => startWorkout(null, id);
  const wt = $('#wt'); if (wt) wt.onchange = () => { const v = parseFloat(wt.value); if (v > 0) { S.weights[id] = v; save(); } };
  view.scrollTop = 0;
}

/* ---------------- progress ---------------- */
function renderProgress() {
  const r = rankOf(S.xp), lo = xpFor(r), hi = xpFor(r + 1);
  const pct = r >= RANKS.length - 1 ? 100 : Math.round((S.xp - lo) / (hi - lo) * 100);
  const comp = S.sessions.filter(s => s.completed);
  const k = dkey(); const weekStart = addDays(k, -parseKey(k).getDay());
  const thisWeek = [0, 1, 2, 3, 4, 5, 6].filter(i => doneOn(addDays(weekStart, i))).length;
  const xpByDay = {}; S.sessions.forEach(s => xpByDay[s.date] = (xpByDay[s.date] || 0) + (s.xp || 0));
  const heatStart = addDays(weekStart, -7 * 9);
  let heat = ''; for (let i = 0; i < 70; i++) { const d = addDays(heatStart, i); const x = xpByDay[d] || 0;
    heat += `<i class="${x ? (x > 220 ? 'l3' : x > 120 ? 'l2' : 'l1') : ''} ${d === k ? 't' : ''}" title="${d}"></i>`; }
  view.innerHTML = `
  <h2>Progress</h2>
  <div class="card">
    <div class="row between"><div><div class="small muted">Rank</div><div style="font-size:22px;font-weight:800">⚓ ${RANKS[r]}</div></div>
      <div style="text-align:right"><div class="small muted">XP</div><div style="font-size:22px;font-weight:800;color:var(--green)">${S.xp}</div></div></div>
    <div class="xpbar"><i style="width:${pct}%"></i></div>
    <div class="small muted">${r >= RANKS.length - 1 ? 'Max rank. Legend.' : `${hi - S.xp} XP to ${RANKS[r + 1]}`}</div>
  </div>
  <div class="stat-grid">
    <div class="stat"><b>${streak()}</b><span>day streak</span></div>
    <div class="stat"><b>${thisWeek}/7</b><span>this week</span></div>
    <div class="stat"><b>${comp.length}</b><span>workouts</span></div>
  </div>
  ${bodyCard()}
  ${musclesCard()}
  ${yearCard()}
  <div class="card"><b>Last 10 weeks</b><div class="small muted" style="margin:2px 0 8px">Sun → Sat</div><div class="heat">${heat}</div></div>
  <div class="card chart"><div class="row between"><b>Push-up test</b><button class="btn small" id="test">Retest</button></div>${testChart()}</div>
  <div class="card"><b>Levels & bests</b><table class="t">
    ${['tyson', 'pushHold', 'split', 'benchSquat', 'gluteBridge', 'calfRaise', 'lsit', 'hollow', 'handstand', 'auRow', 'bandPulldown', 'facePull', 'crucifix', 'holdSeries', 'milCircuit', 'armyCore', 'inclineWalk', 'walkIntervals', 'longWalk'].map(id => `<tr><td>${EX[id].icon} ${EX[id].name}<div class="small muted">${LEVEL_NAMES[level(id)]}${S.best[id] ? ` · best ${S.best[id]}${EX[id].type === 'reps' ? ' reps' : 's'}` : ''}</div></td><td>${['🌱', '🌿', '🌳', '🐉'][level(id)]}</td></tr>`).join('')}
    ${['row', 'curl', 'ohExt', 'rdl', 'lateralRaise', 'fly', 'shrug'].map(id => `<tr><td>${EX[id].icon} ${EX[id].name}</td><td>${weightOf(id)} lb</td></tr>`).join('')}
  </table></div>
  <div class="card"><b>Recent workouts</b>${S.sessions.slice(-8).reverse().map(s => `<div class="summary-line"><span>${fmtDate(s.date)} · ${s.single ? EX[s.single].name : s.plan === 'T' ? '🚶 Treadmill' : PLANS[s.plan] ? PLANS[s.plan].name : s.plan}${s.completed ? '' : ' <span class="muted">(partial)</span>'}</span><b>+${s.xp} XP</b></div>`).join('') || '<p class="small muted">No workouts yet. Today is a great day to start.</p>'}</div>`;
  $('#test').onclick = () => startTest(false);
}
function testChart() {
  const t = S.tests; if (!t.length) return '<p class="small muted">No tests yet.</p>';
  const W = 320, H = 150, pd = 24, max = Math.max(30, ...t.map(x => x.secs)) * 1.15;
  const xs = i => t.length === 1 ? W / 2 : pd + i * (W - 2 * pd) / (t.length - 1);
  const ys = v => H - pd - (v / max) * (H - 2 * pd);
  const pts = t.map((x, i) => `${xs(i)},${ys(x.secs)}`).join(' ');
  return `<svg viewBox="0 0 ${W} ${H}">
    ${[15, 30, 60].filter(v => v < max).map(v => `<line x1="${pd}" x2="${W - pd}" y1="${ys(v)}" y2="${ys(v)}" stroke="#413345" stroke-dasharray="4 4"/><text x="2" y="${ys(v) + 4}" fill="#a39cb5" font-size="10">${v}s</text>`).join('')}
    <polyline points="${pts}" fill="none" stroke="#2fe36b" stroke-width="3"/>
    ${t.map((x, i) => `<circle cx="${xs(i)}" cy="${ys(x.secs)}" r="5" fill="#c6ff4d"/><text x="${xs(i)}" y="${ys(x.secs) - 10}" fill="#e6fff0" font-size="11" text-anchor="middle">${x.secs}s</text><text x="${xs(i)}" y="${H - 6}" fill="#a39cb5" font-size="10" text-anchor="middle">${fmtDate(x.date)}</text>`).join('')}
  </svg>`;
}

/* ---------------- settings ---------------- */
function sw(id, on) { return `<label class="switch"><input type="checkbox" id="${id}" ${on ? 'checked' : ''}><span></span></label>`; }
function renderSettings() {
  const st = S.settings, rm = st.reminder;
  view.innerHTML = `<h2>Settings</h2>
  ${N ? `<div class="card">
    <div class="row between"><div><b>❤️ Samsung Health</b><div class="small muted" id="hcStatus">${healthLabel()}</div></div>
      <button class="btn small ${healthState() === 'granted' ? '' : 'primary'}" id="hcBtn">${healthState() === 'granted' ? '🔄 Sync now' : 'Connect'}</button></div>
    <div class="small muted" style="margin-top:8px">Links through Android's Health Connect. Workouts and weigh-ins go to Samsung Health; steps and weigh-ins come back.
      In Samsung Health, also turn on <b>Settings → Health Connect</b> sync.</div>
  </div>` : ''}
  ${equipCard(false)}
  <div class="card">
    <b>🎯 Body goal</b>
    <div class="set-row"><span>Starting weight (lb)</span><input type="number" inputmode="decimal" id="bStart" value="${S.body.start}" style="width:110px"></div>
    <div class="set-row"><span>Goal weight (lb)</span><input type="number" inputmode="decimal" id="bGoal" value="${S.body.goal}" style="width:110px"></div>
    <div class="set-row"><span>Daily protein (g)</span><input type="number" inputmode="numeric" id="bProt" value="${S.body.protein}" style="width:110px"></div>
    <div class="set-row"><span>Daily steps</span><input type="number" inputmode="numeric" id="bSteps" value="${S.body.steps}" style="width:110px"></div>
  </div>
  <div class="card">
    ${N ? `<div class="set-row"><div><b>Daily reminder</b><div class="small muted">A notification to get your workout in</div></div>${sw('rmOn', rm.on)}</div>
    <div class="set-row"><span>Reminder time</span><input type="time" id="rmTime" value="${pad(rm.h)}:${pad(rm.m)}" style="width:130px"></div>` : ''}
    <div class="set-row"><span>Beeps</span>${sw('snd', st.sound)}</div>
    <div class="set-row"><span>Voice coach</span>${sw('voice', st.voice)}</div>
    <div class="set-row"><span>Vibration</span>${sw('vib', st.vibrate)}</div>
    <div class="set-row"><span>2-min warm-up</span>${sw('wu', st.warmup)}</div>
    <div class="set-row"><span>Rest between rounds</span><select id="rest" style="width:130px">
      ${[[0, 'Default'], [30, '30 s'], [45, '45 s'], [60, '60 s'], [90, '90 s']].map(([v, l]) => `<option value="${v}" ${st.rest === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
  </div>
  <div class="card">
    <b>Starting level for all holds</b>
    <div class="tier" id="allTier">${LEVEL_NAMES.map((n, i) => `<button data-all="${i}" class="${S.tier === i ? 'on' : ''}">${n}</button>`).join('')}</div>
    <div class="small muted">Sets every move to this level. You can fine-tune each move in Moves.</div>
  </div>
  <div class="card">
    <b>📅 Program start</b>
    <div class="set-row"><span>Start date</span><input type="date" id="pStart" value="${S.startDate}" style="width:170px"></div>
    <div class="small muted">Week 1 and your streak count from this day. Changing it clears anything logged before the new date.</div>
  </div>
  <div class="card">
    <b>Backup</b>
    <div class="small muted">Your data lives only on this phone. Share a backup to keep it safe.</div>
    <button class="btn block" id="exp">📤 Share backup</button>
    <button class="btn block" id="imp">📥 Restore from backup</button>
  </div>
  <div class="card">
    <button class="btn block danger" id="reset">Reset everything</button>
  </div>
  <p class="small muted" style="text-align:center">Hold Fast v1.1 <span id="appVer"></span> · Built by Bosun Watts ⚡<br>Daily plan: holds, Tyson push-ups, dumbbells, bands, Army PRT and treadmill. Give it 12 weeks, then keep going.</p>`;
  if (window.caches) caches.keys().then(ks => { const v = ks.find(x => x.startsWith('holdfast-')); const el = $('#appVer'); if (v && el) el.textContent = `· build ${v.slice(9, 16)}`; }).catch(() => {});
  const num = (sel, k, min, max) => $(sel).onchange = e => { const v = parseFloat(e.target.value); if (v >= min && v <= max) { S.body[k] = v; save(); toast('Saved'); } };
  num('#bStart', 'start', 80, 700); num('#bGoal', 'goal', 80, 700); num('#bProt', 'protein', 20, 400); num('#bSteps', 'steps', 1000, 40000);
  if (N) $('#hcBtn').onclick = () => {
    const s = healthState();
    if (s === 'unavailable') return toast('Health Connect needs Android 14 or newer.');
    if (s === 'granted') { health.sync(); toast('Syncing with Samsung Health…'); }
    else health.connect();
  };
  const set = (k, v) => { st[k] = v; save(); };
  $('#snd').onchange = e => set('sound', e.target.checked);
  $('#voice').onchange = e => { set('voice', e.target.checked); if (e.target.checked) native.say('Voice coach on.'); };
  $('#vib').onchange = e => { set('vibrate', e.target.checked); native.buzz(150); };
  $('#wu').onchange = e => set('warmup', e.target.checked);
  $('#rest').onchange = e => set('rest', +e.target.value);
  const applyRm = () => {
    const [h, m] = $('#rmTime').value.split(':').map(Number);
    rm.on = $('#rmOn').checked; rm.h = h || 0; rm.m = m || 0; save();
    const r = native.reminder(rm.on, rm.h, rm.m);
    if (rm.on) toast(r === 'ok' ? `⏰ Daily reminder set for ${$('#rmTime').value}` : r === 'permission' ? 'Allow notifications, then flip the switch again.' : 'Reminder saved.');
  };
  if (N) { $('#rmOn').onchange = applyRm; $('#rmTime').onchange = applyRm; }
  ['#eqDb', '#eqBand', '#eqTf'].forEach(s => { $(s).onchange = () => { readEquip(); toast('🧰 Equipment updated. Moves swapped to match.'); }; });
  $('#pStart').onchange = e => {
    const v = e.target.value; if (!/^\d{4}-\d{2}-\d{2}$/.test(v) || v === S.startDate) return;
    modal(`<h3>Start on ${fmtDate(v)}?</h3><p class="small muted">Week 1 and your streak will count from ${fmtDate(v)}. Workouts, habits and XP logged before then are cleared; your latest weigh-in and push-up test carry over.</p>`,
      [{ label: 'Cancel', fn: () => { e.target.value = S.startDate; } }, { label: 'Set start', cls: 'primary', fn: () => { applyStart(v); setTimeout(() => { toast(`📅 Program starts ${fmtDate(v)}`); renderSettings(); renderTop(); }, 30); } }]);
  };
  view.querySelectorAll('[data-all]').forEach(b => b.onclick = () => {
    S.tier = +b.dataset.all; S.levels = {}; S.clean = {}; save(); renderSettings(); toast(`All moves set to ${LEVEL_NAMES[S.tier]}`);
  });
  $('#exp').onclick = () => native.share(JSON.stringify(S));
  $('#imp').onclick = () => modal(`<h3>Restore backup</h3><p class="small muted">Paste the backup text below. This replaces what's on the phone now.</p><textarea id="impTxt" rows="6"></textarea>`,
    [{ label: 'Cancel' }, { label: 'Restore', cls: 'primary', fn: w => {
      try {
        const s = JSON.parse(w.querySelector('#impTxt').value);
        if (!s || !s.v || !Array.isArray(s.sessions)) throw new Error('bad');
        S = merge(s); save(); setTimeout(() => { toast('✅ Backup restored'); go('today'); }, 30);
      } catch (err) { toast('That doesn’t look like a Hold Fast backup.'); return false; }
    } }]);
  $('#reset').onclick = () => modal('<h3>Reset everything?</h3><p class="small muted">This wipes your history, XP and levels on this phone.</p>',
    [{ label: 'Cancel' }, { label: 'Reset', cls: 'danger', fn: () => { S = fresh(); save(); native.reminder(false, 0, 0); go('today'); } }]);
}

/* ================= PLAYER ================= */
let P = null, TM = null;
const restSecs = ex => S.settings.rest || ex.rest || 60;
const burstName = (r, L) => L >= 2 ? (r % 2 ? 'Doorway press' : 'Towel pull') : 'Doorway press or towel pull';

function buildSteps(planKey, single) {
  const plan = single ? { name: EX[single].name, icon: EX[single].icon, items: [[single]] } : planFor(planKey);
  const steps = [];
  for (const [id, ro] of plan.items) {
    if (id === 'warmup' && !S.settings.warmup) continue;
    steps.push(...exSteps(id, ro));
  }
  steps.push({ kind: 'summary' });
  return { plan, steps };
}
function exSteps(id, ro) {
  const ex = EX[id], L = level(id), lv = ex.levels ? ex.levels[L] : null, out = [{ kind: 'intro', id, ro }];
  if (ex.type === 'flow') ex.steps.forEach((s, i) => out.push({ kind: 'flow', id, secs: s.secs, label: s.name, cue: s.cue, round: i + 1, rounds: ex.steps.length }));
  else if (ex.type === 'hold' || ex.type === 'hold2') {
    const rounds = ro || 4;
    for (let r = 1; r <= rounds; r++) {
      if (r === 1) out.push({ kind: 'ready', id, secs: 6, label: ex.type === 'hold2' ? 'Left leg forward' : 'Get in position', round: r, rounds });
      if (ex.type === 'hold') out.push({ kind: 'hold', id, secs: lv.secs, round: r, rounds });
      else {
        out.push({ kind: 'hold', id, secs: lv.secs, round: r, rounds, side: 'L' });
        out.push({ kind: 'ready', id, secs: ex.switchSecs, label: 'Switch: right leg forward', round: r, rounds });
        out.push({ kind: 'hold', id, secs: lv.secs, round: r, rounds, side: 'R' });
      }
      if (r < rounds) out.push({ kind: 'rest', id, secs: restSecs(ex), round: r, rounds, next: ex.type === 'hold2' ? 'Left leg forward' : 'Get back in position' });
    }
  } else if (ex.type === 'burst') {
    for (let r = 1; r <= ex.reps; r++) {
      if (r === 1) out.push({ kind: 'ready', id, secs: ex.getReady, label: burstName(r, L), round: r, rounds: ex.reps });
      out.push({ kind: 'burst', id, secs: ex.goSecs, round: r, rounds: ex.reps, label: burstName(r, L) });
      if (r < ex.reps) out.push({ kind: 'rest', id, secs: ex.restSecs, round: r, rounds: ex.reps, next: burstName(r + 1, L) });
    }
  } else if (ex.type === 'circuit') {
    for (let r = 1; r <= lv.rounds; r++) {
      ex.moves.forEach((m, j) => {
        if (r === 1 && j === 0) out.push({ kind: 'ready', id, secs: 6, label: EX[m].name, round: r, rounds: lv.rounds });
        out.push({ kind: 'work', id, move: m, secs: lv.work, round: r, rounds: lv.rounds, mi: j });
        const last = j === ex.moves.length - 1;
        if (!last) { if (lv.rest > 0) out.push({ kind: 'rest', id, secs: lv.rest, round: r, rounds: lv.rounds, next: `Next: ${EX[ex.moves[j + 1]].name}` }); }
        else if (r < lv.rounds) out.push({ kind: 'rest', id, secs: ex.roundRest || 60, round: r, rounds: lv.rounds, next: `Round ${r + 1}` });
      });
    }
  } else if (ex.type === 'cardio') {
    lv.seg.forEach(([label, mins, mph, inc], j) => out.push({ kind: 'cardio', id, secs: mins * 60, label, mph, inc, round: j + 1, rounds: lv.seg.length }));
  } else if (ex.type === 'move') {
    out.push({ kind: 'ready', id, secs: 5, label: ex.name, round: 1, rounds: 1 });
    out.push({ kind: 'work', id, move: id, secs: 30, round: 1, rounds: 1, mi: 0 });
  } else if (ex.type === 'reps' || ex.type === 'weights') {
    const sets = ro || (lv ? lv.sets : ex.sets), lo = lv ? lv.lo : ex.lo, hi = lv ? lv.hi : ex.hi;
    for (let r = 1; r <= sets; r++) {
      out.push({ kind: ex.type, id, round: r, rounds: sets, lo, hi });
      if (r < sets) out.push({ kind: 'rest', id, secs: restSecs(ex), round: r, rounds: sets, next: `Set ${r + 1} of ${sets}` });
    }
  }
  return out;
}
/* level changed on the intro screen: rebuild that exercise's steps in place */
function rebuildFrom(id) {
  const st = P.steps[P.i]; if (!st || st.id !== id || st.kind !== 'intro') return;
  let end = P.i + 1; while (end < P.steps.length && P.steps[end].id === id && P.steps[end].kind !== 'intro') end++;
  P.steps.splice(P.i, end - P.i, ...exSteps(id, st.ro));
  renderStep();
}

function startWorkout(planKey, single) {
  unlockAudio();
  const { plan, steps } = buildSteps(planKey, single);
  P = { planKey, single, plan, steps, i: 0, results: {}, startedAt: Date.now(), xp: 0, easy: !!plan.easy, blocks: [], walkKcal: 0 };
  player.classList.remove('hidden'); native.awake(true); renderStep();
}
function res(id) {
  if (!P.results[id]) { const ex = EX[id]; P.results[id] = { level: level(id), holds: [], sets: [], bursts: 0, full: true, weight: ex.type === 'weights' ? weightOf(id) : null }; }
  return P.results[id];
}

/* ---------- timer ---------- */
function startTimer(secs, onTick, onDone, countUp) {
  stopTimer();
  TM = { secs, start: performance.now(), paused: false, pausedTotal: 0, pauseAt: 0, onTick, onDone, countUp };
  TM.iv = setInterval(tickTimer, 100); tickTimer();
}
const elapsed = () => TM ? ((TM.paused ? TM.pauseAt : performance.now()) - TM.start - TM.pausedTotal) / 1000 : 0;
function tickTimer() {
  if (!TM || TM.paused) return;
  const el = elapsed();
  if (TM.countUp) { TM.onTick(el, null); if (el >= TM.secs) { const f = TM.onDone; stopTimer(); f(el); } return; }
  const rem = Math.max(0, TM.secs - el); TM.onTick(el, rem);
  if (rem <= 0) { const f = TM.onDone; stopTimer(); f(el); }
}
function stopTimer() { if (TM) { clearInterval(TM.iv); TM = null; } }
function togglePause() {
  if (!TM) return false;
  if (TM.paused) { TM.pausedTotal += performance.now() - TM.pauseAt; TM.paused = false; }
  else { TM.pauseAt = performance.now(); TM.paused = true; }
  return TM.paused;
}

/* ---------- player rendering ---------- */
const CIRC = 2 * Math.PI * 110;
function ring(cls) {
  return `<div class="ring ${cls}" id="ring"><svg viewBox="0 0 250 250"><circle class="bg" cx="125" cy="125" r="110"/>
    <circle class="fg" id="arc" cx="125" cy="125" r="110" stroke-dasharray="${CIRC}" stroke-dashoffset="0"/></svg>
    <div class="mid"><div class="big" id="big">0</div><div class="lbl" id="lbl"></div></div></div>`;
}
function setRing(frac, big, lbl) {
  const a = $('#arc'); if (a) a.style.strokeDashoffset = String(CIRC * (1 - Math.max(0, Math.min(1, frac))));
  const b = $('#big'); if (b && big != null) b.textContent = big;
  const l = $('#lbl'); if (l && lbl != null) l.textContent = lbl;
}
function dots(st, kind) {
  if (!st.rounds || st.rounds < 2) return '';
  let h = ''; for (let r = 1; r <= st.rounds; r++) h += `<i class="${r < st.round || (r === st.round && kind === 'rest') ? 'd' : r === st.round ? 'c' : ''}"></i>`;
  return `<div class="dots">${h}</div>`;
}
function exIndex() {
  const intros = P.steps.map((s, i) => s.kind === 'intro' ? i : -1).filter(i => i >= 0);
  const cur = intros.filter(i => i <= P.i).length;
  return `${Math.max(1, cur)} of ${intros.length}`;
}
function shell(inner, timed = true) {
  const pct = Math.round(P.i / Math.max(1, P.steps.length - 1) * 100);
  player.innerHTML = `<div class="p-top"><button class="btn small" id="pX">✕</button>
    <div class="p-step">${P.test ? 'Push-up test' : `${P.plan.icon} ${P.plan.name} · move ${exIndex()}`}</div>
    <button class="btn small" id="pPause">⏸</button></div>
    <div class="p-bar"><i style="width:${pct}%"></i></div>${inner}`;
  $('#pX').onclick = exitPrompt;
  $('#pPause').onclick = () => { const p = togglePause(); $('#pPause').textContent = p ? '▶' : '⏸'; if (p) toast('Paused', 1200); };
  if (!timed) $('#pPause').style.visibility = 'hidden';
}
function next() { stopTimer(); P.i++; renderStep(); }
function exitPrompt() {
  const wasPaused = TM && TM.paused; if (TM && !wasPaused) togglePause();
  modal(`<h3>End ${P.test ? 'the test' : 'the workout'}?</h3><p class="small muted">${P.test ? '' : 'Anything you finished is saved and earns XP.'}</p>`,
    [{ label: 'Keep going', cls: 'primary', fn: () => { if (TM && TM.paused && !wasPaused) togglePause(); } },
     { label: 'End', fn: () => P.test ? closePlayer() : finishWorkout(false) }]);
}
function closePlayer() { stopTimer(); native.awake(false); player.classList.add('hidden'); player.innerHTML = ''; P = null; if (window.pendingReload) { location.reload(); return; } render(); }

function renderStep() {
  const st = P.steps[P.i]; if (!st) return closePlayer();
  const ex = st.id ? EX[st.id] : null;
  const easy = P.easy;
  if (!P.test && st.kind !== 'intro' && st.kind !== 'summary') {
    const cat = st.kind === 'cardio' ? 'walk' : 'strength', lb = P.blocks[P.blocks.length - 1];
    if (!lb || lb.cat !== cat) P.blocks.push({ cat, start: Date.now(), id: st.id });
  }
  switch (st.kind) {
    case 'intro': {
      stopTimer();
      shell(`<div class="p-name">${ex.icon} ${ex.name}</div>
        <div class="p-variant">${ex.type === 'weights' ? `${ex.sets} × ${ex.lo}–${ex.hi} reps` : ex.type === 'flow' ? '2 easy minutes' : variant(st.id)}</div>
        <div class="small muted">${exDetail(st.id, st.ro)}</div>
        ${levelPicker(st.id) && ex.type !== 'flow' ? levelPicker(st.id) : ''}
        ${ex.type === 'weights' ? `<div class="weight"><span>Dumbbells:</span><input type="number" inputmode="decimal" id="wt" value="${weightOf(st.id)}"><span>lb</span></div>` : ''}
        <div class="vwrap mini-video">${videoBox(st.id)}</div>
        <details ${P.i === 0 || ex.type === 'flow' ? '' : 'open'}><summary>How to do it</summary><ul class="cues small">${(ex.type === 'flow' ? ex.steps.map(s => `${s.name}: ${s.cue}`) : ex.cues).map(c => `<li>${c}</li>`).join('')}</ul></details>
        ${easy ? '<p class="small" style="color:var(--purple)">Express day: keep it at about a 5/10.</p>' : ''}
        <div class="p-actions"><button class="btn" id="skip">Skip</button><button class="btn primary" id="startEx">Start ▶</button></div>`, false);
      const wt = $('#wt'); if (wt) wt.onchange = () => { const v = parseFloat(wt.value); if (v > 0) { S.weights[st.id] = v; save(); res(st.id).weight = v; } };
      $('#startEx').onclick = () => { unlockAudio(); if (wt) { const v = parseFloat(wt.value); if (v > 0) { S.weights[st.id] = v; save(); } } next(); };
      $('#skip').onclick = () => { stopTimer(); let j = P.i + 1; while (j < P.steps.length && P.steps[j].kind !== 'intro' && P.steps[j].kind !== 'summary') j++; P.i = j; renderStep(); };
      native.say(`${ex.name}. ${ex.type === 'weights' || ex.type === 'flow' ? '' : variant(st.id)}`);
      break;
    }
    case 'flow': case 'ready': case 'rest': {
      const isRest = st.kind === 'rest';
      const title = st.kind === 'flow' ? st.label : isRest ? 'Rest' : st.label;
      const cue = st.kind === 'flow' ? st.cue : isRest ? `Up next: ${st.next}${ex.type === 'hold' || ex.type === 'hold2' ? ` · round ${st.round + 1} of ${st.rounds}` : ''}` : (ex.cues[0] || '');
      shell(`<div class="p-name">${ex.icon} ${st.kind === 'flow' ? 'Warm-up' : ex.name}</div>
        <div class="p-variant">${st.kind === 'flow' ? `${st.round} of ${st.rounds}` : ex.type === 'weights' ? `${weightOf(st.id)} lb` : variant(st.id)}</div>
        <div class="p-center">${ring(isRest || st.kind === 'ready' ? 'rest' : '')}${dots(st, isRest ? 'rest' : '')}
          <div class="p-cue">${cue}</div></div>
        <div class="p-actions">${isRest ? '<button class="btn" id="plus">+15 s</button>' : ''}<button class="btn" id="skipT">${isRest ? 'Skip rest' : 'Skip'} ⏭</button></div>`);
      let lastWhole = null;
      if (st.kind === 'ready') native.say(st.label);
      if (isRest) native.say(`Rest. ${st.next}.`);
      if (st.kind === 'flow') native.say(st.label);
      startTimer(st.secs, (el, rem) => {
        const w = Math.ceil(rem);
        setRing(rem / TM.secs, w, st.kind === 'flow' ? 'warm-up' : isRest ? 'rest' : 'get ready');
        if (w !== lastWhole) { lastWhole = w; if (w <= 3 && w > 0 && st.kind !== 'flow') sfx.tick(); }
      }, () => { if (st.kind !== 'flow') sfx.go(); else beep(880, 0.1); next(); });
      const plus = $('#plus'); if (plus) plus.onclick = () => { if (TM) TM.secs += 15; };
      $('#skipT').onclick = () => { if (st.kind !== 'flow') sfx.go(); next(); };
      break;
    }
    case 'hold': {
      const r = res(st.id);
      shell(`<div class="p-name">${ex.icon} ${ex.name}${st.side ? ` · ${st.side === 'L' ? 'Left' : 'Right'} leg` : ''}</div>
        <div class="p-variant">${variant(st.id)}</div>
        <div class="p-center">${ring('')}${dots(st, '')}<div class="p-cue" id="cue">${ex.cues[0]}</div></div>
        <div class="p-actions"><button class="btn" id="broke">Form broke — stop</button></div>`);
      native.say(st.side ? 'Hold. Stay low.' : 'Hold. Push hard.');
      let lastWhole = null, cueI = 0;
      const recordHold = secs => {
        const s = Math.round(secs);
        r.holds.push(st.side ? { side: st.side, secs: s } : s);
        if (!P.test) S.best[st.id] = Math.max(S.best[st.id] || 0, s);
      };
      startTimer(st.secs, (el, rem) => {
        const w = Math.ceil(rem);
        const fight = rem <= 5;
        $('#ring').classList.toggle('fight', fight);
        setRing(rem / st.secs, w, fight ? (easy ? 'finish strong' : 'fight!') : 'hold');
        if (w !== lastWhole) {
          lastWhole = w;
          const c = $('#cue');
          if (fight) { c.className = 'p-cue fight'; c.textContent = easy ? 'Finish strong. Keep breathing.' : 'FIGHT! Last 5 — make it a 7 out of 10.'; if (w > 0) sfx.fight(); }
          else if (Math.floor(el) > 0 && Math.floor(el) % 6 === 0) { cueI = (cueI + 1) % ex.cues.length; c.className = 'p-cue'; c.textContent = ex.cues[cueI]; }
          if (w === Math.round(st.secs / 2) && st.secs >= 25) native.say('Halfway. Keep pushing.');
          if (w === 10 && st.secs >= 20) native.say('Ten seconds.');
          if (w === 5) native.say(easy ? 'Five. Finish strong.' : 'Five. Fight!');
        }
      }, () => { recordHold(st.secs); P.xp += 10; sfx.done(); next(); });
      $('#broke').onclick = () => { const el = elapsed(); r.full = false; recordHold(el); P.xp += Math.round(10 * Math.min(1, el / st.secs)); sfx.done(); next(); };
      break;
    }
    case 'burst': {
      const r = res(st.id);
      shell(`<div class="p-name">${ex.icon} ${st.label}</div><div class="p-variant">Burst ${st.round} of ${st.rounds}</div>
        <div class="p-center">${ring('fight')}${dots(st, '')}<div class="p-cue fight">${easy ? 'Strong push, breathe out' : 'ALL OUT! Breathe OUT and push!'}</div></div>
        <div class="p-actions"><button class="btn" id="skipT">Done early</button></div>`);
      native.say(easy ? 'Push.' : 'Go! All out!');
      startTimer(st.secs, (el, rem) => setRing(rem / st.secs, Math.ceil(rem), 'all out'),
        () => { r.bursts++; P.xp += 4; sfx.done(); native.say('Relax.'); next(); });
      $('#skipT').onclick = () => { r.bursts++; P.xp += 4; next(); };
      break;
    }
    case 'reps': case 'weights': {
      const r = res(st.id);
      const prev = r.sets.length ? r.sets[r.sets.length - 1] : st.lo;
      shell(`<div class="p-name">${ex.icon} ${ex.name}</div>
        <div class="p-variant">${st.kind === 'reps' ? variant(st.id) : `${weightOf(st.id)} lb dumbbells`}</div>
        <div class="p-center" style="min-height:240px">
          <div class="lbl muted" style="letter-spacing:2px">SET ${st.round} OF ${st.rounds} · TARGET ${st.lo}–${st.hi}</div>
          <div class="stepper"><button id="minus">−</button><div class="val" id="val">${prev}</div><button id="plusR">+</button></div>
          <div class="small muted">Do your set, then enter the reps you got.</div>
          ${st.kind === 'weights' ? `<div class="weight"><span>Weight</span><input type="number" inputmode="decimal" id="wt" value="${weightOf(st.id)}"><span>lb</span></div>` : ''}
          ${dots(st, '')}
        </div>
        <details><summary>Form cues & video</summary><ul class="cues small">${ex.cues.map(c => `<li>${c}</li>`).join('')}</ul><div class="vwrap">${videoBox(st.id)}</div></details>
        <div class="p-actions"><button class="btn primary" id="doneSet">✓ Set done</button></div>`, false);
      let v = prev;
      $('#minus').onclick = () => { v = Math.max(0, v - 1); $('#val').textContent = v; };
      $('#plusR').onclick = () => { v++; $('#val').textContent = v; };
      $('#doneSet').onclick = () => {
        if (st.kind === 'weights') { const w = parseFloat($('#wt').value); if (w > 0) { S.weights[st.id] = w; r.weight = w; save(); } }
        r.sets.push(v); P.xp += 10;
        if (ex.type === 'reps') S.best[st.id] = Math.max(S.best[st.id] || 0, v);
        sfx.done(); next();
      };
      break;
    }
    case 'work': {
      const r = res(st.id), mv = EX[st.move];
      shell(`<div class="p-name">${mv.icon} ${mv.name}</div>
        <div class="p-variant">${ex.type === 'circuit' ? `${ex.name} · round ${st.round} of ${st.rounds}` : 'Practice · 30 seconds'}</div>
        <div class="p-center">${ring('')}${dots(st, '')}<div class="p-cue">${mv.cues[0]}</div><div class="small muted" style="text-align:center">${mv.cues[1] || ''}</div></div>
        <div class="p-actions"><button class="btn" id="skipT">Skip ⏭</button></div>`);
      native.say(`${mv.name}. Go!`);
      let lastWhole = null;
      startTimer(st.secs, (el, rem) => {
        const w = Math.ceil(rem); setRing(rem / st.secs, w, 'work');
        if (w !== lastWhole) { lastWhole = w; if (w <= 3 && w > 0) sfx.tick(); }
      }, () => { r.done = (r.done || 0) + 1; P.xp += 6; sfx.done(); next(); });
      $('#skipT').onclick = () => { r.full = false; next(); };
      break;
    }
    case 'cardio': {
      const r = res(st.id);
      const fmt = s => `${Math.floor(s / 60)}:${pad(Math.floor(s % 60))}`;
      shell(`<div class="p-name">${ex.icon} ${ex.name}</div><div class="p-variant">${variant(st.id)}</div>
        <div class="p-center">${ring('cardio')}${dots(st, '')}
          <div class="p-cue"><b>${st.label}</b><div class="tm">${st.mph} mph · ${st.inc}%</div></div>
          <div class="small muted" style="text-align:center" id="cue">${ex.cues[0]}</div></div>
        <div class="p-actions"><button class="btn" id="skipT">Next segment ⏭</button></div>`);
      native.say(`${st.label}. ${st.mph} miles per hour, ${st.inc} percent incline.`);
      let lastWhole = null, cueI = 0;
      startTimer(st.secs, (el, rem) => {
        const w = Math.ceil(rem); setRing(rem / st.secs, fmt(w), st.label);
        if (w !== lastWhole) {
          lastWhole = w;
          if (w <= 3 && w > 0) sfx.tick();
          if (w > 0 && w % 60 === 0 && w !== st.secs) { cueI = (cueI + 1) % ex.cues.length; $('#cue').textContent = ex.cues[cueI]; }
          if (w === 60 && st.secs >= 180) native.say('One minute left.');
        }
      }, () => { r.mins = (r.mins || 0) + st.secs / 60; r.done = (r.done || 0) + 1; P.walkKcal += walkKcal(st.mph, st.inc, st.secs / 60); P.xp += Math.round(st.secs / 60) * 2; sfx.go(); next(); });
      $('#skipT').onclick = () => { const el = elapsed(); r.mins = (r.mins || 0) + el / 60; r.full = false; P.walkKcal += walkKcal(st.mph, st.inc, el / 60); P.xp += Math.round(el / 60) * 2; next(); };
      break;
    }
    case 'countup': {
      shell(`<div class="p-name">💪 Push-up test</div><div class="p-variant">Chest a fist off the floor, body straight</div>
        <div class="p-center">${ring('')}<div class="p-cue">Push the floor away. Tap STOP the moment your hips sag or you touch down.</div></div>
        <div class="p-actions"><button class="btn primary" id="stop" style="padding:22px;font-size:22px">STOP</button></div>`);
      native.say('Hold!');
      let lastWhole = null;
      startTimer(180, el => {
        const w = Math.floor(el); setRing((el % 60) / 60, w, 'seconds');
        if (w !== lastWhole) { lastWhole = w; if (w && w % 15 === 0) { sfx.tick(); native.say(`${w} seconds`); } }
      }, el => finishTest(el), true);
      $('#stop').onclick = () => { const el = elapsed(); stopTimer(); finishTest(el); };
      break;
    }
    case 'summary': finishWorkout(true); break;
  }
}

/* ---------- finishing ---------- */
function finishWorkout(completed) {
  stopTimer(); native.awake(false); P.finished = true;
  const k = dkey(), mins = Math.max(1, Math.round((Date.now() - P.startedAt) / 60000));
  const ids = Object.keys(P.results);
  const counts = !P.single;
  const sess = { date: k, plan: P.single ? 'single' : P.planKey, single: P.single || null, completed: completed && counts, mins, xp: P.xp, results: P.results, at: new Date().toISOString() };
  const isCardio = isExtra(P.planKey);
  const firstToday = isCardio ? !extraDone(k, P.planKey) : !doneOn(k);
  let bonus = 0;
  if (sess.completed) { S.sessions.push(sess); if (firstToday) bonus = isCardio ? 25 : 50 + Math.min(50, streak() * 5); }
  else if (ids.length) S.sessions.push(sess);
  sess.xp += bonus;

  /* level-up suggestions and weight bumps */
  const ups = [], notes = [];
  const plannedSets = id => P.steps.filter(s => (s.kind === 'reps' || s.kind === 'weights') && s.id === id).length;
  for (const id of ids) {
    const ex = EX[id], r = P.results[id];
    if (ex.type === 'weights') {
      if (r.sets.length >= plannedSets(id) && r.sets.every(n => n >= ex.hi)) {
        const nw = (r.weight || weightOf(id)) + ex.step; S.weights[id] = nw;
        notes.push(`📈 ${ex.name}: you hit ${ex.hi} on every set. Next time: <b>${nw} lb</b>.`);
      }
      continue;
    }
    if (!ex.levels || ex.type === 'burst' || P.easy) continue;
    const L = r.level, lv = ex.levels[L];
    let clean = false;
    if (ex.type === 'reps') clean = r.sets.length >= plannedSets(id) && r.sets.every(n => n >= lv.hi);
    else if (ex.type === 'circuit' || ex.type === 'cardio') {
      const planned = P.steps.filter(s => (s.kind === 'work' || s.kind === 'cardio') && s.id === id).length;
      clean = r.full && (r.done || 0) >= planned;
    }
    else { const plannedRounds = P.steps.filter(s => s.kind === 'hold' && s.id === id).length; clean = r.full && r.holds.length >= plannedRounds; }
    if (clean && L === level(id)) {
      S.clean[id] = (S.clean[id] || 0) + 1;
      if (S.clean[id] >= 3 && L < 3) ups.push(id);
      else if (L < 3) notes.push(`✅ ${ex.name}: clean session ${S.clean[id]}/3 toward the next level.`);
    }
  }
  save();
  if (sess.xp) addXP(sess.xp);

  /* send to Samsung Health: one session per strength/treadmill block, with an estimated calorie burn */
  const end = Date.now();
  const hs = P.blocks.map((b, i) => ({ b, end: i < P.blocks.length - 1 ? P.blocks[i + 1].start : end }))
    .filter(x => x.end - x.b.start >= 120000)
    .map(({ b, end: e }) => {
      const m = (e - b.start) / 60000, walk = b.cat === 'walk';
      return { title: `Hold Fast · ${walk ? EX[b.id].name : P.single ? EX[P.single].name : P.plan.name}`,
        type: walk ? 'walking' : P.planKey === 'B' ? 'strength' : 'calisthenics',
        start: b.start, end: e, kcal: Math.round(walk ? P.walkKcal : 4.5 * curKg() * m / 60) };
    });
  const kcal = hs.reduce((a, x) => a + x.kcal, 0);
  sess.kcal = kcal; save();
  health.workouts(hs);

  const lines = ids.map(id => {
    const ex = EX[id], r = P.results[id];
    let d = '';
    if (r.holds.length) d = r.holds.map(h => typeof h === 'object' ? `${h.side}${h.secs}` : h).join(' · ') + 's';
    else if (r.sets.length) d = r.sets.join(' · ') + ' reps' + (r.weight ? ` @ ${r.weight} lb` : '');
    else if (r.bursts) d = `${r.bursts} bursts`;
    else if (r.mins) d = `${Math.round(r.mins)} min`;
    else if (r.done) d = `${r.done} intervals`;
    else d = '✓';
    return `<div class="summary-line"><span>${ex.icon} ${ex.name}</span><b>${d}</b></div>`;
  }).join('');
  player.innerHTML = `<div class="p-center" style="justify-content:flex-start;padding-top:20px">
    <div class="levelup"><div class="emoji">${completed ? '🏆' : '⚓'}</div><h2>${completed ? 'Workout complete!' : 'Saved'}</h2>
    <p class="muted">${mins} min · <b style="color:var(--green)">+${sess.xp} XP</b>${bonus ? ` (incl. ${bonus} daily bonus)` : ''} · 🔥 ${streak()} day streak${kcal ? ` · ~${kcal} kcal` : ''}</p></div>
    <div class="card" style="width:100%">${lines || '<p class="small muted">Nothing logged.</p>'}</div>
    ${notes.map(n => `<div class="card small" style="width:100%">${n}</div>`).join('')}
    ${ups.map(id => `<div class="card hero" style="width:100%"><b>⬆️ Ready to level up ${EX[id].name}?</b>
      <div class="small muted">3 clean sessions at ${LEVEL_NAMES[level(id)]}. Next: ${EX[id].levels[level(id) + 1].v}</div>
      <button class="btn primary block" data-up="${id}">Level up</button></div>`).join('')}
    <button class="btn primary block" id="fin" style="margin-top:14px">Done</button></div>`;
  native.say(completed ? 'Workout complete. Great work.' : 'Saved.');
  player.querySelectorAll('[data-up]').forEach(b => b.onclick = () => {
    const id = b.dataset.up; S.levels[id] = level(id) + 1; S.clean[id] = 0; save(); addXP(20);
    b.outerHTML = `<div class="done-badge">Now at ${LEVEL_NAMES[level(id)]} 🎉</div>`;
  });
  $('#fin').onclick = closePlayer;
}

/* ---------- push-up test ---------- */
function startTest(onboarding) {
  unlockAudio();
  P = { test: true, onboarding, plan: { name: 'Test', icon: '📏' }, steps: [
    { kind: 'ready', id: 'pushHold', secs: 8, label: 'Get into the bottom of a push-up' },
    { kind: 'countup' }], i: 0, results: {}, startedAt: Date.now(), xp: 0 };
  player.classList.remove('hidden'); native.awake(true); renderStep();
}
function finishTest(el) {
  native.awake(false); sfx.done(); P.finished = true;
  const secs = Math.round(el), tier = tierFromSecs(secs);
  S.tests.push({ date: dkey(), secs });
  const first = P.onboarding || !S.onboarded;
  if (first) { S.onboarded = true; S.tier = tier; S.levels = {}; S.startDate = dkey(); }
  S.best.pushHold = Math.max(S.best.pushHold || 0, secs);
  save(); addXP(25); nyCheck();
  const msg = ['Under 15 s: start on the easier versions.', '15–30 s: about average. Run the plan as written.', '30–60 s: strong. Add a backpack or feet up.', 'Over a minute: ready for the full L-sit and wall handstand.'][tier];
  native.say(`${secs} seconds.`);
  player.innerHTML = `<div class="p-center"><div class="levelup"><div class="emoji">📏</div><h2>${secs} seconds</h2>
    <p>${msg}</p><p class="muted">Level: <b style="color:var(--green)">${LEVEL_NAMES[tier]}</b></p></div>
    ${!first && tier !== S.tier ? `<button class="btn block" id="apply">Set all moves to ${LEVEL_NAMES[tier]}</button>` : ''}
    <button class="btn primary block" id="fin">${first ? "Let's go ⚓" : 'Done'}</button></div>`;
  const a = $('#apply'); if (a) a.onclick = () => { S.tier = tier; S.levels = {}; S.clean = {}; save(); a.outerHTML = `<div class="done-badge">All moves set to ${LEVEL_NAMES[tier]}</div>`; };
  $('#fin').onclick = () => { closePlayer(); if (first) { tab = 'settings'; go('settings'); toast('Tip: turn on a daily reminder ⏰', 3500); } };
}

/* ---------------- back button (called by Android) ---------------- */
window.handleBack = () => {
  const m = document.querySelector('.modal-wrap'); if (m) { m.remove(); return true; }
  if (!player.classList.contains('hidden')) { if (!P || P.finished) closePlayer(); else exitPrompt(); return true; }
  if (tab === 'library' && libDetail) { libDetail = null; renderLibrary(); return true; }
  if (tab !== 'today') { go('today'); return true; }
  return false;
};
window.onAppResume = () => { if (player.classList.contains('hidden')) render(); health.sync(); };

/* One-time: anyone set up during 2026 starts their program fresh on New Year's Day 2027. */
function nyCheck() { if (S.onboarded && !S.nyStart && S.startDate <= '2026-12-31') { applyStart('2027-01-01'); S.nyStart = true; save(); } }
nyCheck();

render();
health.sync();
if (!N && 'serviceWorker' in navigator && location.protocol !== 'file:') {
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js').catch(() => {});
  /* a new version took over: reload now, or right after the current workout */
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController) return;
    if (P) window.pendingReload = true; else location.reload();
  });
}
})();
