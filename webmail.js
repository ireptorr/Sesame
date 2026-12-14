// Lecteur de boîte mail : dans l'onglet d'une messagerie ouverte (Outlook, Yahoo, iCloud, Proton…),
// repère les mails de la liste qui ressemblent à un code et transmet leur texte au service worker,
// qui en extrait le code. Rien n'est cliqué, ouvert ni marqué comme lu.
// (Gmail n'en a pas besoin : il est lu par son flux, même sans onglet ouvert.)
(() => {
  const api = globalThis.browser ?? globalThis.chrome; // Firefox : browser.*, Chromium : chrome.*
  if (window.__sesameWebmail) return;
  window.__sesameWebmail = true;

  const PROVIDERS = [
    [/^outlook\.(live|office|office365)\.com$|^outlook\.cloud\.microsoft$/, 'Outlook'],
    [/(^|\.)mail\.yahoo\.com$/, 'Yahoo Mail'],
    [/^mail\.aol\.com$/, 'AOL Mail'],
    [/^www\.icloud\.com$/, 'iCloud Mail'],
    [/^mail\.proton\.me$/, 'Proton Mail'],
    [/^mail\.zoho\./, 'Zoho Mail'],
    [/(^|\.)gmx\.(net|com|fr)$/, 'GMX'],
    [/(^|\.)web\.de$/, 'WEB.DE'],
    [/(^|\.)mail\.com$/, 'mail.com'],
    [/(^|\.)orange\.fr$/, 'Orange'],
    [/(^|\.)sfr\.fr$/, 'SFR'],
    [/(^|\.)free\.fr$/, 'Free'],
    [/(^|\.)laposte\.net$/, 'La Poste'],
    [/(^|\.)bbox\.fr$/, 'Bbox'],
    [/(^|\.)fastmail\.com$/, 'Fastmail'],
    [/^(app\.tuta\.com|mail\.tutanota\.com)$/, 'Tuta'],
    [/^mail\.yandex\./, 'Yandex Mail'],
    [/^mail\.infomaniak\.com$/, 'Infomaniak'],
    [/^mail\.ovh\.net$/, 'OVHcloud'],
  ];
  const host = location.hostname;
  const provider = PROVIDERS.find(([re]) => re.test(host))?.[1];
  if (!provider) return;
  // Sur les domaines qui ne servent pas qu'à la messagerie, on ne s'active que sur les pages de mail.
  const DEDICATED = /^(outlook|mail|app)\.|(^|\.)mail\.yahoo\.com$|^mail\.tutanota\.com$/;
  if (!DEDICATED.test(host) && !/mail|messagerie|appsuite|zimbra|navigator/i.test(host + location.pathname)) return;

  // Une ligne de la liste des mails, d'une messagerie à l'autre.
  const ROW = [
    '[role="option"]', '[role="row"]', '[role="listitem"]', '[role="article"]',
    '[data-test-id="message-list-item"]', // Yahoo, AOL
    '[data-shortcut-target="item-container"]', // Proton
    '[data-convid]', // Outlook
    '.list-item', '.list-mail-item', // Open-Xchange (Orange, La Poste), GMX
    '[id^="zli__"]', // Zimbra (Free)
    '#messagelist tr', // Roundcube (OVHcloud, hébergeurs)
    '.v-MailboxItem', // Fastmail
    '[class*="thread-list-item" i]', '[class*="messages-item" i]', // iCloud, Yandex
  ].join(',');
  const SENDER = '[data-test-id="senders"], [data-testid*="sender" i], [class*="sender" i], [class*="from" i], [title*="@"]';
  const MAX_TEXT = 700; // au-delà, ce n'est pas une ligne de liste mais un conteneur ou un mail ouvert
  const KEEP_MS = 30 * 60 * 1000;
  const BASELINE_MS = 6000;

  // Filtre grossier ; le vrai repérage du code se fait dans le service worker (codes.js).
  const HINT = /code|otp|\bpin\b|passcode|v[ée]rif|confirm|s[ée]curit|security|authenti|connexion|log[\s-]?in|sign[\s-]?in|token|valid|2fa|mfa/i;
  const TOKEN = /\d{4,8}|\d{3}[ -]\d{3}|\b[A-Z0-9]{4,10}\b/;

  const STATUS_WORDS = /^(non lu|unread|lu|read|important|épinglé|pinned|marqué|flagged|brouillon|draft|nouveau|new)$/i;

  // Morceaux de texte de la ligne, un par élément : des balises collées (« 664422</span><span>10:42 »)
  // ne doivent pas fusionner le code et l'heure.
  function pieces(row) {
    const out = [];
    const walker = document.createTreeWalker(row, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const t = n.nodeValue.replace(/\s+/g, ' ').trim();
      if (t && !n.parentElement?.closest('script, style')) out.push(t);
    }
    return out;
  }

  function senderOf(row, parts) {
    const el = row.querySelector(SENDER);
    const fromEl = (el?.textContent || el?.getAttribute('title') || '').replace(/\s+/g, ' ').trim();
    if (fromEl) return fromEl.slice(0, 60);
    return (parts.find((p) => p.length > 2 && !STATUS_WORDS.test(p)) || '').slice(0, 60);
  }

  // Heure de réception affichée dans la ligne : { ms } si récente, { old: true } si ancienne, {} si inconnue.
  // Mois en entier ou abrégés, jamais suivis d'une lettre (« 2 mai » oui, « 2 mails » non).
  const MONTH =
    '(janv(ier)?|f[ée]vr(ier)?|mars|avr(il)?|mai|juin|juil(let)?|ao[uû]t|sept(embre)?|oct(obre)?|nov(embre)?|d[ée]c(embre)?|' +
    'jan(uary)?|feb(ruary)?|mar(ch)?|apr(il)?|may|june?|july?|aug(ust)?|sep(t|tember)?|october|november|dec(ember)?)\\.?(?![a-zà-ÿ])';
  const OLD = new RegExp(
    [
      '\\b(hier|yesterday|avant-hier|gestern)\\b',
      '\\b\\d{1,2}[/.]\\d{1,2}([/.]\\d{2,4})?\\b',
      `\\b\\d{1,2}\\.?\\s${MONTH}`,
      `${MONTH}\\s\\d{1,2}\\b`,
    ].join('|'),
    'i'
  );
  function rowTime(row, text) {
    const now = Date.now();
    const iso = row.querySelector('time[datetime]')?.getAttribute('datetime');
    if (iso && Date.parse(iso)) return { ms: Date.parse(iso) };
    if (/(à l'instant|just now|maintenant|gerade eben)/i.test(text)) return { ms: now };
    const rel = text.match(/il y a (\d{1,2})\s?min|(\d{1,2})\s?min(?:utes?)? ago|vor (\d{1,2})\s?min/i);
    if (rel) return { ms: now - Number(rel[1] || rel[2] || rel[3]) * 60000 };
    // « 10:42 », « 10h42 », « 10:42 PM » : la plus récente qui n'est pas dans le futur.
    let best = null;
    let any = false;
    for (const m of text.matchAll(/\b([01]?\d|2[0-3])[:h]([0-5]\d)(?:\s?([ap])\.?m\.?)?(?!\d)/gi)) {
      any = true;
      let h = Number(m[1]);
      if (m[3]) h = (h % 12) + (/p/i.test(m[3]) ? 12 : 0);
      const d = new Date(now);
      d.setHours(h, Number(m[2]), 0, 0);
      if (d.getTime() <= now + 60000) best = Math.max(best ?? 0, d.getTime());
    }
    if (OLD.test(text)) return { old: true };
    if (best != null) return { ms: best };
    return any ? { old: true } : {}; // seulement des heures « futures » : c'était hier
  }

  const startedAt = Date.now();
  let firstRowAt = 0;
  const seen = new Set();

  function scan() {
    const now = Date.now();
    const rows = [...document.querySelectorAll(ROW)];
    if (rows.length && !firstRowAt) firstRowAt = now;
    // La liste arrive par morceaux au chargement : tout ce qui est là au début est « ancien »,
    // sauf si la ligne affiche une heure récente.
    const baseline = now - startedAt < BASELINE_MS || now - firstRowAt < BASELINE_MS;

    const keep = new Map();
    for (const row of rows) {
      const parts = pieces(row);
      const text = [row.getAttribute('aria-label') || '', ...parts].join(' ').trim();
      if (text.length < 8 || text.length > MAX_TEXT || !HINT.test(text) || !TOKEN.test(text)) continue;
      keep.set(row, { parts, text });
    }
    const items = [];
    for (const [row, { parts, text }] of keep) {
      if (keep.has(row.parentElement?.closest(ROW))) continue; // on garde la ligne la plus large
      const key = text.slice(0, 400);
      if (seen.has(key)) continue;
      seen.add(key);
      const time = rowTime(row, text);
      if (time.old) continue;
      let issuedMs;
      if (time.ms != null) {
        if (now - time.ms > KEEP_MS) continue;
        // L'heure affichée est arrondie à la minute : une ligne qui vient d'apparaître date de maintenant.
        issuedMs = !baseline && now - time.ms < 3 * 60000 ? now : Math.min(now, time.ms + 30000);
      } else {
        if (baseline) continue; // ancienneté inconnue au chargement : on ne prend pas le risque
        issuedMs = now;
      }
      const label = row.getAttribute('aria-label') || '';
      items.push({ text: [label, ...parts].filter(Boolean).join(' — ').slice(0, 600), sender: senderOf(row, parts), issuedMs });
    }
    return items;
  }

  const send = (items) => {
    if (!api.runtime?.id) return; // extension rechargée
    api.runtime.sendMessage({ type: 'webmail', provider, items }).catch(() => {});
  };

  let timer = null;
  const run = () => {
    timer = null;
    const items = scan();
    if (items.length) send(items);
  };
  new MutationObserver(() => {
    if (!timer) timer = setTimeout(run, 800);
  }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  run();
  // Signe de vie : le popup sait ainsi quelles boîtes sont ouvertes.
  send([]);
  setInterval(() => send([]), 60000);
})();
