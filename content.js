// Script de page : repère un champ « code de vérification », demande au service
// worker si un code est arrivé par mail, puis l'insère (sans jamais valider le formulaire).
(() => {
  const api = globalThis.browser ?? globalThis.chrome; // Firefox : browser.*, Chromium : chrome.*
  if (window.__codesMail) return;
  window.__codesMail = true;

  const POLL_VISIBLE = 4000;
  const POLL_HIDDEN = 10000;
  const WATCH_FOR = 4 * 60 * 1000;

  // ---------- Détection du champ ----------

  const STRONG =
    /one time|\botp\b|totp|\b2fa\b|\bmfa\b|passcode|verif|vérif|two (factor|step)|2 step|security code|auth\w* code|confirmation code|login code|sign ?in code|access code|code (de |d )?(s[ée]curit[ée]|v[ée]rification|confirmation|connexion|validation|acc[eè]s)|double authentification/;
  const WEAK = /\bcode\b|\bpin\b|token|digit|chiffre/;
  const NEG =
    /promo|coupon|voucher|gift|cadeau|discount|r[ée]duc|postal|\bzip\b|post code|country|pays|area code|captcha|referral|parrain|invit|\biban\b|\bbic\b|swift|\bcvv\b|\bcvc\b|\bcsc\b|\bcard\b|\bcarte\b|search|recherche|siret|siren|\btva\b|\bvat\b|bar ?code|\bsku\b|\bean\b|fid[ée]lit/;
  const PAGE_HINT =
    /(code|otp)[^.]{0,80}(sent|envoy|re[çc]u|received|mail)|(enter|saisi|entrez|tapez|indiquez|renseignez)[^.]{0,60}(code|otp)|v[ée]rif(y|ication|iez)|one[\s-]?time|\b2fa\b|two[\s-]?(factor|step)|authentification|authentication/i;
  const BAD_AUTOCOMPLETE = /^(cc-|tel|postal|email|username|current-password|new-password|street|address|country|name|given|family|bday)/;
  const OK_TYPES = new Set(['', 'text', 'tel', 'number']);

  const normalize = (s) =>
    String(s || '')
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .replace(/[_\-.[\]:/]+/g, ' ')
      .toLowerCase();

  function visible(el) {
    if (el.disabled || el.readOnly) return false;
    const r = el.getBoundingClientRect();
    if (r.width < 4 || r.height < 4) return false;
    const st = getComputedStyle(el);
    return st.visibility !== 'hidden' && st.display !== 'none';
  }

  // Nom, id, placeholder, libellés… (sans les classes CSS, trop bruitées pour exclure un champ).
  function describe(el) {
    const labels = [...(el.labels || [])].map((l) => l.textContent);
    const by = (el.getAttribute('aria-labelledby') || '')
      .split(/\s+/)
      .map((id) => id && document.getElementById(id)?.textContent);
    return normalize(
      [el.name, el.id, el.placeholder, el.getAttribute('aria-label'), el.title,
        el.getAttribute('data-testid'), ...labels, ...by].join(' ')
    );
  }
  const classes = (el) => normalize(typeof el.className === 'string' ? el.className : '');

  function usable(el) {
    const type = (el.getAttribute('type') || '').toLowerCase();
    const ac = (el.getAttribute('autocomplete') || '').toLowerCase().trim();
    if (ac === 'one-time-code') return type !== 'hidden' && visible(el);
    if (!OK_TYPES.has(type) || BAD_AUTOCOMPLETE.test(ac)) return false;
    return visible(el);
  }

  let pageHintCache = null;
  const pageHint = () =>
    (pageHintCache ??= PAGE_HINT.test(`${document.title} ${(document.body?.innerText || '').slice(0, 20000)}`));

  function scoreSingle(el) {
    if ((el.getAttribute('autocomplete') || '').toLowerCase().trim() === 'one-time-code') return 10;
    const text = describe(el);
    if (NEG.test(text)) return 0;
    const all = `${text} ${classes(el)}`;
    let s = STRONG.test(all) ? 6 : WEAK.test(all) ? 3 : 0;
    const ml = el.maxLength;
    if (ml >= 4 && ml <= 10) s += 2;
    else if (ml > 0 && (ml < 4 || ml > 12)) s -= 3;
    const numeric =
      el.inputMode === 'numeric' || el.type === 'tel' || el.type === 'number' || /\\d|0-9/.test(el.pattern || '');
    if (numeric) s += 1;
    if (s >= 2 && s < 5 && pageHint()) s += 2;
    return s;
  }

  // Champs « une case par chiffre » : 4 à 8 cases de 1 caractère côte à côte.
  function findSplit(inputs) {
    const singles = inputs.filter((el) => el.maxLength === 1 && usable(el) && !NEG.test(describe(el)));
    if (singles.length < 4) return null;
    const set = new Set(singles);
    for (const el of singles) {
      let node = el.parentElement;
      for (let depth = 0; node && depth < 4; depth++, node = node.parentElement) {
        const group = [...node.querySelectorAll('input')].filter((i) => set.has(i));
        if (group.length >= 4 && group.length <= 8) return group;
        if (group.length > 8) break;
      }
    }
    return null;
  }

  function scan() {
    pageHintCache = null;
    const inputs = [...document.querySelectorAll('input')].slice(0, 200);
    if (!inputs.length) return null;
    const split = findSplit(inputs);
    let best = null;
    for (const el of inputs) {
      if (el.maxLength === 1 || !usable(el)) continue;
      const s = scoreSingle(el);
      if (s >= 5 && (!best || s > best.s)) best = { s, el };
    }
    if (best && best.s >= 10) return { els: [best.el] };
    if (split) return { els: split };
    return best ? { els: [best.el] } : null;
  }

  const alive = (t) => t && t.els.every((el) => el.isConnected && visible(el));
  const empty = (t) => t.els.every((el) => !el.value);
  const same = (a, b) => a && b && a.els.length === b.els.length && a.els.every((el, i) => el === b.els[i]);

  // ---------- Insertion ----------

  function setValue(el, value) {
    const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, value); // marche aussi avec React
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    el.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true, key: value.slice(-1) }));
  }

  async function fill(t, code) {
    if (t.els.length === 1) {
      const el = t.els[0];
      el.focus();
      setValue(el, code);
      return el.value === code;
    }
    // Beaucoup de champs à cases gèrent le collage : on essaie d'abord ça.
    const first = t.els[0];
    first.focus();
    try {
      const data = new DataTransfer();
      data.setData('text/plain', code);
      first.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }));
    } catch {}
    await new Promise((r) => setTimeout(r, 60));
    if (t.els.map((el) => el.value).join('') === code) return true;
    t.els.forEach((el, i) => {
      el.focus();
      setValue(el, code[i] || '');
    });
    return t.els.map((el) => el.value).join('') === code.slice(0, t.els.length);
  }

  // ---------- Petite carte en bas de l'écran ----------
  // Un talon de ticket papier : le code à gauche, l'action sur la partie détachable.
  // Isolé dans un shadow DOM ; les encoches sont de vraies découpes (masque), la page se voit au travers.

  const CARD_CSS = `
    :host{all:initial}
    .card{
      --paper:#fffdf9;--ink:#1a1a19;--muted:#64625b;--dash:#cbc6bb;--accent:#b83c27;--accent-hover:#a1331f;--ok:#2f7a55;
      --display:"Bahnschrift","DIN Alternate","DIN Next LT Pro","Barlow","Segoe UI",system-ui,sans-serif;
      display:flex;align-items:stretch;min-width:300px;max-width:min(92vw,460px);
      color:var(--ink);font:13px/1.35 "Segoe UI Variable Text","Segoe UI",system-ui,-apple-system,"Helvetica Neue",sans-serif;
      -webkit-font-smoothing:antialiased;
      filter:drop-shadow(0 0 .6px rgba(26,26,25,.4)) drop-shadow(0 10px 16px rgba(26,26,25,.22));
      animation:in .22s cubic-bezier(.2,.8,.2,1) both;
      transition:opacity .12s ease-in,translate .12s ease-in;
    }
    .card.out{opacity:0;translate:0 6px}
    .main{position:relative;flex:1;min-width:0;padding:11px 40px 12px 14px;background:var(--paper);border-radius:12px 0 0 12px;overflow:hidden;
      -webkit-mask:radial-gradient(circle 7px at 100% 0,#0000 97%,#000) top/100% 51% no-repeat,radial-gradient(circle 7px at 100% 100%,#0000 97%,#000) bottom/100% 51% no-repeat;
      mask:radial-gradient(circle 7px at 100% 0,#0000 97%,#000) top/100% 51% no-repeat,radial-gradient(circle 7px at 100% 100%,#0000 97%,#000) bottom/100% 51% no-repeat}
    .stub{flex:none;width:108px;display:grid;place-items:center;padding:0 12px;border-radius:0 12px 12px 0;
      background:linear-gradient(to bottom,var(--dash) 55%,#0000 0) 0 0/1.5px 7px repeat-y,var(--paper);
      -webkit-mask:radial-gradient(circle 7px at 0 0,#0000 97%,#000) top/100% 51% no-repeat,radial-gradient(circle 7px at 0 100%,#0000 97%,#000) bottom/100% 51% no-repeat;
      mask:radial-gradient(circle 7px at 0 0,#0000 97%,#000) top/100% 51% no-repeat,radial-gradient(circle 7px at 0 100%,#0000 97%,#000) bottom/100% 51% no-repeat}
    .solo .main{border-radius:12px;-webkit-mask:none;mask:none}
    .head{display:flex;align-items:center;gap:7px;min-width:0}
    .mark{flex:none;width:18px;height:18px;display:block}
    .label{min-width:0;font-size:10.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .code{margin-top:5px;font:600 27px/1 var(--display);letter-spacing:.06em;font-variant-numeric:tabular-nums;white-space:nowrap}
    .code .g+.g{margin-left:.3em}
    .code.plain{margin-top:4px;font:400 13px/1.35 "Segoe UI Variable Text","Segoe UI",system-ui,sans-serif;letter-spacing:0;color:var(--muted);white-space:normal}
    button{font:600 13px/1 "Segoe UI Variable Text","Segoe UI",system-ui,-apple-system,sans-serif;cursor:pointer}
    .go{width:100%;height:34px;border:1px solid var(--accent);border-radius:8px;background:var(--accent);color:var(--paper);transition:background-color .12s,scale .12s}
    .go:hover{background:var(--accent-hover)}
    .go:active{scale:.97}
    .go.ghost{background:transparent;border-color:var(--dash);color:var(--ink)}
    .go.ghost:hover{background:#f1ede4}
    .done-label{display:flex;align-items:center;gap:6px;color:var(--ok);font-weight:650}
    .done-label svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
    .x{position:absolute;top:7px;right:9px;display:grid;place-items:center;width:24px;height:24px;border:0;border-radius:6px;background:transparent;color:var(--muted)}
    .x:hover{background:#f1ede4;color:var(--ink)}
    .x svg{width:11px;height:11px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round}
    :focus-visible{outline:2px solid var(--ink);outline-offset:2px}
    .bar{position:absolute;left:0;right:0;bottom:0;height:2px;background:var(--ok);opacity:.55;transform-origin:left;animation:shrink linear forwards}
    @keyframes in{from{opacity:0;translate:0 10px}}
    @keyframes shrink{to{transform:scaleX(0)}}
    @media (prefers-reduced-motion:reduce){.card{animation:none;transition:none}.bar{display:none}}
  `;

  // Le logo, en ligne (trois aplats, pas de dégradé).
  const MARK_SVG = `<svg class="mark" viewBox="0 0 128 128" aria-hidden="true">
    <rect width="128" height="128" rx="26" fill="#1A1A19"/>
    <path fill="#B8402C" d="M24 58a6 6 0 0 1 6-6h68a6 6 0 0 1 6 6v40a8 8 0 0 1-8 8H32a8 8 0 0 1-8-8Z"/>
    <rect x="35" y="24" width="58" height="56" rx="5" fill="#F3EFE6"/>
    <rect x="45" y="42" width="10" height="10" rx="2" fill="#1A1A19"/><rect x="59" y="42" width="10" height="10" rx="2" fill="#1A1A19"/><rect x="73" y="42" width="10" height="10" rx="2" fill="#1A1A19"/>
    <path fill="#E2553C" d="M24 64 61.2 87.6a5.2 5.2 0 0 0 5.6 0L104 64v34a8 8 0 0 1-8 8H32a8 8 0 0 1-8-8Z"/></svg>`;
  const t = (key, ...subs) => api.i18n.getMessage(key, subs.map(String)) || key;
  const CLOSE_SVG = '<svg viewBox="0 0 12 12"><path d="m2.5 2.5 7 7m0-7-7 7"/></svg>';
  const CHECK_SVG = '<svg viewBox="0 0 14 14"><path d="m3 7.4 2.6 2.6L11 4.4"/></svg>';

  const codeGroups = (code) => (code.length === 6 ? [3, 3] : code.length === 8 ? [4, 4] : [code.length]);

  let host = null;
  let hideTimer = null;

  function closeCard(animated = true) {
    clearTimeout(hideTimer);
    const h = host;
    host = null;
    if (!h) return;
    const card = h.__card;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!animated || reduce || !card) return h.remove();
    card.classList.add('out');
    setTimeout(() => h.remove(), 160);
  }

  /**
   * kind : 'offer' (bouton Insérer) · 'done' (inséré) · 'manual' (à copier) · 'none' (rien trouvé)
   */
  function showCard({ kind, code = '', from = '', onInsert, autoHide }) {
    closeCard(false);
    host = document.createElement('div');
    host.style.cssText = 'all:initial;position:fixed;left:50%;bottom:20px;translate:-50% 0;z-index:2147483647;';
    const root = host.attachShadow({ mode: 'closed' });
    const stub = {
      offer: `<button class="go" type="button">${t('fill')}</button>`,
      manual: `<button class="go ghost" type="button">${t('copy')}</button>`,
      done: `<span class="done-label">${CHECK_SVG}${t('filled')}</span>`,
    }[kind];
    root.innerHTML = `<style>${CARD_CSS}</style>
      <div class="card${stub ? '' : ' solo'}" role="status" aria-live="polite">
        <div class="main">
          <div class="head">${MARK_SVG}<span class="label"></span></div>
          <div class="code"></div>
          <button class="x" type="button" aria-label="${t('close')}">${CLOSE_SVG}</button>
          ${autoHide ? `<span class="bar" style="animation-duration:${autoHide}ms"></span>` : ''}
        </div>
        ${stub ? `<div class="stub">${stub}</div>` : ''}
      </div>`;
    host.__card = root.querySelector('.card');
    root.querySelector('.label').textContent = kind === 'none' ? t('extName') : from;

    const codeEl = root.querySelector('.code');
    if (kind === 'none') {
      codeEl.classList.add('plain');
      codeEl.textContent = t('cardNone');
    } else {
      let i = 0;
      for (const n of codeGroups(code)) {
        const g = document.createElement('span');
        g.className = 'g';
        g.textContent = code.slice(i, (i += n));
        codeEl.append(g);
      }
      codeEl.setAttribute('aria-label', t('codeLabel', code.split('').join(' ')));
    }

    const go = root.querySelector('.go');
    if (go && kind === 'offer') go.addEventListener('click', onInsert);
    if (go && kind === 'manual') {
      go.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(code);
          go.textContent = t('copied');
        } catch {}
      });
    }
    root.querySelector('.x').addEventListener('click', () => closeCard());
    document.documentElement.appendChild(host);
    if (autoHide) hideTimer = setTimeout(() => closeCard(), autoHide);
  }

  // ---------- Dialogue avec le service worker ----------

  const send = async (msg) => {
    try {
      return await api.runtime.sendMessage(msg);
    } catch {
      return null; // extension rechargée ou service worker indisponible
    }
  };

  function hosts() {
    const list = [location.hostname];
    const anc = location.ancestorOrigins;
    if (anc && anc.length) {
      try { list.push(new URL(anc[anc.length - 1]).hostname); } catch {}
    }
    return list;
  }

  async function insert(t, best) {
    const ok = await fill(t, best.code);
    if (ok) {
      send({ type: 'used', id: best.id });
      showCard({ kind: 'done', code: best.code, from: best.from, autoHide: 5000 });
    } else {
      showCard({ kind: 'manual', code: best.code, from: best.from });
    }
    return ok;
  }

  // ---------- Surveillance ----------

  let target = null;
  let since = 0;
  let timer = null;
  let offeredId = null;
  const filled = new WeakSet();

  function stop() {
    clearTimeout(timer);
    timer = null;
  }

  function schedule() {
    stop();
    timer = setTimeout(tick, document.visibilityState === 'visible' ? POLL_VISIBLE : POLL_HIDDEN);
  }

  async function tick() {
    if (!api.runtime?.id) return; // extension rechargée : on s'arrête
    if (!alive(target) || Date.now() - since > WATCH_FOR) return;
    const res = await send({ type: 'check', hosts: hosts(), since });
    if (!alive(target)) return;
    const best = res?.best;
    if (best && best.id !== offeredId) {
      offeredId = best.id;
      const t = target;
      if (res.autoFill && empty(t)) {
        if (await insert(t, best)) {
          t.els.forEach((el) => filled.add(el));
          return; // fini pour ce champ
        }
      } else {
        showCard({
          kind: 'offer',
          code: best.code,
          from: best.from,
          onInsert: async () => {
            if (await insert(t, best)) t.els.forEach((el) => filled.add(el));
          },
        });
      }
    }
    schedule();
  }

  function check() {
    const t = scan();
    if (!t || same(t, target) || t.els.some((el) => filled.has(el))) return;
    target = t;
    if (!since) since = Date.now();
    else since = Math.max(since, Date.now() - WATCH_FOR / 2);
    stop();
    tick();
  }

  let pending = null;
  const observer = new MutationObserver(() => {
    if (pending) return;
    pending = setTimeout(() => {
      pending = null;
      check();
    }, 500);
  });
  observer.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'class', 'hidden'] });
  check();

  // ---------- Insertion à la demande (popup ou raccourci clavier) ----------

  function focusedTarget() {
    const el = document.activeElement;
    if (el && el.tagName === 'INPUT' && usable(el)) {
      if (el.maxLength === 1) {
        const group = findSplit([...document.querySelectorAll('input')]);
        if (group?.includes(el)) return { els: group };
      }
      return { els: [el] };
    }
    return alive(target) ? target : null;
  }

  api.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg?.type === 'fill') {
      const t = focusedTarget();
      if (!t) return false;
      fill(t, msg.code).then((ok) => {
        if (ok && msg.id) send({ type: 'used', id: msg.id });
        sendResponse({ ok });
      });
      return true;
    }
    if (msg?.type === 'shortcut') {
      if (!document.hasFocus()) return false;
      const t = focusedTarget();
      if (!t) return false;
      send({ type: 'check', hosts: hosts(), manual: true }).then((res) => {
        if (res?.best) insert(t, res.best);
        else showCard({ kind: 'none', autoHide: 3000 });
      });
      return false;
    }
    return false;
  });
})();
