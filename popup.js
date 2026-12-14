const api = globalThis.browser ?? globalThis.chrome; // Firefox : browser.*, Chromium : chrome.*
const $ = (id) => document.getElementById(id);
const IS_FIREFOX = api.runtime.getURL('').startsWith('moz-extension:');
// Firefox n'accorde pas toujours l'accès aux sites à l'installation : on le demande ici.
const ORIGINS = ['https://mail.google.com/*', 'http://*/*', 'https://*/*'];

// Textes dans la langue du navigateur (_locales/fr, _locales/en ; anglais par défaut).
const t = (key, ...subs) => api.i18n.getMessage(key, subs.map(String)) || key;
document.documentElement.lang = api.i18n.getUILanguage();
for (const el of document.querySelectorAll('[data-i18n]')) el.textContent = t(el.dataset.i18n);
for (const el of document.querySelectorAll('[data-i18n-label]')) {
  el.title = t(el.dataset.i18nLabel);
  el.setAttribute('aria-label', el.title);
}

const STATUS = {
  loading: '…',
  ok: t('statusOk'),
  auth: t('statusAuth'),
  error: t('statusError'),
  perm: t('statusPerm'),
};

let lastHeroId = null;

function setStatus(state) {
  $('status').dataset.state = state;
  $('status-text').textContent = STATUS[state] || state;
}

function ago(ms, short = false) {
  const min = Math.floor((Date.now() - ms) / 60000);
  return min < 1 ? t('justNow') : t(short ? 'minShort' : 'minAgo', min);
}

const groupsOf = (code) => (code.length === 6 ? [3, 3] : code.length === 8 ? [4, 4] : [code.length]);
const split = (code) => {
  let i = 0;
  return groupsOf(code).map((n) => code.slice(i, (i += n)));
};

function renderCode(el, code) {
  el.replaceChildren(
    ...split(code).map((part) => {
      const s = document.createElement('span');
      s.className = 'g';
      s.textContent = part;
      return s;
    })
  );
  el.setAttribute('aria-label', t('codeLabel', code.split('').join(' ')));
}

async function copy(code) {
  try {
    await navigator.clipboard.writeText(code);
    return true;
  } catch {
    return false;
  }
}

// Copie le code puis l'insère dans le champ de la page active (s'il y en a un).
async function insert(item) {
  await copy(item.code);
  const [tab] = await api.tabs.query({ active: true, currentWindow: true });
  if (tab?.id == null) return false;
  try {
    const res = await api.tabs.sendMessage(tab.id, { type: 'fill', code: item.code, id: item.id });
    return !!res?.ok;
  } catch {
    return false; // pas de script sur cette page (onglet système, boutique d'extensions…)
  }
}

// Initiale de l'expéditeur, sur une teinte terreuse stable (même expéditeur = même couleur).
const TINTS = ['#b83c27', '#8f5312', '#2f6b5e', '#46588a', '#7a4a72', '#56612f', '#8a4a2b'];
function stamp(el, name) {
  const letter = (name.match(/[\p{L}\p{N}]/u) || ['?'])[0].toUpperCase();
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.codePointAt(0)) >>> 0;
  el.textContent = letter;
  el.style.setProperty('--c', TINTS[h % TINTS.length]);
  return el;
}

function renderHero(item) {
  const fresh = item.id !== lastHeroId;
  lastHeroId = item.id;
  const hero = $('hero');
  hero.hidden = false;
  hero.classList.toggle('fresh', fresh);
  stamp($('hero-mono'), item.from);
  $('hero-from').textContent = item.from;
  $('hero-from').title = item.subject || '';
  $('hero-time').textContent = item.used ? `${t('alreadyUsed')} · ${ago(item.issuedMs)}` : ago(item.issuedMs);
  renderCode($('hero-code'), item.code);
  $('hero-note').textContent = '';

  const ins = $('hero-insert');
  ins.classList.remove('ok');
  ins.textContent = t('fillInPage');
  ins.onclick = async () => {
    const ok = await insert(item);
    ins.textContent = ok ? t('filled') : t('copied');
    ins.classList.add('ok');
    if (ok) setTimeout(() => window.close(), 600);
    else $('hero-note').textContent = t('noField');
  };

  const cp = $('hero-copy');
  cp.textContent = t('copy');
  cp.classList.remove('ok');
  cp.onclick = async () => {
    if (!(await copy(item.code))) return;
    cp.textContent = t('copied');
    cp.classList.add('ok');
    setTimeout(() => {
      cp.textContent = t('copy');
      cp.classList.remove('ok');
    }, 1500);
  };
}

function renderList(items) {
  const list = $('list');
  list.replaceChildren();
  for (const item of items) {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `row${item.used ? ' used' : ''}`;
    btn.title = item.subject || '';
    const code = document.createElement('span');
    code.className = 'row-code';
    code.textContent = split(item.code).join(' ');
    const meta = document.createElement('span');
    meta.className = 'row-meta';
    meta.textContent = `${item.from} · ${ago(item.issuedMs, true)}`;
    const end = document.createElement('span');
    end.className = 'row-end action';
    end.textContent = item.used ? t('used') : t('fill');
    if (item.used) end.classList.remove('action');
    const mono = stamp(document.createElement('span'), item.from);
    mono.className = 'mono';
    mono.setAttribute('aria-hidden', 'true');
    btn.append(mono, code, meta, end);
    btn.addEventListener('click', async () => {
      const ok = await insert(item);
      end.className = 'row-end done';
      end.textContent = ok ? t('filled') : t('copied');
      if (ok) setTimeout(() => window.close(), 600);
    });
    li.append(btn);
    list.append(li);
  }
  $('older').hidden = items.length === 0;
}

// Comptes détectés automatiquement : un seul -> on l'affiche ; plusieurs -> « Tous » ou l'un d'eux.
function renderAccounts(accounts = [], setting) {
  const select = $('account');
  const single = $('account-single');
  $('account-row').hidden = accounts.length === 0 && setting === 'all';
  if (accounts.length <= 1 && setting === 'all') {
    $('account-label').textContent = t('accountOne');
    select.hidden = true;
    single.hidden = false;
    single.textContent = accounts[0]?.email || '';
    single.title = single.textContent;
    return;
  }
  $('account-label').textContent = t('accountMany');
  select.hidden = false;
  single.hidden = true;
  select.replaceChildren(new Option(t('accountAll', accounts.length), 'all'));
  for (const a of accounts) select.append(new Option(a.email || t('accountN', a.index + 1), String(a.index)));
  if (setting !== 'all' && !accounts.some((a) => String(a.index) === String(setting))) {
    select.append(new Option(t('accountN', Number(setting) + 1), String(setting)));
  }
  select.value = String(setting);
}

// Panneau d'état quand il n'y a aucun code à montrer.
const STATES = {
  auth: {
    title: t('authTitle'),
    text: t('authText'),
    action: t('authAction'),
    run: () => api.tabs.create({ url: 'https://mail.google.com/' }),
  },
  error: {
    title: t('errorTitle'),
    text: t('errorText'),
    action: t('errorAction'),
    run: () => refresh(),
  },
  perm: {
    title: t('permTitle'),
    text: t('permText'),
    action: t('permAction'),
    // Appel direct, sans await avant : Firefox n'accepte la demande que pendant le clic.
    run: () => api.permissions.request({ origins: ORIGINS }).then((ok) => ok && location.reload()),
  },
};

function showState(kind) {
  const s = STATES[kind];
  $('auth').hidden = !s;
  if (!s) return;
  $('auth').querySelector('.state-title').textContent = s.title;
  $('auth').querySelector('.state-text').textContent = s.text;
  $('open-gmail').textContent = s.action;
  $('open-gmail').onclick = s.run;
}

function render({ status, codes, settings, accounts }) {
  setStatus(status);
  $('autofill').checked = settings.autoFill;
  renderAccounts(accounts, settings.account);

  const [first, ...rest] = codes;
  $('skeleton').hidden = true;
  if (first) renderHero(first);
  else $('hero').hidden = true;
  renderList(rest);
  $('empty').hidden = codes.length > 0 || status !== 'ok';
  showState(codes.length ? null : status);
}

async function hasAccess() {
  try {
    return await api.permissions.contains({ origins: ORIGINS });
  } catch {
    return true;
  }
}

async function refresh() {
  if (!(await hasAccess())) {
    setStatus('perm');
    $('skeleton').hidden = true;
    showState('perm');
    return;
  }
  const btn = $('refresh');
  btn.classList.add('spin');
  if (!lastHeroId) setStatus('loading');
  try {
    const res = await api.runtime.sendMessage({ type: 'list' });
    if (!res || res.error) throw new Error(res?.error);
    render(res);
  } catch {
    setStatus('error');
    $('skeleton').hidden = true;
    if ($('hero').hidden) showState('error');
  } finally {
    setTimeout(() => btn.classList.remove('spin'), 300);
  }
}

function renderHint(shortcut) {
  const hint = $('hint');
  hint.replaceChildren();
  if (shortcut) {
    shortcut.split('+').forEach((key, i) => {
      if (i) hint.append(' + ');
      const k = document.createElement('kbd');
      k.textContent = key.replace('Shift', t('keyShift'));
      hint.append(k);
    });
    // typographie : « Alt + Maj + C : … » en français, « Alt + Shift + C: … » en anglais
    hint.append(`${t('keyShift') === 'Maj' ? ' : ' : ': '}${t('hintShortcut')}`);
  } else if (IS_FIREFOX) {
    hint.textContent = t('hintFirefox');
  } else {
    const a = document.createElement('a');
    a.textContent = t('hintChoose');
    a.addEventListener('click', () => api.tabs.create({ url: 'chrome://extensions/shortcuts' }));
    hint.append(a);
  }
}

$('autofill').addEventListener('change', (e) => api.storage.local.set({ autoFill: e.target.checked }));
$('account').addEventListener('change', async (e) => {
  const v = e.target.value;
  await api.storage.local.set({ account: v === 'all' ? 'all' : Number(v) });
  lastHeroId = null;
  refresh();
});
$('refresh').addEventListener('click', refresh);

api.commands.getAll().then((cmds) => renderHint(cmds.find((c) => c.name === 'fill-code')?.shortcut));
refresh();
