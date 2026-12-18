// Arrière-plan : lit les mails non lus de Gmail (flux Atom, avec la session déjà ouverte
// dans le navigateur) sur tous les comptes connectés, reçoit ceux des autres messageries
// ouvertes dans un onglet (webmail.js), et garde les codes trouvés 30 min.
// Rien ne sort du navigateur : la seule requête réseau est celle faite à Gmail.

import { parseFeed, feedAccount, extractCode, matchesSite } from './codes.js';

const api = globalThis.browser ?? globalThis.chrome; // Firefox : browser.*, Chromium : chrome.*

const GMAIL = 'https://mail.google.com/mail';
// Boîte de réception + onglet « Notifications », où Gmail range souvent les codes.
const LABELS = ['', '^sq_ig_i_notification'];
const MAX_ACCOUNTS = 5;
const CACHE_MS = 3000;
const ACCOUNTS_TTL = 10 * 60 * 1000;
const KEEP_MS = 30 * 60 * 1000;
const EARLY_MS = 3 * 60 * 1000; // un mail arrivé juste avant la page compte s'il vient du même site
const MANUAL_MS = 10 * 60 * 1000;
const WEBMAIL_ALIVE_MS = 3 * 60 * 1000; // un onglet de messagerie donne signe de vie chaque minute
const DEFAULTS = { autoFill: true, autoSubmit: true };

let cache = { at: 0, value: null };
let known = { at: 0, list: null }; // comptes détectés : [{ index, email }]
let inflight = null;

const getSettings = () => api.storage.local.get(DEFAULTS);

async function fetchFeed(index, label) {
  const url = `${GMAIL}/u/${index}/feed/atom${label ? '/' + encodeURIComponent(label) : ''}`;
  const res = await fetch(url, { credentials: 'include', cache: 'no-store' });
  const text = res.ok ? await res.text() : '';
  if (!text.includes('<feed')) {
    const err = new Error(`Gmail a répondu ${res.status}`);
    err.auth = res.status === 401 || res.status === 403 || res.ok;
    throw err;
  }
  return { email: feedAccount(text), entries: parseFeed(text) };
}

// Un compte = sa boîte de réception (obligatoire) + l'onglet Notifications (bonus).
async function readAccount(index) {
  const [inbox, extra] = await Promise.allSettled(LABELS.map((l) => fetchFeed(index, l)));
  if (inbox.status === 'rejected') throw inbox.reason;
  const entries = [...inbox.value.entries, ...(extra.status === 'fulfilled' ? extra.value.entries : [])];
  return { index, email: inbox.value.email, entries };
}

// Gmail numérote les comptes ouverts u/0, u/1… : on avance jusqu'à une erreur ou un doublon.
async function discover() {
  const found = [];
  let error = null;
  for (let i = 0; i < MAX_ACCOUNTS; i++) {
    try {
      const acc = await readAccount(i);
      if (found.some((a) => a.email && a.email === acc.email)) break;
      found.push(acc);
    } catch (err) {
      if (i === 0) error = err;
      break;
    }
  }
  known = { at: Date.now(), list: found.map(({ index, email }) => ({ index, email })) };
  return { accounts: found, error };
}

// Toujours tous les comptes ouverts : il n'y a rien à choisir.
async function readAccounts() {
  if (!known.list || !known.list.length || Date.now() - known.at > ACCOUNTS_TTL) return discover();
  const results = await Promise.allSettled(known.list.map((a) => readAccount(a.index)));
  const accounts = [];
  for (const [i, r] of results.entries()) {
    if (r.status !== 'fulfilled' || r.value.email !== known.list[i].email) return discover(); // les comptes ont bougé
    accounts.push(r.value);
  }
  return { accounts, error: null };
}

// Les codes récents sont modifiés par Gmail et par les onglets de messagerie : une écriture à la fois.
let lock = Promise.resolve();
function updateRecent(add) {
  const run = async () => {
    const { recent = [] } = await api.storage.session.get('recent');
    const byId = new Map(recent.map((e) => [e.id, e]));
    for (const e of add) if (!byId.has(e.id)) byId.set(e.id, e); // un code déjà vu garde sa date
    const now = Date.now();
    const codes = [...byId.values()]
      .filter((e) => now - e.issuedMs < KEEP_MS)
      .sort((a, b) => b.issuedMs - a.issuedMs);
    await api.storage.session.set({ recent: codes });
    return codes;
  };
  lock = lock.then(run, run);
  return lock;
}

async function aliveWebmails() {
  const { webmails = {} } = await api.storage.session.get('webmails');
  const now = Date.now();
  return Object.keys(webmails).filter((name) => now - webmails[name] < WEBMAIL_ALIVE_MS).sort();
}

async function loadCodes(force = false) {
  if (!force && cache.value && Date.now() - cache.at < CACHE_MS) return cache.value;
  if (inflight) return inflight;

  inflight = (async () => {
    const [{ accounts, error }, webmails] = await Promise.all([readAccounts(), aliveWebmails()]);
    const status = accounts.length || webmails.length ? 'ok' : error?.auth ? 'auth' : 'error';

    // On garde les codes déjà vus (même si le mail a été lu depuis) pendant 30 min.
    const found = [];
    for (const acc of accounts) {
      for (const e of acc.entries) {
        const code = extractCode(`${e.title} — ${e.summary}`);
        if (code) found.push({ id: e.id, code, title: e.title, name: e.name, email: e.email, issuedMs: e.issuedMs, account: acc.email });
      }
    }
    const codes = await updateRecent(found);

    const sources = [
      ...(known.list || []).map((a) => ({ kind: 'gmail', name: 'Gmail', email: a.email })),
      ...webmails.map((name) => ({ kind: 'webmail', name })),
    ];
    const value = { status, codes, sources };
    cache = { at: Date.now(), value };
    return value;
  })().finally(() => {
    inflight = null;
  });
  return inflight;
}

// Mails transmis par l'onglet d'une messagerie (webmail.js) : le code y est cherché ici.
async function addWebmail({ provider, items = [] }) {
  if (typeof provider !== 'string' || !Array.isArray(items)) return { ok: false };
  const { webmails = {} } = await api.storage.session.get('webmails');
  const isNew = !webmails[provider];
  webmails[provider] = Date.now();
  await api.storage.session.set({ webmails });
  const found = [];
  for (const it of items.slice(0, 50)) {
    const text = String(it?.text || '').slice(0, 600);
    const code = extractCode(text);
    const issuedMs = Number(it?.issuedMs);
    if (!code || !(issuedMs > 0) || issuedMs > Date.now() + 60000) continue;
    found.push({
      id: `${provider}:${code}`, // un même mail peut apparaître dans plusieurs lignes : un code = une entrée
      code,
      title: text.slice(0, 160),
      name: String(it.sender || '').slice(0, 60) || provider,
      email: '',
      issuedMs: Math.min(issuedMs, Date.now()),
      account: provider,
    });
  }
  if (found.length) await updateRecent(found);
  if (found.length || isNew) cache = { at: 0, value: null };
  return { ok: true };
}

const sender = (e) => e.name || (e.email || '').split('@')[1] || 'Gmail';

async function getUsed() {
  const { used = [] } = await api.storage.session.get('used');
  return used;
}

async function markUsed(id) {
  const used = await getUsed();
  if (!used.includes(id)) await api.storage.session.set({ used: [id, ...used].slice(0, 100) });
  return { ok: true };
}

// Meilleur code pour une page qui affiche un champ de code depuis `since`.
async function bestFor({ hosts = [], since = Date.now(), manual = false }) {
  const [{ status, codes }, settings, used] = await Promise.all([loadCodes(), getSettings(), getUsed()]);
  const now = Date.now();
  const list = codes
    .map((e) => ({ ...e, match: matchesSite(e, hosts) }))
    .filter((e) =>
      manual
        ? now - e.issuedMs < MANUAL_MS
        : !used.includes(e.id) &&
          (e.issuedMs >= since - 20000 || (e.match && e.issuedMs >= since - EARLY_MS))
    )
    .sort((a, b) => b.match - a.match || b.issuedMs - a.issuedMs);
  const b = list[0];
  return {
    status,
    autoFill: settings.autoFill,
    best: b ? { id: b.id, code: b.code, from: sender(b) } : null,
  };
}

async function listAll() {
  const [{ status, codes, sources }, settings, used] = await Promise.all([loadCodes(true), getSettings(), getUsed()]);
  return {
    status,
    settings,
    sources,
    codes: codes.map((e) => ({
      id: e.id, code: e.code, from: sender(e), subject: e.title, issuedMs: e.issuedMs,
      account: e.account, used: used.includes(e.id),
    })),
  };
}

api.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  const handlers = {
    check: () => bestFor(msg),
    list: () => listAll(),
    used: () => markUsed(msg.id),
    webmail: () => addWebmail(msg),
  };
  const handler = handlers[msg?.type];
  if (!handler) return false;
  handler().then(sendResponse, (err) => sendResponse({ error: String(err?.message || err) }));
  return true;
});

api.commands.onCommand.addListener(async (command) => {
  if (command !== 'fill-code') return;
  const [tab] = await api.tabs.query({ active: true, lastFocusedWindow: true });
  if (tab?.id != null) api.tabs.sendMessage(tab.id, { type: 'shortcut' }).catch(() => {});
});
