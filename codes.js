// Fonctions pures : lecture du flux Gmail et repérage d'un code dans un mail.

// ---------- Flux Atom de Gmail ----------

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

function decodeEntities(s) {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
    if (e[0] === '#') {
      const n = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(n) && n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : m;
    }
    return ENTITIES[e.toLowerCase()] ?? m;
  });
}

// Gmail échappe parfois deux fois (&amp;#39;), d'où le double passage.
const clean = (s) => decodeEntities(decodeEntities(s || '')).replace(/\s+/g, ' ').trim();

function tag(src, name) {
  const m = src.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`));
  return m ? clean(m[1]) : '';
}

/** Adresse du compte, lue dans le titre du flux ("Gmail - Inbox for x@gmail.com", quelle que soit la langue). */
export function feedAccount(xml) {
  const head = xml.split('<entry')[0];
  const title = (head.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || head;
  return (clean(title).match(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/) || [''])[0].toLowerCase();
}

export function parseFeed(xml) {
  const out = [];
  for (const [, body] of xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)) {
    const author = (body.match(/<author>([\s\S]*?)<\/author>/) || [])[1] || '';
    const link = decodeEntities((body.match(/<link[^>]*href="([^"]*)"/) || [])[1] || '');
    out.push({
      id: tag(body, 'id') || link,
      title: tag(body, 'title'),
      summary: tag(body, 'summary'),
      name: tag(author, 'name'),
      email: tag(author, 'email'),
      issuedMs: Date.parse(tag(body, 'issued') || tag(body, 'modified')) || 0,
      link,
    });
  }
  return out;
}

// ---------- Repérage du code ----------

const KEYWORDS =
  /code|otp|one[\s-]?time|passcode|\bpin\b|v[ée]rif|confirm|2fa|mfa|authenti|s[ée]curit|security|connexion|log[\s-]?in|sign[\s-]?in|identifi|acc[eè]s|access|token|mot de passe|password|validation|valider|usage unique/gi;

// 123456 · 482 913 · 482-913 · G-583920 · K7Q9XZ
const TOKENS =
  /(?<![\w/.,+#-])(G-)?(\d{3}[ -]\d{3}|\d{4,8}|(?=[A-Z0-9]{4,10}(?!\w))(?=[A-Z0-9]*\d)(?=[A-Z0-9]*[A-Z])[A-Z0-9]{4,10})(?![\w/%€$£]|[.,]\d)/g;

const NOT_A_CODE_BEFORE =
  /(n°|n[o]\.|\bno\s|#|order|commande|r[ée]f[ée]rence|\bref\b|facture|invoice|ticket|dossier|colis|tracking|suivi|siret|t[ée]l\b|phone|montant|total|prix|price)[\s:]*$/i;
const NOT_A_CODE_AFTER = /^\s?(€|\$|£|eur\b|usd\b|%|km\b|kg\b|mb\b|gb\b|go\b|mo\b|ko\b)/i;
const PROMO = /promo|r[ée]duc|discount|coupon|voucher|offre|soldes|bon d'achat|cadeau|gift|\d\s?%|% off|\bsale\b/i;

function score(text, index, length, value, keywords) {
  // Distance au mot-clé le plus proche ("code : 123456" ou "123456 est votre code").
  let gap = Infinity;
  for (const k of keywords) {
    if (k.end <= index) gap = Math.min(gap, index - k.end);
    else if (k.start >= index + length && k.start - (index + length) <= 30) {
      gap = Math.min(gap, k.start - (index + length) + 5);
    }
  }
  const digits = /^\d+$/.test(value);
  if (!digits && gap > 25) return -Infinity; // codes alphanumériques : seulement collés au mot-clé

  let s = gap <= 25 ? 5 : gap <= 60 ? 3 : gap <= 120 ? 1 : 0;
  if (digits) s += value.length === 6 ? 2 : 1;
  if (/[:：]\s*$/.test(text.slice(Math.max(0, index - 3), index))) s += 1;
  if (NOT_A_CODE_BEFORE.test(text.slice(Math.max(0, index - 14), index))) s -= 6;
  if (NOT_A_CODE_AFTER.test(text.slice(index + length, index + length + 5))) s -= 6;
  if (/[€$£]\s?$/.test(text.slice(Math.max(0, index - 2), index))) s -= 6;
  if (PROMO.test(text.slice(Math.max(0, index - 50), index + length + 30))) s -= 6;
  if (digits && value.length === 4 && /^(19|20)\d\d$/.test(value)) s -= 3;
  return s;
}

/** Renvoie le code trouvé dans le texte du mail, ou null. */
export function extractCode(text) {
  if (!text) return null;
  const keywords = [...text.matchAll(KEYWORDS)].map((m) => ({ start: m.index, end: m.index + m[0].length }));
  if (!keywords.length) return null;

  let best = null;
  for (const m of text.matchAll(TOKENS)) {
    const value = m[2].replace(/[ -]/g, '');
    const s = score(text, m.index, m[0].length, value, keywords);
    if (s >= 5 && (!best || s > best.s)) best = { s, value };
  }
  return best ? best.value : null;
}

// ---------- Correspondance mail <-> site ----------

const SECOND_LEVEL = new Set(['co', 'com', 'org', 'net', 'gov', 'gouv', 'ac', 'edu']);

/** "accounts.google.com" -> "google", "impots.gouv.fr" -> "impots" */
export function siteKey(host) {
  const parts = (host || '').toLowerCase().replace(/^www\./, '').split('.').filter(Boolean);
  if (parts.length < 2) return parts[0] || '';
  const tld = parts[parts.length - 1];
  const sld = parts[parts.length - 2];
  if (parts.length >= 3 && tld.length === 2 && SECOND_LEVEL.has(sld)) return parts[parts.length - 3];
  return sld;
}

export function matchesSite(entry, hosts) {
  const sender = siteKey((entry.email || '').split('@')[1] || '');
  const hay = `${entry.name} ${entry.title} ${entry.email}`.toLowerCase();
  return hosts.some((host) => {
    const key = siteKey(host);
    if (key.length < 3) return false;
    return hay.includes(key) || (sender.length >= 4 && key.includes(sender));
  });
}
