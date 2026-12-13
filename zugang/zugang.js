/* ============================================================
   Prüfstand – Zugang: Anmeldung, Limits, Vollversion, Creatorcodes
   ------------------------------------------------------------
   Eingeschaltet über config.js → zugang.aktiv. Die Regeln selbst stehen in der Datenbank
   (supabase/zugang.sql): Die Website fragt vor jedem Test, ob er gestartet werden darf, und
   bekommt dafür eine Durchgangsnummer. Nur mit ihr nimmt die Datenbank ein Ergebnis an.

   Für Tests (über ctx.zugang):
     await ctx.zugang.starten()   vor jedem Durchgang; false = nicht erlaubt (Hinweis wurde schon gezeigt)
     ctx.zugang.voll()            true = ausführliche Auswertung zeigen
     ctx.zugang.hinweisHTML(text) Kaufhinweis für Gratis-Spieler (nur sichtbar ohne Vollversion)
     ctx.zugang.on(fn)            fn() bei jeder Änderung (Kauf, Code, Anmeldung)
   In Ergebnis-Ansichten: Elemente mit data-voll sieht nur, wer die Vollversion hat;
   Elemente mit data-voll-hinweis nur, wer sie nicht hat.
   ============================================================ */
(() => {
'use strict';
const STORE_KONTO = 'pruefstand:konto', STORE_STATUS = 'pruefstand:zugang-status';
const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const lsSet = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* privater Modus */ } };
const jget = k => { try { return JSON.parse(lsGet(k) || 'null'); } catch (e) { return null; } };

function init(h){
  const CONFIG = h.CONFIG || {}, esc = h.escHtml, toast = h.toast;
  const cfg = Object.assign({ aktiv: false, anmeldung: 'email', preis: '4,99 €', bezahlung: false, preisHinweis: 'Einmalzahlung inkl. MwSt., kein Abo' }, CONFIG.zugang || {});
  const sp = CONFIG.speicher || {};
  const URL_ = String(sp.supabaseUrl || '').replace(/\/+$/, ''), KEY = String(sp.supabaseKey || '');
  const aktiv = !!cfg.aktiv && /^https:\/\//.test(URL_) && KEY.length > 20;
  const modus = cfg.anmeldung === 'geraet' ? 'geraet' : 'email';
  const testName = id => { const t = (window.TESTS || []).find(x => x.id === id); return t ? (t.titel || t.name) : id; };
  const subs = [];

  /* ---------- Konto (Supabase Auth per REST) ---------- */
  let konto = aktiv ? jget(STORE_KONTO) : null;
  const saveKonto = k => { konto = k; lsSet(STORE_KONTO, k ? JSON.stringify(k) : null); };
  const baseHeaders = () => Object.assign({ apikey: KEY, 'Content-Type': 'application/json' }, /^eyJ/.test(KEY) ? { Authorization: 'Bearer ' + KEY } : {});
  async function authCall(path, body){
    const res = await fetch(URL_ + '/auth/v1/' + path, { method: 'POST', headers: baseHeaders(), body: JSON.stringify(body || {}) });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) { const e = new Error(d.msg || d.error_description || d.message || d.error || ('HTTP ' + res.status)); e.status = res.status; e.code = d.error_code || d.code; throw e; }
    return d;
  }
  const ausSitzung = d => ({ access: d.access_token, refresh: d.refresh_token, exp: Date.now() + (d.expires_in || 3600) * 1000,
    email: d.user && d.user.email || '', anonym: !!(d.user && d.user.is_anonymous), uid: d.user && d.user.id });
  let refreshing = null;
  async function token(){
    if (!konto) throw new Error('nicht angemeldet');
    if (Date.now() < konto.exp - 60000) return konto.access;
    if (!refreshing) refreshing = authCall('token?grant_type=refresh_token', { refresh_token: konto.refresh })
      .then(d => { saveKonto(ausSitzung(d)); })
      .catch(e => { if (e.status >= 400 && e.status < 500) { saveKonto(null); status = null; lsSet(STORE_STATUS, null); emit(); } throw e; })
      .finally(() => { refreshing = null; });
    await refreshing;
    return konto.access;
  }
  async function headers(){ return Object.assign(baseHeaders(), { Authorization: 'Bearer ' + await token() }); }
  async function rpc(name, args){
    const res = await fetch(URL_ + '/rest/v1/rpc/' + name, { method: 'POST', headers: await headers(), body: JSON.stringify(args || {}) });
    if (res.status === 401) { saveKonto(null); emit(); throw new Error('Sitzung abgelaufen'); }
    if (!res.ok) throw new Error('HTTP ' + res.status + ' ' + (await res.text().catch(() => '')));
    const t = await res.text(); return t ? JSON.parse(t) : null;
  }

  /* ---------- Status vom Server ---------- */
  let status = aktiv && konto ? jget(STORE_STATUS) : null;
  const durchgaenge = {};
  function emit(){
    document.documentElement.classList.toggle('zg-kurz', aktiv && !api.voll());
    subs.forEach(f => { try { f(); } catch (e) { console.error(e); } });
    renderKonto();
  }
  async function laden(){
    if (!aktiv || !konto) return status;
    try { status = await rpc('mein_status'); lsSet(STORE_STATUS, JSON.stringify(status)); }
    catch (e) { console.warn('Status nicht geladen', e); }
    emit();
    return status;
  }
  const lim = test => { const l = (status && status.limits) || {}; return l[test] != null ? l[test] : l['*'] != null ? l['*'] : 1; };

  /* ---------- Dialoge ---------- */
  function dialog(html, opts = {}){
    const m = document.createElement('div');
    m.className = 'zg-modal'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
    m.innerHTML = `<div class="zg-box">${opts.zu === false ? '' : '<button type="button" class="zg-x" aria-label="Schließen" data-zg-zu>×</button>'}${html}</div>`;
    document.body.appendChild(m); document.documentElement.classList.add('zg-offen');
    let done = false;
    const close = v => { if (done) return; done = true; m.remove(); document.removeEventListener('keydown', key);
      if (!document.querySelector('.zg-modal')) document.documentElement.classList.remove('zg-offen'); if (opts.onClose) opts.onClose(v); };
    const key = e => { if (e.key === 'Escape' && opts.zu !== false) close(null); };
    document.addEventListener('keydown', key);
    m.addEventListener('click', e => { if ((e.target === m && opts.zu !== false) || e.target.closest('[data-zg-zu]')) close(null); });
    const f = m.querySelector('input, button:not(.zg-x)'); if (f) setTimeout(() => f.focus(), 30);
    return { el: m, close };
  }
  const say = (el, t, ok) => { if (!el) return; el.textContent = t || ''; el.className = 'zg-msg' + (t ? (ok ? ' ok' : ' err') : ''); };

  /* Anmeldeformular: Name, (E-Mail), Creatorcode, Bestätigungen. Wird vor dem ersten Test im Testbereich
     und bei Bedarf (Kauf, Code) als Dialog gezeigt. Löst auf, wenn eine Sitzung besteht. */
  function anmeldeFormular(box, o = {}){
    const name = h.participant ? h.participant.name : '';
    const brauchtBestaetigung = !(h.participant && h.participant.ok());
    box.innerHTML = `
      ${o.titel ? `<p class="section-title">${esc(o.titel)}</p>` : ''}
      <p class="section-sub">${o.sub || (modus === 'email'
        ? 'Bevor es losgeht: Wie heißt du, und unter welcher E-Mail-Adresse erreichen wir dich? Du bekommst einen Code zum Anmelden. So gelten deine Tests und eine gekaufte Vollversion auf all deinen Geräten.'
        : 'Bevor es losgeht: Wie heißt du? Dein Name erscheint zusammen mit deinen Ergebnissen beim Betreiber dieser Website.')}</p>
      <form class="card zg-form" novalidate>
        <div class="zg-schritt1">
          <label class="field-label" for="zg-name" style="margin-top:0">Name oder Spitzname</label>
          <input type="text" id="zg-name" maxlength="40" autocomplete="name" placeholder="z. B. Alex M." value="${esc(name)}">
          ${modus === 'email' ? `<label class="field-label" for="zg-email">E-Mail-Adresse</label>
          <input type="email" id="zg-email" class="zg-input" maxlength="120" autocomplete="email" inputmode="email" placeholder="name@beispiel.de" value="${esc((konto && konto.email) || '')}">` : ''}
          <details class="zg-codebox"${o.codeOffen ? ' open' : ''}><summary>Ich habe einen Creatorcode</summary>
            <input type="text" id="zg-code" maxlength="24" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Creatorcode (optional)">
            <p class="hint" style="margin:6px 0 0">Mit einem Creatorcode erscheinen dein Name und deine Ergebnisse auch im Dashboard dieses Creators.</p></details>
          ${brauchtBestaetigung ? `<label class="pg-check"><input type="checkbox" id="zg-privacy"><span>Ich habe die <button type="button" class="linkbtn" data-info="privacy">Datenschutzerklärung</button> zur Kenntnis genommen. Mein Name, ${modus === 'email' ? 'meine E-Mail-Adresse, ' : ''}meine Ergebnisse und Antworten sowie meine IP-Adresse (daraus der ungefähre Ort) werden an den Betreiber übermittelt und dort gespeichert.</span></label>
          <label class="pg-check"><input type="checkbox" id="zg-age"><span>Ich bin mindestens 16 Jahre alt oder habe die Zustimmung meiner Eltern.</span></label>` : ''}
          <button type="submit" class="btn zg-go">${modus === 'email' ? 'Code per E-Mail senden' : (o.knopf || 'Weiter zum Test')}</button>
        </div>
        <div class="zg-schritt2" hidden>
          <p class="zg-gesendet"></p>
          <label class="field-label" for="zg-otp" style="margin-top:6px">Code aus der E-Mail</label>
          <input type="text" id="zg-otp" class="zg-otp" maxlength="10" inputmode="numeric" autocomplete="one-time-code" placeholder="123456">
          <button type="button" class="btn zg-check">${esc(o.knopf || 'Bestätigen und weiter')}</button>
          <p class="hint" style="margin-top:10px">Keine E-Mail bekommen? Schau im Spam-Ordner nach oder <button type="button" class="linkbtn zg-zurueck">ändere die Adresse</button>.</p>
        </div>
        <p class="zg-msg" aria-live="polite"></p>
      </form>`;
    const $ = s => box.querySelector(s), msg = $('.zg-msg');
    return new Promise(resolve => {
      let email = '';
      async function fertig(n, code){
        if (h.onAnmeldung) h.onAnmeldung(n);
        try { await rpc('name_setzen', { p_name: n }); } catch (e) { /* später erneut */ }
        if (code) {
          const r = await rpc('code_einloesen', { p_code: code }).catch(() => null);
          if (r && r.ok) toast(r.unbegrenzt ? `Code ${r.name} eingelöst: alle Tests ohne Limit und mit Vollversion.` : `Creatorcode von ${r.name} eingelöst.`, { id: 'zg-code' });
          else toast('Der Creatorcode war leider nicht gültig. Du kannst ihn in den Einstellungen noch einmal eingeben.', { id: 'zg-code', type: 'error', timeout: 6000 });
        }
        await laden();
        resolve(true);
      }
      $('form').addEventListener('submit', async e => {
        e.preventDefault();
        const n = $('#zg-name').value.replace(/\s+/g, ' ').trim(), code = ($('#zg-code').value || '').trim();
        if (n.length < 2) return say(msg, 'Bitte gib einen Namen mit mindestens 2 Zeichen ein.');
        if (modus === 'email') { email = ($('#zg-email').value || '').trim().toLowerCase(); if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(email)) return say(msg, 'Bitte gib eine gültige E-Mail-Adresse ein.'); }
        if (brauchtBestaetigung && !$('#zg-privacy').checked) return say(msg, 'Bitte bestätige, dass du die Datenschutzerklärung zur Kenntnis genommen hast.');
        if (brauchtBestaetigung && !$('#zg-age').checked) return say(msg, 'Bitte bestätige dein Alter.');
        if (code && !/^[a-z0-9_-]{3,24}$/i.test(code)) return say(msg, 'Dieser Creatorcode ist nicht gültig.');
        const go = $('.zg-go'); go.disabled = true; say(msg, '');
        try {
          if (modus === 'geraet') {
            if (!konto) saveKonto(ausSitzung(await authCall('signup', { data: {} })));
            return fertig(n, code);
          }
          if (konto && !konto.anonym && konto.email === email) return fertig(n, code);
          go.textContent = 'Code wird gesendet …';
          await authCall('otp', { email, create_user: true });
          $('.zg-schritt1').hidden = true; $('.zg-schritt2').hidden = false;
          $('.zg-gesendet').innerHTML = `Wir haben einen Code an <b>${esc(email)}</b> geschickt. Er ist eine Stunde gültig.`;
          $('#zg-otp').focus();
          const pruefen = async () => {
            const t = $('#zg-otp').value.replace(/\D/g, '');
            if (t.length < 6) return say(msg, 'Bitte gib den Code aus der E-Mail ein.');
            const b = $('.zg-check'); b.disabled = true; say(msg, '');
            try { saveKonto(ausSitzung(await authCall('verify', { type: 'email', email, token: t }))); await fertig(n, code); }
            catch (err) { b.disabled = false; say(msg, err.status === 429 ? 'Zu viele Versuche. Bitte warte kurz.' : 'Der Code stimmt nicht oder ist abgelaufen.'); }
          };
          $('.zg-check').onclick = pruefen;
          $('#zg-otp').onkeydown = ev => { if (ev.key === 'Enter') { ev.preventDefault(); pruefen(); } };
          $('.zg-zurueck').onclick = () => { $('.zg-schritt1').hidden = false; $('.zg-schritt2').hidden = true; go.disabled = false; go.textContent = 'Code per E-Mail senden'; say(msg, ''); };
        } catch (err) {
          go.disabled = false; go.textContent = modus === 'email' ? 'Code per E-Mail senden' : (o.knopf || 'Weiter zum Test');
          console.error(err);
          say(msg, navigator.onLine === false ? 'Du bist offline. Für die Anmeldung brauchst du eine Internetverbindung.'
            : err.status === 429 ? 'Es wurden gerade zu viele Codes angefordert. Bitte versuche es in ein paar Minuten noch einmal.'
            : 'Das hat nicht geklappt. Bitte versuche es gleich noch einmal.');
        }
      });
    });
  }
  async function anmelden(o = {}){
    if (!aktiv || konto) return true;
    let d;
    const p = new Promise(res => { d = dialog('<div class="zg-anm"></div>', { onClose: () => res(!!konto) }); });
    anmeldeFormular(d.el.querySelector('.zg-anm'), Object.assign({ titel: 'Anmelden', knopf: 'Bestätigen' }, o)).then(() => d.close(true));
    return p;
  }

  function kaufen(){
    if (!aktiv) return;
    if (api.voll()) { toast('Die Vollversion ist bei dir schon freigeschaltet.', { id: 'zg-kauf' }); return; }
    const d = dialog(`<div class="eyebrow zg-eyebrow">Vollversion</div><h2 class="zg-h">Alle Auswertungen freischalten</h2>
      <ul class="zg-incl"><li>Ausführliche Auswertung in allen Tests, auch für Tests, die du schon gemacht hast</li>
        <li>IQ-Test: Denktyp, Stärkenprofil, Kennwerte und Empfehlungen</li><li>IQ-Test: Vergleich mit der Weltbevölkerung und anderen Spielern</li>
        <li>IQ-Test: zweiter Durchgang mit neuen Aufgaben</li></ul>
      <div class="zg-preis">${esc(cfg.preis)}<small>${esc(cfg.preisHinweis)}</small></div>
      ${cfg.bezahlung ? '' : '<p class="warnbox" style="margin-top:12px">Der Kauf ist in Kürze möglich. Die Bezahlung wird gerade eingerichtet.</p>'}
      <label class="pg-check"><input type="checkbox" class="zg-verzicht"><span>Ich verlange ausdrücklich, dass die Vollversion sofort freigeschaltet wird. Mir ist bekannt, dass ich dadurch mein Widerrufsrecht verliere.</span></label>
      <button type="button" class="btn zg-pay" disabled>Zahlungspflichtig bestellen · ${esc(cfg.preis)}</button>
      <p class="zg-msg" aria-live="polite"></p>
      <p class="hint zg-legal">Bezahlt wird sicher über Stripe (Karte, Apple Pay, Google Pay u. a.). Es gelten unsere <button type="button" class="linkbtn" data-info="terms">AGB</button>. Hinweise zum Widerruf in der <button type="button" class="linkbtn" data-info="withdrawal">Widerrufsbelehrung</button>, zum Datenschutz in der <button type="button" class="linkbtn" data-info="privacy">Datenschutzerklärung</button>.</p>`);
    const el = d.el, pay = el.querySelector('.zg-pay'), w = el.querySelector('.zg-verzicht'), msg = el.querySelector('.zg-msg');
    el.querySelectorAll('[data-info]').forEach(b => b.addEventListener('click', () => d.close(null)));
    w.onchange = () => { pay.disabled = !w.checked || !cfg.bezahlung; };
    pay.onclick = async () => {
      pay.disabled = true; pay.textContent = 'Bezahlseite wird geöffnet …'; say(msg, '');
      try {
        if (!konto && !(await anmelden({ sub: 'Damit wir deinen Kauf dir zuordnen können, melde dich bitte zuerst an.' }))) throw Object.assign(new Error('abbruch'), { still: true });
        const res = await fetch(URL_ + '/functions/v1/checkout', { method: 'POST', headers: await headers(), body: JSON.stringify({ verzicht: true }) });
        const r = await res.json().catch(() => ({}));
        if (r.schonVoll) { d.close(); await laden(); toast('Die Vollversion ist bei dir schon freigeschaltet.', { id: 'zg-kauf' }); return; }
        if (!res.ok || !r.url) throw new Error(r.fehler || 'HTTP ' + res.status);
        lsSet('pruefstand:kauf-offen', String(Date.now()));
        location.href = r.url;
      } catch (e) {
        pay.disabled = !w.checked; pay.textContent = `Zahlungspflichtig bestellen · ${cfg.preis}`;
        if (!e.still) say(msg, navigator.onLine === false ? 'Du bist offline.' : (e.message && !/^HTTP/.test(e.message) ? e.message : 'Die Bezahlseite konnte nicht geöffnet werden. Bitte versuche es später noch einmal.'));
      }
    };
  }

  function codeDialog(){
    if (!aktiv) return;
    const d = dialog(`<h2 class="zg-h">Creatorcode einlösen</h2><p class="hint">Mit dem Code eines Creators erscheinen dein Name und deine Ergebnisse in dessen Dashboard.</p>
      <form class="zg-row"><input type="text" class="zg-input" maxlength="24" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Code eingeben"><button type="submit" class="btn">Einlösen</button></form><p class="zg-msg" aria-live="polite"></p>`);
    const f = d.el.querySelector('form'), msg = d.el.querySelector('.zg-msg');
    f.onsubmit = async e => {
      e.preventDefault();
      const v = f.querySelector('input').value.trim();
      if (!/^[a-z0-9_-]{3,24}$/i.test(v)) return say(msg, 'Dieser Code ist leider nicht gültig.');
      if (!konto && !(await anmelden())) return;
      const b = f.querySelector('button'); b.disabled = true; say(msg, '');
      try {
        const r = await rpc('code_einloesen', { p_code: v });
        if (!r || !r.ok) { b.disabled = false; return say(msg, r && r.grund === 'gesperrt' ? 'Zu viele falsche Versuche. Bitte versuche es in einer Stunde noch einmal.' : 'Dieser Code ist leider nicht gültig.'); }
        await laden(); d.close(true);
        toast(r.unbegrenzt ? `Code ${r.name} eingelöst: alle Tests ohne Limit und mit Vollversion.` : `Creatorcode von ${r.name} eingelöst.`, { id: 'zg-code', timeout: 5000 });
      } catch (err) { b.disabled = false; say(msg, 'Codes lassen sich gerade nicht prüfen. Bitte versuche es gleich noch einmal.'); }
    };
  }

  function limitDialog(test, r){
    const name = testName(test);
    const mehrMitVoll = !r.voll && r.mitVoll > r.erlaubt ? r.mitVoll - r.erlaubt : 0;
    const d = dialog(`<h2 class="zg-h">${r.erlaubt === 1 ? `Du hast „${esc(name)}“ schon gemacht` : `Alle Durchgänge für „${esc(name)}“ genutzt`}</h2>
      <p>${r.erlaubt === 1 ? 'Jeder Test kann einmal gemacht werden, damit die Ergebnisse vergleichbar bleiben.' : `Du hast ${r.gemacht} von ${r.erlaubt} Durchgängen genutzt.`}
      ${r.voll ? '' : mehrMitVoll ? ` Mit der Vollversion bekommst du ${mehrMitVoll === 1 ? 'einen weiteren Durchgang' : mehrMitVoll + ' weitere Durchgänge'} und die ausführliche Auswertung.` : ' Mit der Vollversion siehst du die ausführliche Auswertung aller Tests, die du gemacht hast.'}</p>
      ${r.voll ? '' : `<button type="button" class="btn" data-zg-kaufen>Vollversion freischalten · ${esc(cfg.preis)}</button>`}
      <button type="button" class="btn secondary" data-zg-zu>Schließen</button>
      ${status && status.creator ? '' : '<p class="hint" style="margin-top:12px">Du hast einen Creatorcode? <button type="button" class="linkbtn" data-zg-code>Code einlösen</button></p>'}`);
    d.el.addEventListener('click', e => { if (e.target.closest('[data-zg-kaufen],[data-zg-code]')) d.close(); });
  }

  /* ---------- Starten eines Tests ---------- */
  async function starten(test){
    if (!aktiv) return true;
    if (!konto && !(await anmelden())) return false;
    if (navigator.onLine === false) { toast('Für den Start eines Tests brauchst du eine Internetverbindung.', { id: 'zg-off', type: 'error', timeout: 5000 }); return false; }
    try {
      const r = await rpc('durchgang_starten', { p_test: test });
      if (!r || !r.ok) { if (r && r.grund === 'limit') limitDialog(test, r); await laden(); return false; }
      durchgaenge[test] = r.id;
      if (status) { status.gemacht = Object.assign({}, status.gemacht, { [test]: r.nummer }); lsSet(STORE_STATUS, JSON.stringify(status)); emit(); }
      return true;
    } catch (e) {
      console.error(e);
      toast(konto ? 'Der Test konnte nicht gestartet werden. Bitte versuche es gleich noch einmal.' : 'Bitte melde dich erneut an.', { id: 'zg-start', type: 'error', timeout: 5000 });
      return false;
    }
  }

  /* ---------- In einen Test einbinden (ohne dass der Test etwas davon wissen muss) ----------
     • Start-Knöpfe: erst die Datenbank fragen, dann den Klick an den Test weitergeben.
     • Ergebnis: Kaufhinweis unter die Kurzauswertung setzen; den Rest blendet zugang.css für Gratis-Spieler aus. */
  const START_SEL = '[data-pt="go"],[data-pt="again"],#fs-go,#fs-again,#startBtn,#againBtn,[data-zg-start]';
  function einbinden(panel, test){
    if (!aktiv || !panel || panel.__zg) return;
    panel.__zg = true;
    panel.addEventListener('click', async e => {
      const b = e.target.closest(START_SEL);
      if (!b || !panel.contains(b) || b.closest('.zg-modal')) return;
      if (b.__zgFrei) { b.__zgFrei = false; return; }
      e.preventDefault(); e.stopImmediatePropagation();
      if (b.__zgLaeuft) return;
      b.__zgLaeuft = true;
      try { if (await starten(test)) { b.__zgFrei = true; b.click(); } } finally { b.__zgLaeuft = false; b.__zgFrei = false; }
    }, true);
    // „Nochmal testen“ ausblenden, wenn keine Durchgänge mehr übrig sind
    const fertig = () => panel.classList.toggle('zg-fertig', !!konto && api.gemacht(test) >= api.erlaubt(test));
    subs.push(fertig); fertig();
    panel.querySelectorAll('.pt-result > .pt-score, .fs-result > .fs-score').forEach(el => {
      const n = el.nextElementSibling;
      if (!(n && n.matches('[data-voll-hinweis]'))) el.insertAdjacentHTML('afterend', api.hinweisHTML());
    });
  }

  /* ---------- Einstellungen: Konto & Vollversion ---------- */
  function renderKonto(){
    const box = document.getElementById('zg-konto'), grp = document.getElementById('zg-konto-gruppe');
    if (!box) return;
    box.hidden = !aktiv; if (grp) grp.hidden = !aktiv;
    if (!aktiv) return;
    if (!konto) { box.innerHTML = `<p class="hint" style="margin-top:0">Du bist noch nicht angemeldet. Das passiert beim ersten Test.</p><button type="button" class="btn secondary" data-zg-anmelden>Jetzt anmelden</button>`; return; }
    const s = status || {};
    const tests = (window.TESTS || []).map(t => { const g = (s.gemacht || {})[t.id] || 0; return `<li><span>${esc(t.name)}</span><b>${s.unbegrenzt ? `${g} · ohne Limit` : `${g} von ${lim(t.id)}`}</b></li>`; }).join('');
    box.innerHTML = `
      <div class="zg-zeile"><span>${konto.anonym ? 'Ohne Anmeldung auf diesem Gerät' : 'Angemeldet als'}<small>${esc(konto.email || '')}</small></span><button type="button" class="linkbtn" data-zg-abmelden>Abmelden</button></div>
      <div class="zg-zeile"><span>Vollversion<small>${s.unbegrenzt ? 'über deinen Universalcode' : s.voll ? 'freigeschaltet – danke!' : 'ausführliche Auswertung aller Tests'}</small></span>${s.voll ? '<b class="zg-ok">aktiv</b>' : `<button type="button" class="btn zg-mini" data-zg-kaufen>${esc(cfg.preis)}</button>`}</div>
      <div class="zg-zeile"><span>Creatorcode<small>${s.creator ? esc(s.creator.name) + ' (' + esc(s.creator.code) + ')' : 'keiner'}</small></span><button type="button" class="linkbtn" data-zg-code>${s.creator ? 'Ändern' : 'Einlösen'}</button></div>
      <p class="card-title" style="margin:14px 0 6px">Deine Durchgänge</p><ul class="zg-tests">${tests}</ul>
      ${s.istCreator || s.istAdmin ? `<a class="btn secondary" href="./creator/" style="margin-top:12px">Creator-Dashboard öffnen</a>` : ''}`;
  }
  document.addEventListener('click', e => {
    if (!aktiv) return;
    if (e.target.closest('[data-zg-kaufen]')) { e.preventDefault(); kaufen(); }
    else if (e.target.closest('[data-zg-code]')) { e.preventDefault(); codeDialog(); }
    else if (e.target.closest('[data-zg-anmelden]')) { e.preventDefault(); anmelden(); }
    else if (e.target.closest('[data-zg-abmelden]')) {
      e.preventDefault();
      const t = konto && konto.access;
      if (t) fetch(URL_ + '/auth/v1/logout', { method: 'POST', headers: Object.assign(baseHeaders(), { Authorization: 'Bearer ' + t }) }).catch(() => {});
      saveKonto(null); status = null; lsSet(STORE_STATUS, null); emit();
      toast(konto && konto.anonym ? 'Abgemeldet.' : 'Abgemeldet. Mit deiner E-Mail kannst du dich jederzeit wieder anmelden.', { id: 'zg-ab' });
    }
  });

  /* ---------- Rückkehr von der Bezahlseite ---------- */
  (function rueckkehr(){
    const q = new URLSearchParams(location.search), k = q.get('kauf');
    if (!k) return;
    q.delete('kauf');
    try { history.replaceState(history.state, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash); } catch (e) { /* egal */ }
    if (!aktiv) return;
    if (k === 'abbruch') { toast('Kauf abgebrochen. Es wurde nichts abgebucht.', { id: 'zg-kauf', timeout: 5000 }); return; }
    toast('Danke! Deine Zahlung wird bestätigt …', { id: 'zg-kauf', timeout: 20000 });
    let n = 0;
    (async function warte(){
      await laden();
      if (status && status.voll) { lsSet('pruefstand:kauf-offen', null); toast('Vollversion freigeschaltet. Viel Spaß mit deinen Auswertungen!', { id: 'zg-kauf', timeout: 6000 }); return; }
      if (++n < 15) setTimeout(warte, 2000);
      else toast('Die Zahlung ist noch nicht bestätigt. Das kann ein paar Minuten dauern; lade die Seite später neu.', { id: 'zg-kauf', type: 'error', timeout: 10000 });
    })();
  })();

  const api = {
    aktiv, modus, preis: cfg.preis,
    get angemeldet(){ return !!konto; },
    get status(){ return status; },
    voll: () => !aktiv || !!(status && status.voll),
    unbegrenzt: () => !!(status && status.unbegrenzt),
    gemacht: test => ((status && status.gemacht) || {})[test] || 0,
    erlaubt: test => !aktiv || (status && status.unbegrenzt) ? Infinity : lim(test),
    durchgang: test => durchgaenge[test] || null,
    fertig: test => { delete durchgaenge[test]; },
    starten, einbinden, laden, anmelden, anmeldeFormular, kaufen, codeDialog, headers, rpc,
    on(f){ subs.push(f); },
    hinweisHTML(text){
      if (!aktiv) return '';
      return `<div class="zg-hinweis" data-voll-hinweis><div><b>Ausführliche Auswertung</b><p>${esc(text || 'Mit der Vollversion siehst du hier alle Einzelheiten, Teilbereiche und jede Aufgabe mit Lösung, in allen Tests.')}</p></div>
        <button type="button" class="btn" data-zg-kaufen>Vollversion · ${esc(cfg.preis)}</button></div>`;
    }
  };
  if (aktiv) {
    document.documentElement.classList.toggle('zg-kurz', !api.voll());
    if (konto) setTimeout(laden, 300);
    window.addEventListener('online', () => { if (konto) laden(); });
  }
  setTimeout(renderKonto, 0);
  return api;
}
window.PruefstandZugang = { init };
})();
