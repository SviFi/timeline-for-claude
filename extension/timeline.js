/* Timeline for Claude (unofficial) 0.8.4
 * https://github.com/SviFi/timeline-for-claude · MIT licence · not affiliated with Anthropic
 * One strictly chronological list of every thread, whatever project or section it lives in.
 * Read-only towards Claude: it only lists threads and opens them. Nothing is sent anywhere outside claude.ai.
 * Toggle with the "Timeline" tab on the right edge, the toolbar button or Alt+T.
 */
(() => {
  'use strict';
  if (/^\/(api|v1)\//.test(location.pathname)) return;   // sign-in callbacks and raw data pages are not the app; they also forbid requests
  // Two copies can be installed at once: the store one and one loaded from a folder. Only one may run on a page.
  const prior = window.__claudeTimeline;
  if (prior === true) return;                   // a copy older than 0.7.2 got here first; it cannot step aside
  const copies = prior || (window.__claudeTimeline = []);
  const MY_SLOT = copies.length;
  const MY_ID = ((new Error().stack || '').match(/chrome-extension:\/\/([a-p]{32})\//) || [])[1] || '';
  copies.push(MY_ID);
  // bridge.js of a copy loaded from a folder answers this question with its id; store copies stay silent.
  function localIds() {
    const ids = [];
    const hear = (e) => { if (typeof e.detail === 'string' && /^[a-p]{32}$/.test(e.detail)) ids.push(e.detail); };
    document.addEventListener('timeline-for-claude:local', hear);
    try { document.dispatchEvent(new Event('timeline-for-claude:who')); } catch (e) { /* nobody answers */ }
    document.removeEventListener('timeline-for-claude:local', hear);
    return ids;
  }
  let isLocal = false;                          // set once at start
  // bridge.js answers with the language Chrome's own menus use; the page's language is the fallback.
  function browserLanguage() {
    let lang = '';
    const hear = (e) => { if (typeof e.detail === 'string') lang = e.detail; };
    document.addEventListener('timeline-for-claude:language', hear);
    try { document.dispatchEvent(new Event('timeline-for-claude:which-language')); } catch (e) { /* nobody answers */ }
    document.removeEventListener('timeline-for-claude:language', hear);
    return lang || navigator.language || 'en';
  }
  // The copy loaded from a folder runs if there is one, so the copy being tested is the one on screen; otherwise the first copy.
  function inCharge() {
    const ids = localIds();
    isLocal = !!MY_ID && ids.includes(MY_ID);
    const local = copies.findIndex((id) => id && ids.includes(id));
    return (local < 0 ? 0 : local) === MY_SLOT;
  }

  const VERSION = '0.8.4';
  const LS_KEY = 'claudeTimeline.v2';
  const MAX_ITEMS = 500;
  const DAY = 864e5;
  const STALE_AFTER = 14 * DAY;
  const DOCK_W = 430;         // usual width of the panel docked beside the page
  const OPEN_W = 760;         // and open over it
  const MIN_W = 340;
  const PAGE_MIN = 470;       // docked: room always left for the page
  const TAB_ROOM = 40;        // undocked: room for the Timeline tab at the panel's edge
  const WIDE = 620;           // from this width on, rows show project and type in columns

  /* ---------- texts ---------- */

  // English is the fallback. To add a language, add a block here and a folder in _locales (name, summary and toolbar tooltip).
  const TEXT = {
    en: {
      open: 'Open timeline (Alt+T)', close: 'Close timeline (Alt+T)', closePanel: 'Close (Esc)',
      threads: { one: '{n} thread', other: '{n} threads' },
      all: 'All', needsYou: 'Needs you', unread: 'Unread', working: 'Working',
      scheduledRuns: 'Scheduled runs', scheduledTitle: 'Also list scheduled runs',
      search: 'Filter by title, project or type',
      refresh: 'Refresh', updating: 'updating…', updated: 'updated {t}', savedCopy: 'saved copy',
      dock: 'Dock to side', undock: 'Undock', dockTitle: 'Keep the timeline open beside the page', undockTitle: 'Show the timeline over the page again', gripTitle: 'Drag to change the width, double-click to reset',
      keys: '↑↓ move · Enter open · D done',
      done: 'Done', undo: 'Undo', doneTitle: 'Mark done. Kept only in this list; nothing is sent to Claude. (D)', undoTitle: 'Remove your Done mark',
      loading: 'Loading your threads…', noMatch: 'Nothing matches this filter.',
      empty: 'No threads found. Press Refresh; if it stays empty, press Diagnostics and open an issue with the copied text.',
      diagnostics: 'Diagnostics', diagnosticsTitle: 'Copy a short health report (counts only, no titles or messages)', copied: 'Copied',
      now: 'now', minutes: '{n}m', hours: '{n}h', today: 'Today', yesterday: 'Yesterday',
      untitled: 'Untitled', card: 'Card',
      kind: { chat: 'Chat', project: 'Project', thread: 'Thread', cowork: 'Cowork', code: 'Code', scheduled: 'Scheduled' },
      status: { attention: 'Needs you', unread: 'New reply you have not opened', working: 'Working now', resolved: 'Resolved', failed: 'Failed', done: 'Marked done by you', idle: '' },
    },
    fi: {
      open: 'Avaa aikajana (Alt+T)', close: 'Sulje aikajana (Alt+T)', closePanel: 'Sulje (Esc)',
      threads: { one: '{n} säie', other: '{n} säiettä' },
      all: 'Kaikki', needsYou: 'Odottaa sinua', unread: 'Lukematta', working: 'Käynnissä',
      scheduledRuns: 'Ajastetut ajot', scheduledTitle: 'Näytä myös ajastetut ajot',
      search: 'Nimi, projekti tai tyyppi',
      refresh: 'Päivitä', updating: 'päivitetään…', updated: 'päivitetty {t}', savedCopy: 'tallennettu kopio',
      dock: 'Kiinnitä sivuun', undock: 'Irrota', dockTitle: 'Pidä aikajana auki sivun vieressä', undockTitle: 'Näytä aikajana taas sivun päällä', gripTitle: 'Muuta leveyttä vetämällä, palauta kaksoisnapsauttamalla',
      keys: '↑↓ siirry · Enter avaa · D valmis',
      done: 'Valmis', undo: 'Kumoa', doneTitle: 'Merkitse valmiiksi. Merkintä näkyy vain tässä listassa, eikä Claudelle lähetetä mitään. (D)', undoTitle: 'Poista valmis-merkintä',
      loading: 'Ladataan säikeitäsi…', noMatch: 'Mikään ei vastaa tätä suodatinta.',
      empty: 'Säikeitä ei löytynyt. Paina Päivitä. Jos lista pysyy tyhjänä, paina Diagnostiikka ja lähetä kopioitu teksti GitHubiin uutena issuena.',
      diagnostics: 'Diagnostiikka', diagnosticsTitle: 'Kopioi lyhyt tilaraportti (vain lukumääriä, ei nimiä eikä viestejä)', copied: 'Kopioitu',
      now: 'nyt', minutes: '{n} min', hours: '{n} t', today: 'Tänään', yesterday: 'Eilen',
      untitled: 'Nimetön', card: 'Kortti',
      kind: { chat: 'Keskustelu', project: 'Projekti', thread: 'Säie', cowork: 'Cowork', code: 'Code', scheduled: 'Ajastettu' },
      status: { attention: 'Odottaa sinua', unread: 'Uusi vastaus, jota et ole avannut', working: 'Käynnissä nyt', resolved: 'Ratkaistu', failed: 'Epäonnistui', done: 'Merkitsit valmiiksi', idle: '' },
    },
    sv: {
      open: 'Öppna tidslinjen (Alt+T)', close: 'Stäng tidslinjen (Alt+T)', closePanel: 'Stäng (Esc)',
      threads: { one: '{n} tråd', other: '{n} trådar' },
      all: 'Alla', needsYou: 'Väntar på dig', unread: 'Olästa', working: 'Pågår',
      scheduledRuns: 'Schemalagda körningar', scheduledTitle: 'Visa även schemalagda körningar',
      search: 'Filtrera på titel, projekt eller typ',
      refresh: 'Uppdatera', updating: 'uppdaterar…', updated: 'uppdaterad {t}', savedCopy: 'sparad kopia',
      dock: 'Docka vid sidan', undock: 'Lossa', dockTitle: 'Håll tidslinjen öppen bredvid sidan', undockTitle: 'Visa tidslinjen ovanpå sidan igen', gripTitle: 'Dra för att ändra bredden, dubbelklicka för att återställa',
      keys: '↑↓ flytta · Enter öppna · D klar',
      done: 'Klar', undo: 'Ångra', doneTitle: 'Markera som klar. Sparas bara i den här listan, inget skickas till Claude. (D)', undoTitle: 'Ta bort din klarmarkering',
      loading: 'Laddar dina trådar…', noMatch: 'Inget matchar filtret.',
      empty: 'Inga trådar hittades. Tryck på Uppdatera. Om listan förblir tom, tryck på Diagnostik och skapa ett ärende på GitHub med den kopierade texten.',
      diagnostics: 'Diagnostik', diagnosticsTitle: 'Kopiera en kort statusrapport (bara antal, inga titlar eller meddelanden)', copied: 'Kopierat',
      now: 'nu', minutes: '{n} min', hours: '{n} tim', today: 'I dag', yesterday: 'I går',
      untitled: 'Namnlös', card: 'Kort',
      kind: { chat: 'Chatt', project: 'Projekt', thread: 'Tråd', cowork: 'Cowork', code: 'Code', scheduled: 'Schemalagd' },
      status: { attention: 'Väntar på dig', unread: 'Nytt svar som du inte har öppnat', working: 'Pågår nu', resolved: 'Löst', failed: 'Misslyckades', done: 'Markerad som klar av dig', idle: '' },
    },
    ru: {
      open: 'Открыть ленту (Alt+T)', close: 'Закрыть ленту (Alt+T)', closePanel: 'Закрыть (Esc)',
      threads: { one: '{n} тред', few: '{n} треда', many: '{n} тредов', other: '{n} треда' },
      all: 'Все', needsYou: 'Ждут вас', unread: 'Непрочитанные', working: 'В работе',
      scheduledRuns: 'Запуски по расписанию', scheduledTitle: 'Показывать и запуски по расписанию',
      search: 'Название, проект, тип',
      refresh: 'Обновить', updating: 'обновляется…', updated: 'обновлено в {t}', savedCopy: 'сохранённая копия',
      dock: 'Закрепить сбоку', undock: 'Открепить', dockTitle: 'Держать ленту открытой рядом со страницей', undockTitle: 'Снова показывать ленту поверх страницы', gripTitle: 'Потяните, чтобы изменить ширину; двойной щелчок вернёт обычную',
      keys: '↑↓ выбор · Enter открыть · D готово',
      done: 'Готово', undo: 'Вернуть', doneTitle: 'Отметить как готовое. Отметка хранится только в этом списке, в Claude ничего не отправляется. (D)', undoTitle: 'Снять отметку «Готово»',
      loading: 'Загружаем ваши треды…', noMatch: 'Под этот фильтр ничего не подходит.',
      empty: 'Треды не найдены. Нажмите «Обновить». Если список останется пустым, нажмите «Диагностика» и создайте issue на GitHub со скопированным текстом.',
      diagnostics: 'Диагностика', diagnosticsTitle: 'Скопировать короткий отчёт о работе (только количества, без названий и сообщений)', copied: 'Скопировано',
      now: 'сейчас', minutes: '{n} мин', hours: '{n} ч', today: 'Сегодня', yesterday: 'Вчера',
      untitled: 'Без названия', card: 'Карточка',
      kind: { chat: 'Чат', project: 'Проект', thread: 'Тред', cowork: 'Cowork', code: 'Code', scheduled: 'Расписание' },
      status: { attention: 'Ждёт вас', unread: 'Новый ответ, который вы не открывали', working: 'В работе', resolved: 'Решено', failed: 'Ошибка', done: 'Вы отметили как готовое', idle: '' },
    },
  };
  let T = TEXT.en;
  let dateLocale;                               // undefined: the browser's own format, as before
  let plural = new Intl.PluralRules('en');
  function setLanguage(tag) {
    const code = String(tag).toLowerCase().split(/[-_]/)[0];
    if (code === 'en' || !Object.hasOwn(TEXT, code)) return;
    T = TEXT[code]; dateLocale = code; plural = new Intl.PluralRules(code);
  }
  const fill = (text, v) => text.replace(/\{\w\}/, v);
  const threadCount = (n) => fill(T.threads[plural.select(n)] || T.threads.other, n);

  const items = new Map();      // id -> { id, title, t, kind, href, project, projectId, s, note }
  const projects = new Map();   // classic project uuid / new-style project id -> name
  const hidden = new Set();     // sessions that are already shown as a chat, a project or a thread
  const chanSeen = new Map();   // new-style project id -> last activity we fetched threads for
  const done = new Map();       // id -> activity time when you marked it done (kept only in this browser)
  const sources = {};           // diagnostics: source -> "200 · 42 rows"
  let codeHeaders = window.__claudeTimelineSeedHeaders || null;
  let orgId = null;
  let lastRefresh = 0;
  let lastProjects = 0;
  let refreshing = false;
  let ui = null;
  let lastLoc = '';
  const state = { open: false, filter: 'all', q: '', sched: false, dock: false, dockW: DOCK_W, openW: OPEN_W };

  const origFetch = window.fetch.bind(window);
  const ts = (v) => { const t = typeof v === 'string' ? Date.parse(v) : 0; return isNaN(t) ? 0 : t; };
  const oneLine = (s, n) => { const t = String(s || '').replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n - 1) + '…' : t; };
  const cleanNote = (s) => oneLine(String(s || '').replace(/\*\*|__|`/g, '').replace(/^\s*[-•]\s*/, ''), 160);
  // A thread can start from a card instead of plain text; then the readable line is inside the card.
  function cardText(body) {
    const b = String(body || '').trim();
    if (b[0] !== '{') return b;
    try {
      const j = JSON.parse(b);
      const d = j.answers_decision && j.answers_decision.decision;
      const blk = j.input && Array.isArray(j.input.blocks) && j.input.blocks[0];
      const blkText = blk && (typeof blk.text === 'string' ? blk.text : blk.text && blk.text.text);
      return (typeof j.text === 'string' && j.text) || (d && d.question) || blkText || T.card;
    } catch (e) { return b; }
  }

  /* ---------- borrow the request headers the app itself uses (kept in memory only) ---------- */

  function noteRequest(input, init) {
    const raw = typeof input === 'string' ? input : (input && input.url) || '';
    const m = raw.match(/\/api\/organizations\/([0-9a-f-]{36})/i);
    if (m) orgId = m[1];
    if (raw.indexOf('/v1/code/') === -1) return;
    const out = {};
    const add = (h) => {
      if (!h) return;
      if (h instanceof Headers) h.forEach((v, k) => { out[k] = v; });
      else if (Array.isArray(h)) h.forEach(([k, v]) => { out[k] = v; });
      else Object.assign(out, h);
    };
    if (typeof Request !== 'undefined' && input instanceof Request) add(input.headers);
    add(init && init.headers);
    for (const k of Object.keys(out)) if (/^content-(type|length)$/i.test(k)) delete out[k];
    if (Object.keys(out).length) codeHeaders = out;
  }
  window.fetch = function (input, init) {
    try { noteRequest(input, init); } catch (e) { /* never break the app */ }
    return origFetch(input, init);
  };

  /* ---------- reading the lists ---------- */

  async function getRaw(name, url, withHeaders) {
    try {
      const res = await origFetch(url, { credentials: 'include', headers: withHeaders ? codeHeaders || {} : {} });
      if (!res.ok) { sources[name] = String(res.status); return null; }
      const j = await res.json();
      const rows = Array.isArray(j) ? j : j && Array.isArray(j.data) ? j.data : [];
      sources[name] = res.status + ' · ' + rows.length + ' rows';
      return { j, rows };
    } catch (e) {
      sources[name] = 'failed: ' + String(e).slice(0, 80);
      return null;
    }
  }
  const getJson = async (name, url, withHeaders) => { const r = await getRaw(name, url, withHeaders); return r ? r.rows : null; };

  function put(it) { items.set(it.id, it); }

  // After a list arrives, drop rows of the same kind that should have been in it but are gone (deleted or archived).
  // `since` is the oldest activity the list reached; 0 means the list was complete.
  function reconcile(kind, projectId, keep, since) {
    for (const it of [...items.values()]) {
      if (it.kind !== kind || (projectId && it.projectId !== projectId)) continue;
      if (it.t >= since && !keep.has(it.id)) items.delete(it.id);
    }
  }
  const reach = (times, complete) => (complete ? 0 : Math.min.apply(null, times));

  function sessionStatus(x, t, kind) {
    if (x.worker_status && x.worker_status !== 'idle') return 'working';
    const post = x.external_metadata && x.external_metadata.post_turn_summary;
    // "blocked" means Claude's last turn ended by asking you for something. It stays that way, whatever its age, until you reply or archive.
    if (x.status_bucket === 'blocked' || (post && post.status_category === 'need_input')) return 'attention';
    if ((x.status_bucket === 'failed' || x.status === 'failed') && Date.now() - t < STALE_AFTER) return 'failed';
    if (x.unread && kind !== 'scheduled') return 'unread';   // scheduled runs are nearly always unopened; that is not news
    return 'idle';
  }

  function putChat(x, keep) {
    if (x.workspace_session_id) hidden.add(x.workspace_session_id);
    if (!x.uuid || x.is_archived || x.is_temporary) { items.delete(x.uuid); return 0; }
    const t = ts(x.updated_at) || ts(x.created_at);
    if (!t) return 0;
    const unread = x.last_settled_at && (!x.last_read_at || x.last_read_at < x.last_settled_at);
    const p = x.project || null;
    if (p && p.uuid && p.name) projects.set(p.uuid, p.name);
    keep.add(x.uuid);
    put({ id: x.uuid, title: x.name || T.untitled, t, kind: 'chat', href: '/chat/' + x.uuid,
      project: p ? p.name || '' : '', projectId: p ? p.uuid || '' : '',
      s: x.live_status === 'running' ? 'working' : unread ? 'unread' : 'idle', note: '' });
    return t;
  }
  async function loadChats(org, limit) {
    const base = '/api/organizations/' + org + '/';
    // the light list is about five times smaller than the full one
    let r = await getRaw('chats', base + 'chat_conversations_v2?limit=' + limit + '&offset=0&light_settings=true&short_summaries=true&archived=false&with_starred=true');
    if (!r) r = await getRaw('chats', base + 'chat_conversations?limit=' + Math.min(limit, 50));
    if (!r) return;
    const keep = new Set();
    const times = [];
    for (const x of r.rows) { const t = putChat(x, keep); if (t) times.push(t); }
    const pinned = r.j && r.j.starred && Array.isArray(r.j.starred.data) ? r.j.starred.data : [];
    for (const x of pinned) putChat(x, keep);
    if (times.length) reconcile('chat', '', keep, reach(times, r.rows.length < limit));
  }

  async function loadClassicProjects(org) {
    const rows = await getJson('projects', '/api/organizations/' + org + '/projects?include_harmony_projects=true&limit=200');
    if (rows) { for (const p of rows) if (p.uuid && p.name) projects.set(p.uuid, p.name); lastProjects = Date.now(); }
  }

  async function loadThreads(ch) {
    const rows = await getJson('threads:' + ch.name, '/v1/code/channels/' + ch.id + '/timeline?limit=100&thread_roots_only=true', true);
    if (!rows) return;
    const keep = new Set();
    const times = [];
    for (const m of rows) {
      for (const b of m.bound_sessions || []) if (b && b.id) hidden.add(b.id);
      if (!m.id || !m.has_thread) continue;
      const t = ts(m.last_reply_at) || ts(m.created_at);
      if (!t) continue;
      const bound = (m.bound_sessions || [])[0];
      const waiting = (m.open_decisions || []).length || (m.thread_waiting_connector_card_ids || []).length || /open|pending|waiting/i.test(m.decision_state || '');
      const s = m.thread_any_session_working ? 'working'
        : m.thread_status === 'needs_input' || waiting ? 'attention'
        : m.has_unread ? 'unread'
        : m.thread_status === 'resolved' ? 'resolved' : 'idle';
      let href = '/code/project/' + ch.id + '?thread=' + m.id;
      try { if (m.thread_url) { const u = new URL(m.thread_url); if (u.origin === location.origin) href = u.pathname + u.search; } } catch (e) { /* keep default */ }
      keep.add(m.id); times.push(t);
      put({ id: m.id, title: oneLine((bound && bound.title) || m.thread_preview || cardText(m.body), 90) || T.kind.thread, t, kind: 'thread', href, project: ch.name, projectId: ch.id, s, note: '' });
    }
    if (times.length) reconcile('thread', ch.id, keep, reach(times, rows.length < 100));
    chanSeen.set(ch.id, ch.last_activity_at || '');
  }

  async function loadNewProjects() {
    const rows = await getJson('new-style projects', '/v1/code/channels?scope=joined&include_members=false&include_archived=false&limit=200&include_needs_attention_thread_count=true', true);
    if (!rows) return;
    const live = new Set();
    const jobs = [];
    for (const ch of rows) {
      if (!ch.id || ch.archived_at) continue;
      live.add(ch.id);
      projects.set(ch.id, ch.name || T.kind.project);
      if (ch.channel_session_id) hidden.add(ch.channel_session_id);
      if (ch.overview_session_id) hidden.add(ch.overview_session_id);
      const t = Math.max(ts(ch.last_message_at), ts(ch.last_activity_at)) || ts(ch.updated_at) || ts(ch.created_at);
      put({ id: ch.id, title: ch.name || T.kind.project, t, kind: 'project', href: '/code/project/' + ch.id, project: '', projectId: ch.id, s: ch.has_unread ? 'unread' : 'idle', note: '' });
      const mine = [...items.values()].filter((it) => it.kind === 'thread' && it.projectId === ch.id);
      const changed = chanSeen.get(ch.id) !== (ch.last_activity_at || '');
      if (changed || !chanSeen.has(ch.id) || mine.some((it) => it.s === 'working')) jobs.push(loadThreads(ch));
    }
    await Promise.all(jobs);
    for (const it of [...items.values()]) if ((it.kind === 'project' || it.kind === 'thread') && !live.has(it.projectId)) items.delete(it.id);
  }

  async function loadSessions(name, url, kind) {
    const rows = await getJson(name, url, true);
    if (!rows) return;
    const keep = new Set();
    const times = [];
    for (const x of rows) {
      if (!x.id) continue;
      if (x.status === 'archived') { items.delete(x.id); continue; }
      if (x.trigger_id && kind !== 'scheduled') continue;      // scheduled runs come from their own list
      const t = ts(x.last_event_at) || ts(x.updated_at) || ts(x.created_at);
      if (!t) continue;
      keep.add(x.id); times.push(t);
      const s = sessionStatus(x, t, kind);
      const post = x.external_metadata && x.external_metadata.post_turn_summary;
      put({ id: x.id, title: x.title || T.untitled, t, kind,
        href: kind === 'code' ? '/code/session_' + x.id.replace(/^[a-z]+_/, '') : '/cowork/' + x.id,
        project: '', projectId: x.chat_project_id || '', s,
        note: s === 'attention' || s === 'failed' ? cleanNote((post && post.status_detail) || x.status_line) : '' });
    }
    if (times.length) reconcile(kind, '', keep, reach(times, rows.length < 100));
  }

  async function findOrg() {
    if (orgId) return orgId;
    const c = document.cookie.match(/lastActiveOrg=([0-9a-f-]{36})/i);
    if (c) return (orgId = c[1]);
    try {
      const list = await origFetch('/api/organizations', { credentials: 'include' }).then((r) => r.json());
      if (Array.isArray(list) && list[0] && list[0].uuid) orgId = list[0].uuid;
    } catch (e) { /* leave empty */ }
    return orgId;
  }

  // full: first load, opening the panel, the Refresh button. Otherwise a lighter periodic update.
  async function refresh(full) {
    if (refreshing) return;
    refreshing = true; render();
    try {
      const org = await findOrg();
      for (let i = 0; i < 10 && !codeHeaders; i++) await new Promise((r) => setTimeout(r, 300));   // the app sends these within moments of loading
      if (!codeHeaders && org) codeHeaders = { 'anthropic-version': '2023-06-01', 'x-organization-uuid': org };
      const jobs = [
        loadNewProjects(),
        loadSessions('code sessions', '/v1/code/sessions?limit=100', 'code'),
        loadSessions('cowork tasks', '/v1/code/sessions?tags=cowork-remote&limit=100&statuses=active&statuses=paused&statuses=failed&omit_bound_device=true', 'cowork'),
        loadSessions('scheduled runs', '/v1/code/sessions?only_trigger_sessions=true&limit=100&exclude_tags=-', 'scheduled'),
      ];
      if (org) {
        jobs.push(loadChats(org, full ? 100 : 40));
        if (full || Date.now() - lastProjects > 600000) jobs.push(loadClassicProjects(org));
      }
      await Promise.all(jobs);
      lastRefresh = Date.now();
      save();
    } finally {
      refreshing = false; render();
    }
  }

  /* ---------- remembering between page loads ---------- */

  function save() {
    try {
      const list = [...items.values()].sort((a, b) => b.t - a.t).slice(0, MAX_ITEMS);
      for (const id of [...done.keys()]) if (!items.has(id)) done.delete(id);
      localStorage.setItem(LS_KEY, JSON.stringify({ items: list, projects: [...projects], hidden: [...hidden].slice(-800), chanSeen: [...chanSeen],
        done: [...done], sched: state.sched, dock: state.dock, dockW: state.dockW, openW: state.openW, open: state.dock && state.open }));
      localStorage.removeItem('claudeTimeline.v1');
    } catch (e) { /* storage full or blocked: keep working in memory */ }
  }
  function load() {
    try {
      const d = JSON.parse(localStorage.getItem(LS_KEY) || 'null');
      if (!d) return;
      for (const it of d.items || []) if (it && it.id) items.set(it.id, it);
      for (const [k, v] of d.projects || []) projects.set(k, v);
      for (const id of d.hidden || []) hidden.add(id);
      for (const [k, v] of d.chanSeen || []) chanSeen.set(k, v);
      for (const [k, v] of d.done || []) done.set(k, v);
      state.sched = !!d.sched; state.dock = !!d.dock; state.dockW = +d.dockW || DOCK_W; state.openW = +d.openW || OPEN_W; state.open = !!(d.dock && d.open);
    } catch (e) { /* start empty */ }
  }

  /* ---------- what is shown ---------- */

  // Scheduled runs stay out unless switched on, except one that is waiting for you, failed or running.
  const shown = (it) => !hidden.has(it.id) && (it.kind !== 'scheduled' || state.sched || it.s === 'attention' || it.s === 'failed' || it.s === 'working');
  const visible = () => [...items.values()].filter(shown).sort((a, b) => b.t - a.t);   // the only ordering rule
  // A Done mark holds until the thread has new activity.
  const isDone = (it) => done.has(it.id) && done.get(it.id) >= it.t && it.s !== 'working';
  const projectName = (it) => it.kind === 'project' ? '' : it.project || projects.get(it.projectId) || '';

  // Status as displayed: Done marks applied. A project row shows only its own state;
  // its threads have rows of their own, so they are never counted twice.
  function effective(all) {
    const eff = new Map();
    for (const it of all) eff.set(it.id, { s: isDone(it) ? 'done' : it.s });
    return eff;
  }

  function toggleDone(id) {
    const it = items.get(id);
    if (!it) return;
    if (isDone(it)) done.delete(id); else done.set(id, it.t);
    save(); render();
  }

  // Open a thread inside the app without reloading the page.
  function go(href) {
    try {
      history.pushState({}, '', href);
      window.dispatchEvent(new PopStateEvent('popstate', { state: history.state }));
    } catch (e) { location.href = href; return; }
    if (docked()) render(); else setOpen(false);
  }

  function diagnosticsText() {
    const all = visible(), eff = effective(all), byKind = {}, byStatus = {};
    for (const it of all) { byKind[it.kind] = (byKind[it.kind] || 0) + 1; const s = eff.get(it.id).s; byStatus[s] = (byStatus[s] || 0) + 1; }
    return JSON.stringify({ tool: 'Timeline for Claude ' + VERSION + (isLocal ? ' (local copy)' : ''), at: new Date().toISOString(), rows: all.length, byKind, byStatus,
      hiddenDuplicates: hidden.size, doneMarks: done.size, dock: page.report(), headers: codeHeaders ? Object.keys(codeHeaders).length : 0, sources }, null, 1);
  }

  /* ---------- making room for the docked panel ---------- */

  // A page cannot be given a smaller window, so while docked everything that tells it the window's width is corrected
  // by the panel's width: the box that dialogs and menus are placed in, width rules and vw units in its styles, and the
  // widths its scripts read. All of it is undone on undock. Only this page's layout is touched.
  const page = (() => {
    const root = document.documentElement;
    const nativeMatch = window.matchMedia.bind(window);
    const innerDesc = Object.getOwnPropertyDescriptor(window, 'innerWidth');
    const realWidth = () => innerDesc && innerDesc.get ? innerDesc.get.call(window) : window.innerWidth;
    let room = 0;                     // pixels taken by the panel
    let sheet = null;                 // our own page rules
    let contained = false;            // dialogs are placed inside the page area
    let mediaChanged = false;         // the page's own width rules were corrected
    let lastPath = '';
    const undo = new Map();           // style or media object -> { key, from, to }
    const counts = { sheets: 0, unreadable: 0 };

    // "(min-width: 768px)" is true when the window is that much plus the panel.
    const shiftMedia = (text) => text.replace(/\(([^()]*\bwidth\b[^()]*)\)/gi, (all, inner) => /device-|container/i.test(inner) ? all
      : '(' + inner.replace(/(-?\d*\.?\d+)(px|r?em)\b/gi, (len) => 'calc(' + len + ' + ' + room + 'px)') + ')');
    const shiftUnits = (text) => text.replace(/(^|[^\w.-])(-?\d*\.?\d+)([dsl]?vw)\b/gi, (all, pre, n, unit) =>
      pre + 'calc(' + n + unit + ' - ' + +(n * room / 100).toFixed(3) + 'px)');

    function change(obj, key, to) {
      const from = obj[key];
      if (to === from) return;
      obj[key] = to;
      undo.set(obj, { key, from, to: obj[key] });
    }
    function fixMedia(media) {
      if (!media || undo.has(media) || !/width/i.test(media.mediaText)) return;
      change(media, 'mediaText', shiftMedia(media.mediaText));
      if (undo.has(media)) mediaChanged = true;
    }
    function fixRules(rules) {
      for (const r of rules) {
        if (r.media) fixMedia(r.media);
        if (r.style && !undo.has(r.style)) { const css = r.style.cssText; if (/\dvw|\d[dsl]vw/i.test(css)) change(r.style, 'cssText', shiftUnits(css)); }
        if (r.styleSheet) fixSheet(r.styleSheet);
        if (r.cssRules && r.cssRules.length) fixRules(r.cssRules);
      }
    }
    let seen = new Map();             // sheet -> number of rules when last corrected
    function fixSheet(s) {
      let rules;
      try { rules = s.cssRules; } catch (e) { if (!seen.has(s)) { seen.set(s, -1); counts.unreadable++; } return; }   // from another server: Chrome keeps it closed
      if (seen.get(s) === rules.length) return;
      if (!seen.has(s)) counts.sheets++;
      seen.set(s, rules.length);
      try { fixMedia(s.media); fixRules(rules); } catch (e) { /* leave the rest of this sheet as it is */ }
    }
    function fixSheets() {
      const had = mediaChanged;
      for (const s of document.styleSheets) fixSheet(s);
      for (const s of document.adoptedStyleSheets) if (s !== sheet) fixSheet(s);
      if (had !== mediaChanged) { tellWatchers(); return true; }
      return false;
    }
    function restoreSheets() {
      for (const [obj, u] of undo) if (obj[u.key] === u.to) obj[u.key] = u.from;
      undo.clear(); seen = new Map(); mediaChanged = false; counts.sheets = counts.unreadable = 0;
    }

    // Scripts asking matchMedia about the width get the same answer as the styles do. Other questions go straight to Chrome.
    const watchers = new Set();
    const tellWatchers = () => { for (const w of [...watchers]) w(); };
    window.matchMedia = function matchMedia(query) {
      const real = nativeMatch(query);
      if (!/width/i.test(real.media)) return real;
      let shifted = null, shiftedBy = 0;
      const matches = () => {
        if (!room || !mediaChanged) return real.matches;
        if (shiftedBy !== room) { shifted = nativeMatch(shiftMedia(real.media)); shiftedBy = room; shifted.addEventListener('change', check); }
        return shifted.matches;
      };
      const list = new EventTarget(), heard = new Set(), base = EventTarget.prototype;
      let last = matches(), onchange = null;
      function check() {
        const now = matches();
        if (now === last) return;
        last = now;
        const e = new MediaQueryListEvent('change', { matches: now, media: real.media });
        list.dispatchEvent(e);
        if (typeof onchange === 'function') onchange.call(list, e);
      }
      const keep = () => { if (heard.size || onchange) { if (!watchers.has(check)) { last = matches(); watchers.add(check); real.addEventListener('change', check); } } else { watchers.delete(check); real.removeEventListener('change', check); } };
      const add = (type, fn, opt) => { base.addEventListener.call(list, type, fn, opt); if (type === 'change' && fn) { heard.add(fn); keep(); } };
      const remove = (type, fn, opt) => { base.removeEventListener.call(list, type, fn, opt); if (type === 'change') { heard.delete(fn); keep(); } };
      Object.setPrototypeOf(list, MediaQueryList.prototype);
      Object.defineProperties(list, {
        matches: { get: matches }, media: { value: real.media },
        onchange: { get: () => onchange, set: (f) => { onchange = f; keep(); } },
        addEventListener: { value: add }, removeEventListener: { value: remove },
        addListener: { value: (f) => add('change', f) }, removeListener: { value: (f) => remove('change', f) },
      });
      return list;
    };

    // The widths scripts read. They change together: code that locks scrolling compares them with each other.
    function narrow(obj, key) {
      const own = Object.getOwnPropertyDescriptor(obj, key);
      let desc = own, proto = obj;
      while (!desc && (proto = Object.getPrototypeOf(proto))) desc = Object.getOwnPropertyDescriptor(proto, key);
      if (!desc || !desc.get) return () => {};
      Object.defineProperty(obj, key, { configurable: true, enumerable: true, get: () => desc.get.call(obj) - room, set: own && own.set });
      return () => { if (own) Object.defineProperty(obj, key, own); else delete obj[key]; };
    }
    let widen = [];

    // A transform on the body makes it the box for fixed elements. That only works while the page itself does not scroll
    // (the app scrolls inside its own columns); on a scrolling page they would scroll away, so there it stays off.
    const rules = (inside, px) => 'html{margin-right:' + px + 'px!important' + (inside ? ';overflow:hidden!important' : '') + '}'
      + (inside ? 'body{transform:translate(0)!important;min-height:100vh!important}' : '')
      + 'dialog:modal{right:' + px + 'px!important}';
    function contain() {
      sheet.replaceSync(rules(false, room));
      const flow = [root, document.body].map((e) => getComputedStyle(e).overflowY).find((v) => v !== 'visible');   // what the window itself does
      contained = root.scrollHeight <= window.innerHeight + 1 || (/hidden|clip/.test(flow || '') && !window.scrollY);
      if (contained) sheet.replaceSync(rules(true, room));
      lastPath = location.pathname;
    }
    const announce = () => {
      window.dispatchEvent(new Event('resize'));
      if (window.visualViewport) window.visualViewport.dispatchEvent(new Event('resize'));
    };

    function reserve(px) {
      if (px === room) return;
      if (room) {
        restoreSheets();
        widen.forEach((f) => f()); widen = [];
        document.adoptedStyleSheets = document.adoptedStyleSheets.filter((s) => s !== sheet);
        contained = false;
      }
      room = px;
      if (px) {
        sheet = new CSSStyleSheet();
        document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
        fixSheets();
        widen = [narrow(window, 'innerWidth'), narrow(root, 'clientWidth')];
        if (window.visualViewport) widen.push(narrow(window.visualViewport, 'width'));
        contain();
      }
      tellWatchers();
      announce();
    }
    // While the border is dragged only the page's box moves; reserve() corrects everything else on release.
    const follow = (px) => { if (room) sheet.replaceSync(rules(contained, px)); };
    // While docked: styles that load later, and pages that scroll.
    function keepUp() {
      if (!room) return;
      if (!document.adoptedStyleSheets.includes(sheet)) document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
      if (fixSheets()) announce();
      if (lastPath !== location.pathname || (contained && document.body.offsetHeight > window.innerHeight + 1)) contain();
    }
    document.addEventListener('load', (e) => { if (room && e.target && /^(LINK|STYLE)$/.test(e.target.tagName)) keepUp(); }, true);
    window.addEventListener('resize', (e) => { if (room && e.isTrusted) contain(); });

    return { realWidth, reserve, follow, keepUp, report: () => ({ room, contained, corrected: undo.size, ...counts }) };
  })();

  /* ---------- the panel ---------- */

  const CSS = `
:host{all:initial}
*{box-sizing:border-box;font-family:ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif}
.root{--bg:#fff;--fg:#1f1e1d;--mut:#73726c;--line:#e6e4dd;--hov:#f3f1ea;--chip:#eceae3;--acc:#c6613f}
.root.dark{--bg:#1f1e1d;--fg:#f0eee6;--mut:#a3a199;--line:#3a3936;--hov:#2b2a27;--chip:#33322e;--acc:#d97757}
.tab{position:fixed;right:0;top:50%;transform:translateY(-50%);z-index:2147483000;background:var(--bg);color:var(--fg);border:1px solid var(--mut);border-right:0;border-left:4px solid var(--acc);border-radius:10px 0 0 10px;padding:18px 8px;cursor:pointer;font-size:14px;font-weight:600;writing-mode:vertical-rl;letter-spacing:.05em;display:flex;align-items:center;gap:8px;box-shadow:-3px 3px 14px rgba(0,0,0,.22)}
.tab:hover{background:var(--hov)}
.open .tab{right:var(--w);z-index:2147483002;box-shadow:-3px 3px 10px rgba(0,0,0,.18)}
.open.dock .tab{display:none}
.loc{background:#1f6feb;color:#fff;border-radius:4px;font-size:10px;font-weight:700;letter-spacing:.06em;padding:1px 5px;margin-left:8px;vertical-align:middle}
.tab .loc{margin:0;padding:5px 1px}
.badge{writing-mode:horizontal-tb;background:#d43c33;color:#fff;border-radius:10px;min-width:20px;height:20px;line-height:20px;text-align:center;font-size:11px;font-weight:600;padding:0 5px}
.panel{position:fixed;top:0;right:0;height:100vh;width:var(--w);z-index:2147483001;background:var(--bg);color:var(--fg);border-left:1px solid var(--line);box-shadow:-8px 0 30px rgba(0,0,0,.25);display:flex;flex-direction:column;font-size:13px}
.dock .panel{box-shadow:none}
.grip{position:fixed;top:0;right:calc(var(--w) - 4px);width:8px;height:100vh;z-index:2147483002;cursor:col-resize;touch-action:none;display:none}
.grip.on{display:block}
.grip::after{content:'';position:absolute;top:0;bottom:0;left:3px;width:3px;background:#d97757;opacity:0;transition:opacity .15s}
.grip:hover::after,.grip.drag::after{opacity:1}
.head{display:flex;align-items:center;gap:8px;padding:12px 14px 8px}
.head h1{font-size:15px;font-weight:600;margin:0;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tight .head{flex-wrap:wrap}
.tight .head h1{flex:1 0 100%}
.head small{color:var(--mut);font-weight:400;font-size:11px;margin-left:8px}
button{font:inherit;color:inherit;background:transparent;border:1px solid var(--line);border-radius:7px;padding:4px 9px;cursor:pointer}
button:hover{background:var(--hov)}
button.pri{background:var(--acc);border-color:var(--acc);color:#fff;font-weight:600}
button.pri:hover{background:var(--acc);filter:brightness(1.08)}
.bar{display:flex;align-items:center;gap:6px;padding:0 14px 10px;flex-wrap:wrap}
.chip{border-radius:14px;padding:3px 10px}
.chip.on{background:var(--fg);color:var(--bg);border-color:var(--fg)}
.chip.opt{border-style:dashed;color:var(--mut)}
.chip.opt.on{border-style:solid;background:var(--chip);color:var(--fg);border-color:var(--mut)}
input{font:inherit;color:inherit;background:transparent;border:1px solid var(--line);border-radius:7px;padding:4px 9px;flex:1;min-width:120px;outline:none}
input:focus{border-color:var(--acc)}
.list{flex:1;overflow:auto;border-top:1px solid var(--line)}
.day{position:sticky;top:0;z-index:1;background:var(--bg);color:var(--mut);font-size:11px;padding:8px 14px 4px;text-transform:uppercase;letter-spacing:.05em}
a.row{display:grid;grid-template-columns:18px minmax(0,1fr) minmax(0,160px) 66px 68px;gap:10px;align-items:center;padding:7px 14px;color:inherit;text-decoration:none;border-bottom:1px solid var(--line);outline:none}
.slim a.row{grid-template-columns:18px minmax(0,1fr) 68px}
a.row:hover,a.row:focus{background:var(--hov)}
a.row.cur{box-shadow:inset 3px 0 0 var(--acc)}
a.row.done .t{color:var(--mut)}
.tt{min-width:0}
.t,.n,.sub{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.n,.sub{color:var(--mut);font-size:11.5px;margin-top:1px}
.sub{display:none}
.slim .sub{display:block}
.slim .p,.slim .k{display:none}
.p{color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:12px}
.k{font-size:10.5px;background:var(--chip);border-radius:5px;padding:2px 0;text-align:center;color:var(--mut)}
.w{color:var(--mut);font-size:12px;text-align:right;white-space:nowrap}
.dn{display:none;padding:1px 8px;font-size:12px}
a.row:hover .dn,a.row:focus .dn{display:inline-block}
a.row:hover .tm,a.row:focus .tm{display:none}
.st{width:12px;height:12px;border-radius:50%;display:inline-block;justify-self:center;font-size:12px;line-height:12px;text-align:center;font-weight:700}
.st.idle{border:1.5px solid var(--mut);opacity:.45}
.st.attention{background:#d43c33}
.st.unread{background:#3b82f6}
.st.failed{color:#d43c33}
.st.resolved{color:#3f9a5f}
.st.done{color:var(--mut)}
.st.working{border:2px solid var(--line);border-top-color:#3b82f6;animation:sp 1s linear infinite}
@keyframes sp{to{transform:rotate(360deg)}}
.empty{color:var(--mut);padding:28px 14px;line-height:1.5}
.foot{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:5px 14px;border-top:1px solid var(--line);color:var(--mut);font-size:11px}
.foot button{border:0;padding:2px 4px;color:var(--mut);font-size:11px}
textarea{margin:0 14px 10px;height:120px;font:11px ui-monospace,monospace;color:inherit;background:var(--hov);border:1px solid var(--line);border-radius:7px}
`;

  const h = (tag, props, ...kids) => {
    const e = document.createElement(tag);
    if (props) for (const k in props) {
      if (k === 'class') e.className = props[k];
      else if (k === 'text') e.textContent = props[k];
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), props[k]);
      else e.setAttribute(k, props[k]);
    }
    for (const c of kids) if (c !== null && c !== undefined) e.append(c);
    return e;
  };

  const kindName = (it) => T.kind[it.kind] || it.kind;

  function when(t) {
    const d = Date.now() - t;
    if (d < 60e3) return T.now;
    if (d < 3600e3) return fill(T.minutes, Math.floor(d / 60e3));
    const dt = new Date(t);
    if (d < DAY && dt.getDate() === new Date().getDate()) return fill(T.hours, Math.floor(d / 3600e3));
    return dt.toLocaleTimeString(dateLocale, { hour: '2-digit', minute: '2-digit' });
  }
  function dayLabel(t) {
    const start = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
    const diff = Math.round((start(new Date()) - start(new Date(t))) / DAY);
    if (diff <= 0) return T.today;
    if (diff === 1) return T.yesterday;
    return new Date(t).toLocaleDateString(dateLocale, { weekday: 'long', month: 'short', day: 'numeric' });
  }
  function isDark() {
    try {
      const m = getComputedStyle(document.body).backgroundColor.match(/[\d.]+/g);
      if (m && m.length >= 3 && !(m.length > 3 && +m[3] === 0)) return 0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2] < 128;
    } catch (e) { /* fall through */ }
    return matchMedia('(prefers-color-scheme: dark)').matches;
  }

  // Docked: the panel sits beside the app instead of over it, and stays open while you jump between threads.
  const docked = () => state.dock && state.open && page.realWidth() >= 900;
  let dragW = 0;                    // width while the border is being dragged
  const widthKey = () => docked() ? 'dockW' : 'openW';   // each state remembers its own width
  const fit = (w) => { const room = page.realWidth(); return Math.round(docked() ? Math.max(MIN_W, Math.min(w, room - PAGE_MIN)) : Math.min(Math.max(MIN_W, w), room - TAB_ROOM)); };
  function applyWidth() {
    const on = docked(), w = fit(dragW || state[widthKey()]);
    ui.host.style.setProperty('--w', w + 'px');
    ui.grip.classList.toggle('on', state.open);
    ui.root.className = 'root' + (isDark() ? ' dark' : '') + (on ? ' dock' : '') + (w < WIDE ? ' slim' : '') + (w < DOCK_W ? ' tight' : '') + (state.open ? ' open' : '');
    if (dragW && on) page.follow(w); else page.reserve(on ? w : 0);
  }
  // The panel's left border. It lives outside the panel's root, which is rebuilt while a drag may be going on.
  function makeGrip() {
    const grip = h('div', { class: 'grip', title: T.gripTitle });
    let x0 = 0, w0 = 0;
    grip.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      e.preventDefault(); e.stopPropagation();       // an open dialog must not take this for a click outside it
      x0 = e.clientX; w0 = fit(state[widthKey()]);
      grip.setPointerCapture(e.pointerId); grip.classList.add('drag');
    });
    grip.addEventListener('pointermove', (e) => {
      if (!grip.classList.contains('drag') || (e.clientX === x0 && !dragW)) return;
      dragW = fit(w0 + x0 - e.clientX);
      applyWidth();
    });
    grip.addEventListener('lostpointercapture', () => {   // released, or the drag was interrupted
      grip.classList.remove('drag');
      if (dragW) { state[widthKey()] = dragW; dragW = 0; save(); }
      applyWidth();
    });
    grip.addEventListener('dblclick', () => { state[widthKey()] = docked() ? DOCK_W : OPEN_W; save(); applyWidth(); });
    return grip;
  }

  function mount() {
    if (ui) { if (!ui.host.isConnected) document.documentElement.append(ui.host); return; }
    const host = h('div', { id: 'claude-timeline-host' });
    const shadow = host.attachShadow({ mode: 'open' });
    try { const sheet = new CSSStyleSheet(); sheet.replaceSync(CSS); shadow.adoptedStyleSheets = [sheet]; } catch (e) { /* unstyled but usable */ }
    const root = h('div', { class: 'root' });
    const grip = makeGrip();
    shadow.append(root, grip);
    ui = { host, root, shadow, grip };
    // one set of listeners for the whole panel
    root.addEventListener('click', (e) => {
      const dn = e.target.closest && e.target.closest('.dn');
      const row = e.target.closest && e.target.closest('a.row');
      if (dn && row) { e.preventDefault(); e.stopPropagation(); toggleDone(row.dataset.id); return; }
      if (!row || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;   // Ctrl+click keeps opening a new tab
      e.preventDefault();
      go(row.getAttribute('href'));
    });
    root.addEventListener('keydown', (e) => {
      const act = shadow.activeElement;
      if (!act) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        const stops = [root.querySelector('input'), ...root.querySelectorAll('a.row')].filter(Boolean);
        const i = stops.indexOf(act);
        const next = stops[i + (e.key === 'ArrowDown' ? 1 : -1)];
        if (i !== -1 && next) { e.preventDefault(); next.focus(); }
      } else if ((/^d$/i.test(e.key) || (e.code === 'KeyD' && /[^\x00-\x7f]/.test(e.key))) && act.matches('a.row') && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault(); toggleDone(act.dataset.id);
      }
    });
    document.documentElement.append(host);
    render();
  }

  function setOpen(v) {
    state.open = v;
    save();
    render();
    if (v) {
      if (Date.now() - lastRefresh > 20000) refresh(true);
      const inp = ui && ui.root.querySelector('input');
      if (inp && !docked()) inp.focus();
    }
  }

  let renderTimer = 0;
  function render() {
    if (!ui) return;
    const root = ui.root;
    const act = ui.shadow.activeElement;
    const focusInput = !!act && act.tagName === 'INPUT';
    const focusRow = act && act.matches && act.matches('a.row') ? act.dataset.id : '';
    const scroll = (root.querySelector('.list') || {}).scrollTop || 0;
    applyWidth();
    lastLoc = location.href;
    const all = visible();
    const eff = effective(all);
    const st = (it) => eff.get(it.id).s;
    const needs = (it) => it.kind !== 'project' && (st(it) === 'attention' || st(it) === 'failed');   // a project's threads are listed themselves
    const nAttn = all.filter(needs).length;
    const nUnread = all.filter((it) => st(it) === 'unread').length;
    const nWork = all.filter((it) => st(it) === 'working' && it.kind !== 'project').length;
    root.replaceChildren();

    root.append(h('div', { class: 'tab', title: state.open ? T.close : T.open, onclick: () => setOpen(!state.open) },
      nAttn ? h('span', { class: 'badge', text: String(nAttn) }) : null, 'Timeline', isLocal ? h('span', { class: 'loc', text: 'LOCAL' }) : null));
    if (!state.open) return;

    const q = state.q.toLowerCase();
    const rows = all.filter((it) => {
      if (state.filter === 'attention' && !needs(it)) return false;
      if (state.filter === 'unread' && st(it) !== 'unread') return false;
      if (state.filter === 'working' && st(it) !== 'working') return false;
      if (q && !(it.title + ' ' + projectName(it) + ' ' + kindName(it) + ' ' + TEXT.en.kind[it.kind]).toLowerCase().includes(q)) return false;
      return true;
    }).slice(0, 300);

    const chip = (id, label, n) => h('button', { class: 'chip' + (state.filter === id ? ' on' : ''), text: label + (n ? ' ' + n : ''), onclick: () => { state.filter = id; render(); } });
    const search = h('input', { type: 'search', placeholder: T.search, value: state.q });
    search.addEventListener('input', () => { state.q = search.value; clearTimeout(renderTimer); renderTimer = setTimeout(render, 120); });

    const list = h('div', { class: 'list' });
    let lastDay = '';
    const here = location.pathname + location.search;
    for (const it of rows) {
      const d = dayLabel(it.t);
      if (d !== lastDay) { list.append(h('div', { class: 'day', text: d })); lastDay = d; }
      const e = eff.get(it.id);
      const mark = h('span', { class: 'st ' + e.s, title: T.status[e.s] || '' });
      if (e.s === 'resolved' || e.s === 'done') mark.textContent = '✓';
      if (e.s === 'failed') mark.textContent = '!';
      const pn = projectName(it);
      const cell = h('div', { class: 'tt' },
        h('div', { class: 't', text: it.title }),
        h('div', { class: 'sub', text: (pn ? pn + ' · ' : '') + kindName(it) }),
        it.note && e.s !== 'done' ? h('div', { class: 'n', text: it.note }) : null);
      const doneNow = e.s === 'done';
      const time = h('span', { class: 'w' }, h('span', { class: 'tm', text: when(it.t) }),
        e.s === 'working' ? null : h('button', { class: 'dn', tabindex: '-1', text: doneNow ? T.undo : T.done, title: doneNow ? T.undoTitle : T.doneTitle }));
      list.append(h('a', { class: 'row' + (here === it.href ? ' cur' : '') + (doneNow ? ' done' : ''), href: it.href, 'data-id': it.id,
        title: it.title + (it.note ? '\n' + it.note : '') + '\n' + new Date(it.t).toLocaleString(dateLocale) },
        mark, cell, h('span', { class: 'p', text: pn }), h('span', { class: 'k', text: kindName(it) }), time));
    }
    if (!rows.length) list.append(h('div', { class: 'empty', text: refreshing ? T.loading : all.length ? T.noMatch : T.empty }));

    const upd = refreshing ? T.updating : lastRefresh ? fill(T.updated, new Date(lastRefresh).toLocaleTimeString(dateLocale, { hour: '2-digit', minute: '2-digit' })) : T.savedCopy;
    const diagBtn = h('button', { text: T.diagnostics, title: T.diagnosticsTitle, onclick: () => {
      const text = diagnosticsText();
      const ok = () => { diagBtn.textContent = T.copied; setTimeout(() => { diagBtn.textContent = T.diagnostics; }, 1500); };
      const fallback = () => { const ta = h('textarea', { readonly: '' }); ta.value = text; root.querySelector('.panel').insertBefore(ta, root.querySelector('.list')); ta.select(); };
      try { navigator.clipboard.writeText(text).then(ok, fallback); } catch (err) { fallback(); }
    } });

    root.append(h('div', { class: 'panel' },
      h('div', { class: 'head' },
        h('h1', null, 'Timeline', isLocal ? h('span', { class: 'loc', text: 'LOCAL ' + VERSION, title: 'This copy is loaded from a folder on this computer, not installed from the store' }) : null, h('small', { text: threadCount(all.length) })),
        h('button', { text: T.refresh, title: upd, onclick: () => refresh(true) }),
        h('button', { class: state.dock ? '' : 'pri', text: state.dock ? T.undock : T.dock, title: state.dock ? T.undockTitle : T.dockTitle, onclick: () => { state.dock = !state.dock; save(); render(); } }),
        h('button', { text: '✕', title: T.closePanel, onclick: () => setOpen(false) })),
      h('div', { class: 'bar' }, chip('all', T.all), chip('attention', T.needsYou, nAttn), chip('unread', T.unread, nUnread), chip('working', T.working, nWork),
        h('button', { class: 'chip opt' + (state.sched ? ' on' : ''), text: T.scheduledRuns, title: T.scheduledTitle, onclick: () => { state.sched = !state.sched; save(); render(); } }), search),
      list,
      h('div', { class: 'foot' }, h('span', { text: upd + ' · ' + T.keys }), diagBtn)));
    root.querySelector('.list').scrollTop = scroll;
    if (focusInput) { const inp = root.querySelector('input'); inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    else if (focusRow) { const r = [...root.querySelectorAll('a.row')].find((a) => a.dataset.id === focusRow); if (r) r.focus(); }
  }

  /* ---------- start ---------- */

  const start = () => setTimeout(() => {
    if (!inCharge()) return;                        // another copy of this add-on runs on this page
    setLanguage(browserLanguage());
    load();
    listen();
    mount();
    if (location.hash === '#timeline') {            // opened from the toolbar button on another site
      try { history.replaceState(history.state, '', location.pathname + location.search); } catch (e) { /* keep the hash */ }
      if (!state.open) setOpen(true);
    }
    setTimeout(() => { if (!document.hidden) refresh(true); }, 2500);
  }, 800);
  function listen() {
    setInterval(() => {
      if (ui && !ui.host.isConnected) document.documentElement.append(ui.host);
      if (document.hidden) return;
      const age = Date.now() - lastRefresh;
      if (state.open ? age > 60000 : age > 180000) refresh(false);      // closed: only keeps the red count on the tab current
      else if (state.open) render();                                    // keeps "5m" style times fresh
    }, 30000);
    setInterval(() => { page.keepUp(); if (state.open && lastLoc !== location.href) render(); }, 1000);          // follow the page you are on
    document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - lastRefresh > 60000) refresh(false); });
    window.addEventListener('resize', () => { if (state.open) render(); });
    window.addEventListener('pagehide', save);
    window.addEventListener('keydown', (e) => {
      if (e.altKey && !e.ctrlKey && !e.metaKey && e.code === 'KeyT') { e.preventDefault(); setOpen(!state.open); }
      else if (e.key === 'Escape' && state.open && !docked()) setOpen(false);
    }, true);
    window.addEventListener('message', (e) => {       // toolbar button, relayed by bridge.js
      if (e.source === window && e.origin === location.origin && e.data && e.data.source === 'timeline-for-claude') {
        if (e.data.type === 'toggle') setOpen(!state.open);
        else if (e.data.type === 'open' && !state.open) setOpen(true);
      }
    });
    window.__claudeTimelineDiagnostics = diagnosticsText;
    document.dispatchEvent(new Event('timeline-for-claude:ready'));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
