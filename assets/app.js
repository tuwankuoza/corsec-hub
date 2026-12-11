/* Corsec Hub — static demo app. All data lives in this browser's localStorage. */
(() => {
'use strict';

const DIRS = ['CEO', 'COIO', 'CSTO', 'CPO', 'CSCAO', 'CFO', 'CHCO'];
const TYPES = ['Invitation', 'Letter', 'Sponsorship'];
const KEY = 'corsec_hub_v1';
const root = document.getElementById('root');

/* ---------- helpers ---------- */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const mondayOf = d => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); const wd = (x.getDay() + 6) % 7; return addDays(x, -wd); };
// From Friday on, plan for next week; earlier in the week, plan for this week.
const planningMonday = () => mondayOf(addDays(new Date(), 3));
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const fmt = s => { if (!s) return '—'; const d = parse(s); return d.getDate() + ' ' + MON[d.getMonth()]; };
const fmtDay = s => { const d = parse(s); return DAY[d.getDay()] + ' ' + d.getDate() + ' ' + MON[d.getMonth()]; };
const fmtStamp = t => { const d = new Date(t); return d.getDate() + ' ' + MON[d.getMonth()] + ', ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); };
const mins = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const now = () => new Date().toISOString();
const uid = () => Math.random().toString(36).slice(2, 8).toUpperCase();

function toast(msg) {
  const el = document.createElement('div');
  el.className = 'toast'; el.setAttribute('role', 'status'); el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2200);
}

/* ---------- data ---------- */
function seed() {
  // Events are placed in the planning week; received dates and history count back from today.
  const mon = planningMonday();
  const today = new Date();
  const d = n => iso(addDays(mon, n));
  const r = n => iso(addDays(today, n));
  const t = (n, hh) => { const x = addDays(today, n); x.setHours(hh, 15, 0, 0); return x.toISOString(); };
  const route = (dir, status, at) => ({ dir, status, at: at || null, note: '' });
  return {
    items: [
      { id: 'INV-0142', type: 'Invitation', subject: 'Mining sector stakeholder forum', sender: '[Ministry / agency name]', received: r(-3), date: d(3), start: '09:00', end: '12:00', note: 'Panel speaker slot offered. Please confirm by ' + fmt(d(1)) + '.', file: 'Undangan_Forum.pdf', createdBy: 'Secretary, CEO office', closed: false,
        routes: [route('CEO', 'waiting'), route('CSTO', 'accepted', t(-2, 8))],
        activity: [{ at: t(-3, 10), text: 'Logged by Secretary, CEO office' }, { at: t(-3, 10), text: 'Routed to CEO, CSTO · Corsec copied' }, { at: t(-2, 8), text: 'CSTO accepted' }] },
      { id: 'LET-0088', type: 'Letter', subject: 'Request for audience – regional government', sender: '[Regional office]', received: r(-2), date: '', start: '', end: '', note: '', file: '', createdBy: 'Corsec', closed: false, routes: [],
        activity: [{ at: t(-2, 9), text: 'Logged by Corsec' }] },
      { id: 'SPO-0031', type: 'Sponsorship', subject: 'Community sports event sponsorship', sender: '[Community organisation]', received: r(-2), date: d(40), start: '08:00', end: '12:00', note: 'Requested support package attached.', file: 'Proposal_Sponsorship.pdf', createdBy: 'Secretary, CSCAO office', closed: false, routes: [],
        activity: [{ at: t(-2, 11), text: 'Logged by Secretary, CSCAO office' }] },
      { id: 'INV-0139', type: 'Invitation', subject: 'Internal town hall – all directors', sender: 'HC directorate', received: r(-7), date: d(1), start: '14:00', end: '15:30', note: '', file: '', createdBy: 'EA, CHCO office', closed: false,
        routes: DIRS.map(x => route(x, ['CPO', 'CHCO'].includes(x) ? 'waiting' : 'accepted', ['CPO', 'CHCO'].includes(x) ? null : t(-5, 9))),
        activity: [{ at: t(-7, 9), text: 'Logged by EA, CHCO office' }, { at: t(-7, 9), text: 'Routed to all directors · Corsec copied' }] },
      { id: 'INV-0131', type: 'Invitation', subject: 'Industry association annual dinner', sender: '[Association name]', received: r(-10), date: r(-3), start: '19:00', end: '21:30', note: '', file: '', createdBy: 'EA, CFO office', closed: false,
        routes: [route('CFO', 'accepted', t(-9, 10))],
        activity: [{ at: t(-10, 9), text: 'Logged by EA, CFO office' }, { at: t(-9, 10), text: 'CFO accepted' }] },
      { id: 'LET-0079', type: 'Letter', subject: 'Data request – environmental report', sender: '[Agency name]', received: r(-14), date: '', start: '', end: '', note: '', file: '', createdBy: 'Corsec', closed: true,
        routes: [route('CSTO', 'accepted', t(-13, 10))],
        activity: [{ at: t(-14, 9), text: 'Logged by Corsec' }, { at: t(-13, 10), text: 'CSTO accepted' }, { at: t(-11, 15), text: 'Closed — reply sent to sender' }] },
      { id: 'SPO-0024', type: 'Sponsorship', subject: 'University research seminar sponsorship', sender: '[University name]', received: r(-60), date: r(-45), start: '', end: '', note: '', file: '', createdBy: 'Corsec', closed: true,
        routes: [route('CEO', 'accepted', t(-58, 10))],
        activity: [{ at: t(-60, 9), text: 'Logged by Corsec' }, { at: t(-58, 10), text: 'CEO accepted' }, { at: t(-50, 9), text: 'Closed' }] },
    ],
    agenda: [
      { id: 'A1', dir: 'ALL', date: d(0), start: '09:00', end: '10:30', title: 'BOD Weekly Meeting' },
      { id: 'A2', dir: 'CEO', date: d(3), start: '10:00', end: '11:30', title: 'BOC briefing' },
      { id: 'A3', dir: 'CFO', date: d(2), start: '13:00', end: '14:00', title: 'Bank review' },
    ],
  };
}
let db;
function load() { try { db = JSON.parse(localStorage.getItem(KEY)); } catch (e) { db = null; } if (!db || !db.items) { db = seed(); save(); } }
function save() { localStorage.setItem(KEY, JSON.stringify(db)); }
const getItem = id => db.items.find(i => i.id === id);
const log = (it, text) => it.activity.push({ at: now(), text });

/* ---------- user ---------- */
let user = null;
try { user = JSON.parse(sessionStorage.getItem('hub_user')); } catch (e) { user = null; }
const userLabel = () => !user ? '' : user.kind === 'corsec' ? 'Corporate Secretary' : user.kind === 'secretary' ? 'Secretary / EA · ' + user.dir : 'Director · ' + user.dir;
const actor = () => !user ? 'Someone' : user.kind === 'corsec' ? user.name + ' (Corsec)' : user.kind === 'secretary' ? user.name + ' (' + user.dir + ' office)' : user.name + ' (' + user.dir + ')';
const visible = it => !user || user.kind !== 'director' || it.routes.some(r => r.dir === user.dir);

/* ---------- status ---------- */
const OPEN = ['waiting', 'question'];
function statusOf(it) {
  if (it.closed) return { key: 'closed', cls: 'done', label: 'Closed' };
  if (!it.routes.length) return { key: 'new', cls: 'new', label: 'New' };
  const n = it.routes.length, open = it.routes.filter(r => OPEN.includes(r.status)).length;
  if (open) return { key: 'wait', cls: 'wait', label: 'Waiting · ' + (n - open) + ' of ' + n + ' answered' };
  return { key: 'resp', cls: 'ok', label: 'Responded' };
}
const ANSWER = {
  waiting: ['wait', 'Waiting'], question: ['wait', 'Has a question'], accepted: ['ok', 'Accepted'],
  declined: ['no', 'Declined'], delegated: ['done', 'Delegated'],
};

/* ---------- calendar / clash ---------- */
function eventsFor(dir, date) {
  const out = [];
  db.agenda.filter(a => a.date === date && (a.dir === dir || a.dir === 'ALL')).forEach(a => out.push({ title: a.title, start: a.start, end: a.end, kind: 'ok', agenda: true }));
  db.items.filter(i => !i.closed && i.date === date).forEach(i => {
    const r = i.routes.find(r => r.dir === dir && (r.status === 'accepted' || OPEN.includes(r.status)));
    if (r) out.push({ title: i.subject, start: i.start, end: i.end, kind: r.status === 'accepted' ? 'ok' : 'wait', id: i.id });
  });
  return out.sort((a, b) => (a.start || '99').localeCompare(b.start || '99'));
}
const overlaps = (a, b) => a.start && b.start && mins(a.start) < mins(b.end || b.start) && mins(b.start) < mins(a.end || a.start);
function hasClash(list) { for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) if (overlaps(list[i], list[j])) return true; return false; }
function clashesFor(it, dir) {
  if (!it.date || !it.start) return [];
  const me = { start: it.start, end: it.end };
  return eventsFor(dir, it.date).filter(e => e.id !== it.id && overlaps(me, e));
}

/* ---------- shell ---------- */
const icon = {
  inbox: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5h13L22 12v7H2v-7z"/></svg>',
  cal: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4"/></svg>',
  rep: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
  plus: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  warn: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none;margin-top:1px"><path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/></svg>',
  file: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg>',
};
function shell(active, inner) {
  const canLog = user.kind !== 'director';
  const link = (href, key, ic, label) => `<a class="item${active === key ? ' active' : ''}" href="${href}"${active === key ? ' aria-current="page"' : ''}>${ic}${label}</a>`;
  root.innerHTML = `<div class="shell">
    <nav class="nav" aria-label="Main">
      <div class="brand"><div class="logo">C</div>Corsec Hub</div>
      ${canLog ? `<a class="item cta" href="#/new">${icon.plus}Log new item</a>` : ''}
      ${link('#/inbox', 'inbox', icon.inbox, user.kind === 'director' ? 'My items' : 'Inbox')}
      ${link('#/calendar', 'calendar', icon.cal, 'Board calendar')}
      ${user.kind !== 'director' ? link('#/reports', 'reports', icon.rep, 'Reports') : ''}
      <div class="who">Signed in as<b>${esc(user.name)}</b>${esc(userLabel())}<br><button type="button" id="logout">Sign out</button></div>
    </nav>
    <main class="main" id="main">${inner}</main>
  </div>`;
  document.getElementById('logout').onclick = () => { sessionStorage.removeItem('hub_user'); location.href = 'index.html'; };
  document.getElementById('main').focus?.();
}

/* ---------- inbox ---------- */
const inboxState = { status: 'all', type: 'all', q: '', mine: false };
function viewInbox() {
  const items = db.items.filter(visible);
  const count = k => items.filter(i => statusOf(i).key === k).length;
  const kpi = (k, label, color) => `<button type="button" class="kpi" data-k="${k}" aria-pressed="${inboxState.status === k}"><span style="color:${color}">${label}</span><b>${count(k)}</b></button>`;
  const typeBtn = t => `<button type="button" class="pill" data-t="${t}" aria-pressed="${inboxState.type === t}">${t === 'all' ? 'All types' : t + 's'}</button>`;
  const dirLabel = user.kind === 'director' ? 'My items' : 'Inbox';
  shell('inbox', `
    <div class="head">
      <div><h1>${dirLabel}</h1><p class="muted">${user.kind === 'director' ? 'Everything routed to you.' : 'Every letter, invitation and sponsorship request, from every directorate.'}</p></div>
      <label class="search"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5A6B6B" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg><span class="sr-only">Search</span><input type="search" id="q" placeholder="Search sender, subject, director…" value="${esc(inboxState.q)}"></label>
    </div>
    <div class="kpis">${kpi('new', 'New · needs routing', '#1D4ED8')}${kpi('wait', 'Waiting for director', '#7A4E00')}${kpi('resp', 'Responded', '#00625F')}${kpi('closed', 'Closed', '#3F4A55')}</div>
    <div class="pills">${['all'].concat(TYPES).map(typeBtn).join('')}
      ${user.kind === 'secretary' ? `<button type="button" class="pill" id="mine" aria-pressed="${inboxState.mine}">My director (${esc(user.dir)})</button>` : ''}
      ${inboxState.status !== 'all' ? '<button type="button" class="pill" id="clear">✕ Clear status filter</button>' : ''}
    </div>
    <div class="tablebox"><table class="t">
      <thead><tr><th scope="col" style="width:12%">Type</th><th scope="col" style="width:36%">Subject &amp; sender</th><th scope="col" style="width:12%">Event date</th><th scope="col" style="width:20%">Routed to</th><th scope="col" style="width:20%">Status</th></tr></thead>
      <tbody id="rows"></tbody>
    </table></div>`);
  const rows = () => {
    const q = inboxState.q.toLowerCase();
    const list = items.filter(i =>
      (inboxState.status === 'all' || statusOf(i).key === inboxState.status) &&
      (inboxState.type === 'all' || i.type === inboxState.type) &&
      (!inboxState.mine || i.routes.some(r => r.dir === user.dir)) &&
      (!q || [i.subject, i.sender, i.id, i.routes.map(r => r.dir).join(' ')].join(' ').toLowerCase().includes(q))
    ).sort((a, b) => b.received.localeCompare(a.received));
    document.getElementById('rows').innerHTML = list.length ? list.map(i => {
      const s = statusOf(i);
      const href = user.kind === 'director' && i.routes.some(r => r.dir === user.dir && OPEN.includes(r.status)) ? `#/respond/${i.id}/${user.dir}` : `#/item/${i.id}`;
      return `<tr><td>${esc(i.type)}</td>
        <td><a class="subject" href="${href}">${esc(i.subject)}</a><span class="muted small">${esc(i.sender)} · received ${fmt(i.received)}</span></td>
        <td>${fmt(i.date)}</td>
        <td>${i.routes.length ? (i.routes.length === DIRS.length ? 'All BOD' : esc(i.routes.map(r => r.dir).join(', '))) : '<span class="muted">Not routed yet</span>'}</td>
        <td><span class="chip ${s.cls}">${s.label}</span></td></tr>`;
    }).join('') : '<tr><td colspan="5" class="empty">Nothing here. Try another filter.</td></tr>';
  };
  rows();
  document.getElementById('q').addEventListener('input', e => { inboxState.q = e.target.value; rows(); });
  root.querySelectorAll('.kpi').forEach(b => b.onclick = () => { inboxState.status = inboxState.status === b.dataset.k ? 'all' : b.dataset.k; viewInbox(); });
  root.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { inboxState.type = b.dataset.t; viewInbox(); });
  const mine = document.getElementById('mine'); if (mine) mine.onclick = () => { inboxState.mine = !inboxState.mine; viewInbox(); };
  const clear = document.getElementById('clear'); if (clear) clear.onclick = () => { inboxState.status = 'all'; viewInbox(); };
}

/* ---------- new item ---------- */
function viewNew() {
  if (user.kind === 'director') { location.hash = '#/inbox'; return; }
  const preset = user.kind === 'secretary' ? [user.dir] : [];
  shell('new', `
    <div style="max-width:760px;display:flex;flex-direction:column;gap:24px">
      <div><h1>Log a new item</h1><p class="muted" style="margin-top:6px">Takes under a minute. Everyone you route it to gets the same notice.</p></div>
      <form id="f" class="card" style="padding:24px;gap:20px" novalidate>
        <div class="field"><span>1. What is it?</span>
          <div class="seg" role="group" aria-label="Type">${TYPES.map((t, i) => `<button type="button" data-type="${t}" aria-pressed="${i === 0}">${t}</button>`).join('')}</div>
        </div>
        <label class="field"><span>2. Subject</span><input class="input" id="subject" placeholder="e.g. Invitation to mining sector forum" required></label>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px">
          <label class="field"><span>From (sender)</span><input class="input" id="sender" placeholder="Institution or person" required></label>
          <label class="field"><span>Event date <em>(if any)</em></span><input class="input" id="date" type="date"></label>
        </div>
        <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px">
          <label class="field"><span>Starts <em>(optional)</em></span><input class="input" id="start" type="time"></label>
          <label class="field"><span>Ends <em>(optional)</em></span><input class="input" id="end" type="time"></label>
        </div>
        <label class="field"><span>Attachment <em>(demo: only the file name is kept)</em></span><input class="input" id="file" type="file" style="padding:9px 12px"></label>
        <div class="field"><span>3. Route to <em>— tap every director who should know</em></span>
          <div class="pills" role="group" aria-label="Directors">${DIRS.map(d => `<button type="button" class="toggle" data-dir="${d}" aria-pressed="${preset.includes(d)}">${d}</button>`).join('')}</div>
          <span class="muted small">Corsec is always copied automatically. Leave empty to let Corsec route it.</span>
        </div>
        <label class="field"><span>Note to director <em>(optional)</em></span><textarea class="input" id="note" rows="3" placeholder="Anything they should know before deciding"></textarea></label>
        <p class="error" id="err" role="alert" hidden></p>
        <div style="display:flex;flex-wrap:wrap;gap:12px">
          <button class="btn primary big" type="submit" id="send">Send</button>
          <a class="btn link" href="#/inbox">Cancel</a>
        </div>
      </form>
    </div>`);
  const f = document.getElementById('f');
  const sendBtn = document.getElementById('send');
  const picked = () => [...f.querySelectorAll('[data-dir][aria-pressed="true"]')].map(b => b.dataset.dir);
  const label = () => { const n = picked().length; sendBtn.textContent = n ? `Send to ${n} director${n > 1 ? 's' : ''}` : 'Save for Corsec to route'; };
  label();
  f.querySelectorAll('[data-type]').forEach(b => b.onclick = () => f.querySelectorAll('[data-type]').forEach(x => x.setAttribute('aria-pressed', x === b)));
  f.querySelectorAll('[data-dir]').forEach(b => b.onclick = () => { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); label(); });
  f.onsubmit = e => {
    e.preventDefault();
    const v = id => document.getElementById(id).value.trim();
    const err = document.getElementById('err');
    if (!v('subject') || !v('sender')) { err.textContent = 'Please fill in the subject and the sender.'; err.hidden = false; return; }
    if (v('start') && !v('date')) { err.textContent = 'Add the event date for this time.'; err.hidden = false; return; }
    const type = f.querySelector('[data-type][aria-pressed="true"]').dataset.type;
    const fileEl = document.getElementById('file');
    const dirs = picked();
    const it = {
      id: type.slice(0, 3).toUpperCase() + '-' + uid(), type, subject: v('subject'), sender: v('sender'),
      received: iso(new Date()), date: v('date'), start: v('start'), end: v('end') || v('start'), note: v('note'),
      file: fileEl.files[0] ? fileEl.files[0].name : '', createdBy: actor(), closed: false,
      routes: dirs.map(d => ({ dir: d, status: 'waiting', at: null, note: '' })), activity: [],
    };
    log(it, 'Logged by ' + actor());
    if (dirs.length) log(it, 'Routed to ' + dirs.join(', ') + ' · Corsec copied');
    db.items.push(it); save();
    toast(dirs.length ? 'Sent to ' + dirs.join(', ') : 'Saved — Corsec will route it');
    location.hash = '#/item/' + it.id;
  };
}

/* ---------- detail ---------- */
function viewDetail(id) {
  const it = getItem(id);
  if (!it || !visible(it)) { shell('inbox', '<div class="empty">Item not found. <a href="#/inbox">Back to inbox</a></div>'); return; }
  const s = statusOf(it);
  const n = it.routes.length, answered = it.routes.filter(r => !OPEN.includes(r.status)).length;
  const step = (done, part, title, sub) => `<li><div class="bar${part ? ' part' : ''}"><i style="width:${done ? 100 : part ? Math.round(100 * answered / n) : 0}%"></i></div><b${done || part ? '' : ' class="muted"'}>${done ? '✓ ' : ''}${title}</b><span class="muted small">${sub}</span></li>`;
  const first = it.activity[0];
  const routedAct = it.activity.find(a => a.text.startsWith('Routed'));
  const canEdit = user.kind !== 'director';
  const free = DIRS.filter(d => !it.routes.some(r => r.dir === d));
  const whoRows = it.routes.map(r => {
    const [cls, lab] = ANSWER[r.status];
    const clash = OPEN.includes(r.status) ? clashesFor(it, r.dir) : [];
    const sub = OPEN.includes(r.status) ? 'Waiting' + (clash.length ? ' · clash with ' + clash.map(c => c.title).join(', ') : '') : lab + (r.at ? ' · ' + fmtStamp(r.at) : '');
    const respondLink = OPEN.includes(r.status) && !it.closed && (canEdit || user.dir === r.dir)
      ? `<a class="btn link small" href="#/respond/${it.id}/${r.dir}">${user.kind === 'director' ? 'Answer now' : 'Open director link'}</a>` : '';
    return `<div class="who-row${OPEN.includes(r.status) ? ' waiting' : ''}"><div style="display:flex;flex-direction:column;gap:2px"><b>${r.dir}</b><span class="small muted">${esc(sub)}${r.note ? ' — “' + esc(r.note) + '”' : ''}</span></div><div style="display:flex;align-items:center;gap:8px">${respondLink}<span class="chip ${cls}">${lab}</span></div></div>`;
  }).join('') || '<p class="muted">Not routed yet. Pick directors below.</p>';
  shell('inbox', `
    <div class="head" style="align-items:flex-start">
      <div style="display:flex;flex-direction:column;gap:8px">
        <span class="chip new" style="align-self:flex-start">${esc(it.type)} · #${esc(it.id)}</span>
        <h1>${esc(it.subject)}</h1>
        <span class="muted">${esc(it.sender)}${it.date ? ' · ' + fmtDay(it.date) + (it.start ? ', ' + it.start + (it.end && it.end !== it.start ? '–' + it.end : '') : '') : ''} · logged by ${esc(it.createdBy)}</span>
      </div>
      ${canEdit ? `<div style="display:flex;gap:10px;flex-wrap:wrap">
        ${!it.closed && n > answered ? '<button type="button" class="btn" id="remind">Send reminder</button>' : ''}
        <button type="button" class="btn ${it.closed ? '' : 'primary'}" id="close">${it.closed ? 'Reopen' : 'Close item'}</button>
      </div>` : ''}
    </div>
    <ol class="steps">
      ${step(true, false, 'Logged', first ? fmtStamp(first.at) : '')}
      ${step(n > 0, false, 'Routed', n ? (routedAct ? fmtStamp(routedAct.at) + ' · ' : '') + n + ' director' + (n > 1 ? 's' : '') : 'Waiting for Corsec')}
      ${step(n > 0 && answered === n, n > 0 && answered < n && answered > 0, n && answered < n ? 'Responded · ' + answered + ' of ' + n : 'Responded', n && answered < n ? 'Waiting for ' + it.routes.filter(r => OPEN.includes(r.status)).map(r => r.dir).join(', ') : '')}
      ${step(it.closed, false, 'Closed', it.closed ? 'Done' : 'Reply sent to sender')}
    </ol>
    <div class="cols">
      <section style="display:flex;flex-direction:column;gap:16px">
        <div class="card"><h2>Who needs to answer</h2>${whoRows}
          ${canEdit && !it.closed && free.length ? `<div style="display:flex;flex-direction:column;gap:8px"><span class="small muted">Add directors</span><div class="pills">${free.map(d => `<button type="button" class="toggle" data-add="${d}" aria-pressed="false">${d}</button>`).join('')}</div><button type="button" class="btn" id="route" style="align-self:flex-start" disabled>Route to selected</button></div>` : ''}
        </div>
        <div class="card"><h2>Attachment &amp; note</h2>
          ${it.file ? `<div style="display:flex;align-items:center;gap:10px;padding:12px;border:1px solid var(--line);border-radius:10px;font-weight:600">${icon.file}${esc(it.file)}</div>` : '<p class="muted">No attachment.</p>'}
          ${it.note ? `<p style="color:#3F5554">${esc(it.note)}</p>` : ''}
        </div>
      </section>
      <section class="card"><h2>Activity</h2>
        <div class="timeline">${it.activity.slice().reverse().map(a => `<div><span class="dot${/clash|question|declined/i.test(a.text) ? ' warn' : ''}"></span><span><b>${esc(a.text)}</b><br><span class="muted">${fmtStamp(a.at)}</span></span></div>`).join('')}</div>
        <form id="cf" class="field" style="margin-top:4px"><span>Add a comment</span><div style="display:flex;gap:8px"><input class="input" id="comment" placeholder="Visible to everyone on this item"><button class="btn" type="submit">Post</button></div></form>
      </section>
    </div>`);
  const remind = document.getElementById('remind');
  if (remind) remind.onclick = () => { const w = it.routes.filter(r => OPEN.includes(r.status)).map(r => r.dir); log(it, 'Reminder sent to ' + w.join(', ')); save(); toast('Reminder sent to ' + w.join(', ')); viewDetail(id); };
  const close = document.getElementById('close');
  if (close) close.onclick = () => { it.closed = !it.closed; log(it, (it.closed ? 'Closed' : 'Reopened') + ' by ' + actor()); save(); viewDetail(id); };
  const routeBtn = document.getElementById('route');
  root.querySelectorAll('[data-add]').forEach(b => b.onclick = () => { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); routeBtn.disabled = !root.querySelector('[data-add][aria-pressed="true"]'); });
  if (routeBtn) routeBtn.onclick = () => {
    const dirs = [...root.querySelectorAll('[data-add][aria-pressed="true"]')].map(b => b.dataset.add);
    dirs.forEach(d => it.routes.push({ dir: d, status: 'waiting', at: null, note: '' }));
    log(it, 'Routed to ' + dirs.join(', ') + ' by ' + actor() + ' · Corsec copied');
    dirs.forEach(d => { const c = clashesFor(it, d); if (c.length) log(it, 'Clash detected for ' + d + ' — ' + c.map(x => x.title).join(', ')); });
    save(); toast('Routed to ' + dirs.join(', ')); viewDetail(id);
  };
  document.getElementById('cf').onsubmit = e => { e.preventDefault(); const c = document.getElementById('comment').value.trim(); if (!c) return; log(it, actor() + ': ' + c); save(); viewDetail(id); };
}

/* ---------- calendar ---------- */
let weekOffset = 0;
function viewCalendar() {
  const mon = addDays(planningMonday(), weekOffset * 7);
  const days = [0, 1, 2, 3, 4].map(i => iso(addDays(mon, i)));
  const today = iso(new Date());
  const rows = ['ALL'].concat(user.kind === 'director' ? [user.dir] : DIRS);
  const ev = e => {
    const txt = `<b>${e.start || 'All day'}</b> ${esc(e.title)}`;
    return e.id ? `<a class="ev ${e.kind}" href="#/item/${e.id}">${txt}</a>` : `<div class="ev ${e.kind}">${txt}</div>`;
  };
  let cells = '<div class="colhead rowhead">Director</div>' + days.map(d => `<div class="colhead${d === today ? ' today' : ''}">${fmtDay(d)}${d === today ? ' · today' : ''}</div>`).join('');
  rows.forEach(dir => {
    cells += `<div class="rowhead${dir === 'ALL' ? ' shared' : ''}">${dir === 'ALL' ? 'All BOD' : dir}</div>`;
    days.forEach(d => {
      const list = dir === 'ALL' ? db.agenda.filter(a => a.dir === 'ALL' && a.date === d).map(a => ({ title: a.title, start: a.start, end: a.end, kind: 'ok' })) : eventsFor(dir, d).filter(e => !(e.agenda && db.agenda.some(a => a.dir === 'ALL' && a.title === e.title && a.date === d)));
      const clash = dir !== 'ALL' && hasClash(eventsFor(dir, d));
      cells += `<div class="${dir === 'ALL' ? 'shared' : ''}${clash ? ' clash' : ''}">${list.map(ev).join('')}${clash ? '<span class="small" style="font-weight:700;color:#9A3412">⚠ Clash</span>' : ''}</div>`;
    });
  });
  shell('calendar', `
    <div class="head">
      <div><h1>Board calendar</h1><p class="muted">Every director's commitments in one view — clashes are flagged automatically.</p></div>
      <div style="display:flex;align-items:center;gap:8px">
        <button type="button" class="btn" id="prev" aria-label="Previous week">‹</button>
        <span style="font-weight:600;padding:0 8px">${fmt(days[0])} – ${fmt(days[4])} ${parse(days[4]).getFullYear()}</span>
        <button type="button" class="btn" id="next" aria-label="Next week">›</button>
        ${weekOffset ? '<button type="button" class="btn link" id="thisweek">This week</button>' : ''}
      </div>
    </div>
    <div class="legend"><span><i style="background:var(--brand)"></i>Confirmed</span><span><i style="background:var(--wait-bg);border:1px dashed #B07800"></i>Waiting for answer</span><span><i style="background:var(--no-bg);border:2px solid #C2410C"></i>Clash</span></div>
    <div class="tablebox"><div class="cal">${cells}</div></div>
    ${user.kind !== 'director' ? `<details class="card"><summary style="font-weight:600;cursor:pointer">+ Add a fixed agenda entry (e.g. BOD Weekly, BOC briefing)</summary>
      <form id="af" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;align-items:end;margin-top:12px">
        <label class="field"><span>Who</span><select class="input" id="adir"><option value="ALL">All BOD</option>${DIRS.map(d => `<option>${d}</option>`).join('')}</select></label>
        <label class="field" style="grid-column:span 2"><span>Title</span><input class="input" id="atitle" required></label>
        <label class="field"><span>Date</span><input class="input" id="adate" type="date" value="${days[0]}" required></label>
        <label class="field"><span>Start</span><input class="input" id="astart" type="time" value="09:00" required></label>
        <label class="field"><span>End</span><input class="input" id="aend" type="time" value="10:00" required></label>
        <button class="btn primary" type="submit">Add</button>
      </form></details>` : ''}`);
  document.getElementById('prev').onclick = () => { weekOffset--; viewCalendar(); };
  document.getElementById('next').onclick = () => { weekOffset++; viewCalendar(); };
  const tw = document.getElementById('thisweek'); if (tw) tw.onclick = () => { weekOffset = 0; viewCalendar(); };
  const af = document.getElementById('af');
  if (af) af.onsubmit = e => {
    e.preventDefault();
    const g = id => document.getElementById(id).value.trim();
    if (!g('atitle') || !g('adate') || !g('astart')) return;
    db.agenda.push({ id: 'A' + uid(), dir: g('adir'), date: g('adate'), start: g('astart'), end: g('aend') || g('astart'), title: g('atitle') });
    save(); toast('Added to calendar'); viewCalendar();
  };
}

/* ---------- reports ---------- */
function viewReports() {
  if (user.kind === 'director') { location.hash = '#/inbox'; return; }
  const year = new Date().getFullYear();
  const yearItems = db.items.filter(i => i.received.startsWith(String(year)));
  const byType = TYPES.map(t => [t, yearItems.filter(i => i.type === t).length]);
  const per = DIRS.map(d => {
    const rs = db.items.flatMap(i => i.routes.filter(r => r.dir === d));
    const c = s => rs.filter(r => r.status === s).length;
    return [d, rs.length, c('accepted'), c('declined'), c('delegated'), rs.filter(r => OPEN.includes(r.status)).length];
  });
  const tile = (label, n) => `<div class="kpi" style="cursor:default"><span class="muted">${label}</span><b>${n}</b></div>`;
  shell('reports', `
    <div class="head"><div><h1>Reports</h1><p class="muted">Counts for ${year}, from everything logged in the hub.</p></div>
      <div style="display:flex;gap:10px;flex-wrap:wrap"><button type="button" class="btn" id="export">Download data (JSON)</button><button type="button" class="btn" id="reset">Reset demo data</button></div></div>
    <div class="kpis">${tile('Items logged', yearItems.length)}${byType.map(([t, n]) => tile(t + 's', n)).join('')}</div>
    <div class="tablebox"><table class="t" style="min-width:600px">
      <thead><tr><th scope="col" style="width:20%">Director</th><th scope="col" style="width:16%">Routed</th><th scope="col" style="width:16%">Accepted</th><th scope="col" style="width:16%">Declined</th><th scope="col" style="width:16%">Delegated</th><th scope="col" style="width:16%">Still open</th></tr></thead>
      <tbody>${per.map(r => `<tr><th scope="row" style="background:none;font-size:14px;color:var(--ink)">${r[0]}</th><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td><td>${r[4]}</td><td>${r[5] ? `<span class="chip wait">${r[5]}</span>` : '0'}</td></tr>`).join('')}</tbody>
    </table></div>`);
  document.getElementById('reset').onclick = () => { if (confirm('Replace all data in this browser with the demo data?')) { db = seed(); save(); toast('Demo data restored'); viewReports(); } };
  document.getElementById('export').onclick = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' }));
    a.download = 'corsec-hub-data.json'; a.click(); URL.revokeObjectURL(a.href);
  };
}

/* ---------- director phone view (works without login, like an emailed link) ---------- */
function viewRespond(id, dir) {
  const it = getItem(id);
  const r = it && it.routes.filter(x => x.dir === dir).pop();
  const back = user ? `<a href="#/item/${esc(id)}" style="color:#CFE3E2;font-size:13px">← Back to hub</a>` : '';
  if (!it || !r) { root.innerHTML = `<div class="phone"><header><small>CORSEC HUB</small>This link is no longer valid. ${back}</header></div>`; return; }
  const clash = clashesFor(it, dir);
  const others = it.routes.filter(x => x.dir !== dir).map(x => x.dir);
  const open = OPEN.includes(r.status) && !it.closed;
  const free = DIRS.filter(d => !it.routes.some(x => x.dir === d));
  root.innerHTML = `<div class="phone">
    <header><small>CORSEC HUB · ${open ? 'NEEDS YOUR ANSWER' : 'YOUR ANSWER'} · ${esc(dir)}</small><span style="font-size:14px;color:#CFE3E2">Opened from email / WhatsApp link</span> ${back}</header>
    <div class="body">
      <div class="card" style="border-radius:16px">
        <span class="chip new" style="align-self:flex-start">${esc(it.type)}</span>
        <h1 style="font-size:22px;line-height:1.25">${esc(it.subject)}</h1>
        <div style="display:flex;flex-direction:column;gap:6px;font-size:14px;color:#3F5554">
          ${it.date ? `<span><b style="color:var(--ink)">When</b> · ${fmtDay(it.date)}${it.start ? ', ' + it.start + (it.end && it.end !== it.start ? '–' + it.end : '') : ''}</span>` : ''}
          <span><b style="color:var(--ink)">From</b> · ${esc(it.sender)}</span>
          ${others.length ? `<span><b style="color:var(--ink)">Also sent to</b> · ${esc(others.join(', '))}</span>` : ''}
        </div>
        ${it.note ? `<div style="background:var(--soft);border-radius:10px;padding:10px 12px;font-size:14px;color:#3F5554">“${esc(it.note)}” — ${esc(it.createdBy)}</div>` : ''}
        ${it.file ? `<span class="small" style="display:flex;gap:8px;align-items:center;font-weight:600;color:var(--brand)">${icon.file}${esc(it.file)}</span>` : ''}
      </div>
      ${clash.length ? `<div class="alert">${icon.warn}<span>Clash: you have <b>${esc(clash.map(c => c.title + ' ' + c.start + (c.end ? '–' + c.end : '')).join(', '))}</b> the same day.</span></div>` : ''}
      <div id="act" style="margin-top:auto"></div>
    </div></div>`;
  const act = document.getElementById('act');
  const answer = (status, note, text) => {
    r.status = status; r.at = now(); r.note = note || '';
    log(it, text); save(); viewRespond(id, dir);
  };
  if (!open) {
    const [cls, lab] = ANSWER[r.status];
    act.innerHTML = `<div class="done-box"><span style="font-size:18px;font-weight:700;color:var(--brand-dark)">${it.closed ? 'This item is closed' : lab + (r.status === 'accepted' ? ' ✓' : r.note && r.status === 'delegated' ? ' ' + esc(r.note) : '')}</span>
      <span class="small" style="color:#1F4F4D">Your secretary and Corsec can see this.</span>
      ${!it.closed && r.status !== 'delegated' ? '<button type="button" class="btn link" id="change" style="align-self:center">Change answer</button>' : ''}</div>`;
    const ch = document.getElementById('change');
    if (ch) ch.onclick = () => { r.status = 'waiting'; r.at = null; r.note = ''; log(it, dir + ' is changing their answer'); save(); viewRespond(id, dir); };
    return;
  }
  act.innerHTML = `<div class="answers">
      <button type="button" class="btn primary big" data-a="accept">Accept</button>
      <button type="button" class="btn big" data-a="decline">Decline</button>
      <button type="button" class="btn big" data-a="delegate"${free.length ? '' : ' disabled'}>Delegate…</button>
      <button type="button" class="btn big" data-a="ask">Ask a question</button>
    </div><div id="extra" style="margin-top:12px"></div>`;
  const extra = document.getElementById('extra');
  act.querySelector('[data-a="accept"]').onclick = () => answer('accepted', '', dir + ' accepted');
  act.querySelector('[data-a="decline"]').onclick = () => answer('declined', '', dir + ' declined');
  act.querySelector('[data-a="delegate"]').onclick = () => {
    extra.innerHTML = `<form id="dg" class="card"><label class="field"><span>Delegate to</span><select class="input" id="to">${free.map(d => `<option>${d}</option>`).join('')}</select></label><button class="btn primary" type="submit">Delegate</button></form>`;
    document.getElementById('dg').onsubmit = e => {
      e.preventDefault(); const to = document.getElementById('to').value;
      it.routes.push({ dir: to, status: 'waiting', at: null, note: '' });
      answer('delegated', 'to ' + to, dir + ' delegated to ' + to);
    };
  };
  act.querySelector('[data-a="ask"]').onclick = () => {
    extra.innerHTML = `<form id="qf" class="card"><label class="field"><span>Your question</span><textarea class="input" id="qq" required></textarea></label><button class="btn primary" type="submit">Send question</button></form>`;
    document.getElementById('qf').onsubmit = e => { e.preventDefault(); const q = document.getElementById('qq').value.trim(); if (!q) return; answer('question', q, dir + ' asked a question: ' + q); };
  };
}

/* ---------- router ---------- */
function route() {
  load();
  const parts = (location.hash || '#/inbox').slice(2).split('/');
  if (parts[0] === 'respond') { viewRespond(decodeURIComponent(parts[1] || ''), decodeURIComponent(parts[2] || '')); window.scrollTo(0, 0); return; }
  if (!user) { location.replace('index.html'); return; }
  ({ inbox: viewInbox, new: viewNew, item: () => viewDetail(decodeURIComponent(parts[1] || '')), calendar: viewCalendar, reports: viewReports }[parts[0]] || viewInbox)();
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);
route();
})();
