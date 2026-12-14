// Arrière-plan : lit les mails non lus de Gmail (flux Atom, avec la session déjà ouverte
// dans le navigateur), sur tous les comptes connectés, et garde les codes trouvés 30 min.
// Rien ne sort du navigateur : aucune donnée n'est envoyée ailleurs que chez Gmail.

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
const DEFAULTS = { autoFill: true, account: 'all' };

let cache = { at: 0, key: null, value: null };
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

async function readAccounts(setting) {
  if (setting !== 'all') {
    try {
      return { accounts: [await readAccount(Number(setting))], error: null };
    } catch (error) {
      return { accounts: [], error };
    }
  }
  if (!known.list || !known.list.length || Date.now() - known.at > ACCOUNTS_TTL) return discover();
  const results = await Promise.allSettled(known.list.map((a) => readAccount(a.index)));
  const accounts = [];
  for (const [i, r] of results.entries()) {
    if (r.status !== 'fulfilled' || r.value.email !== known.list[i].email) return discover(); // les comptes ont bougé
    accounts.push(r.value);
  }
  return { accounts, error: null };
}

async function loadCodes(force = false) {
  const { account } = await getSettings();
  const key = String(account);
  if (!force && cache.value && cache.key === key && Date.now() - cache.at < CACHE_MS) return cache.value;
  if (inflight) return inflight;

  inflight = (async () => {
    const { accounts, error } = await readAccounts(account);
    const status = accounts.length ? 'ok' : error?.auth ? 'auth' : 'error';

    // On garde les codes déjà vus (même si le mail a été lu depuis) pendant 30 min.
    const { recent = [] } = await api.storage.session.get('recent');
    const byId = new Map(recent.map((e) => [e.id, e]));
    for (const acc of accounts) {
      for (const e of acc.entries) {
        if (byId.has(e.id)) continue;
        const code = extractCode(`${e.title} — ${e.summary}`);
        if (code) {
          byId.set(e.id, { id: e.id, code, title: e.title, name: e.name, email: e.email, issuedMs: e.issuedMs, account: acc.email });
        }
      }
    }
    const now = Date.now();
    const codes = [...byId.values()]
      .filter((e) => now - e.issuedMs < KEEP_MS)
      .sort((a, b) => b.issuedMs - a.issuedMs);
    await api.storage.session.set({ recent: codes });

    const value = { status, codes, accounts: known.list || [] };
    cache = { at: Date.now(), key, value };
    return value;
  })().finally(() => {
    inflight = null;
  });
  return inflight;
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
  const [{ status, codes, accounts }, settings, used] = await Promise.all([loadCodes(true), getSettings(), getUsed()]);
  return {
    status,
    settings,
    accounts,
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
