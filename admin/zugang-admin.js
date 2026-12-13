/* ============================================================
   Admin-Ansicht – Zugang: Creatorcodes, Spieler, Käufe und Limits
   ------------------------------------------------------------
   Ergänzt admin/index.html (nutzt dessen api(), esc(), toast(), render() usw.).
   Braucht supabase/zugang.sql. Ohne diese Tabellen zeigt jede Ansicht einen Hinweis.
   ============================================================ */
(() => {
const TESTS_ = (window.TESTS || []);
const tName = id => id === '*' ? 'Alle übrigen Tests' : ((TESTS_.find(t => t.id === id) || {}).name || (typeof TESTNAME !== 'undefined' && TESTNAME[id]) || id);
const geld = (c, w) => c == null ? '–' : (c / 100).toLocaleString('de-DE', { style: 'currency', currency: (w || 'eur').toUpperCase() });
let zView = null;   // null = Teilnehmerliste (Original), sonst 'creator' | 'spieler' | 'limits'

const nav = () => `<div class="ad-tools zg-adnav" style="margin-bottom:16px"><div class="seg-mini">
  ${[[null, 'Teilnehmer & Ergebnisse'], ['creator', 'Creatorcodes'], ['spieler', 'Spieler & Käufe'], ['limits', 'Limits']].map(([v, l]) =>
    `<button type="button" data-zv="${v || ''}" class="${zView === v ? 'active' : ''}">${l}</button>`).join('')}</div></div>`;
function bindNav(){
  app.querySelectorAll('[data-zv]').forEach(b => b.addEventListener('click', () => { zView = b.dataset.zv || null; view.person = null; render(); window.scrollTo(0, 0); }));
}
const fehlt = e => /42P01|PGRST205|does not exist|Tabelle fehlt|HTTP 404/.test(String(e && e.message))
  ? '<div class="status show error">Die Tabellen für Zugang fehlen noch. Bitte <code>supabase/zugang.sql</code> im SQL Editor ausführen.</div>'
  : `<div class="status show error">Laden fehlgeschlagen: ${esc(e && e.message)}</div>`;

const origList = renderList;
renderList = function(){
  if (zView) return renderZugang();
  origList();
  app.insertAdjacentHTML('afterbegin', nav()); bindNav();
};

async function renderZugang(){
  app.innerHTML = nav() + '<div class="t-loading">Wird geladen …</div>'; bindNav();
  try {
    if (zView === 'creator') await viewCreator();
    else if (zView === 'spieler') await viewSpieler();
    else await viewLimits();
  } catch (e) { app.innerHTML = nav() + fehlt(e); bindNav(); }
}

/* ---------- Creatorcodes ---------- */
async function viewCreator(){
  const [cs, sp] = await Promise.all([api('creators?select=*&order=erstellt.desc'), api('spieler?select=creator_code')]);
  const n = {}; sp.forEach(s => { if (s.creator_code) n[s.creator_code] = (n[s.creator_code] || 0) + 1; });
  app.innerHTML = nav() + `
    <p class="section-title">Creatorcodes</p>
    <p class="section-sub">Spieler geben den Code vor dem ersten Test oder in den Einstellungen ein. Der Creator meldet sich unter <a href="../creator/" target="_blank" rel="noopener">/creator/</a> mit der hier eingetragenen E-Mail an und sieht alle Spieler mit seinem Code. <b>Universalcode</b> = keine Limits und Vollversion gratis.</p>
    <form class="card" id="cf" style="margin-bottom:16px">
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px">
        <label>Code<input class="zg-in" name="code" required maxlength="24" placeholder="z. B. streamer10" autocomplete="off"></label>
        <label>Name des Creators<input class="zg-in" name="name" required maxlength="60" placeholder="z. B. Max Stream"></label>
        <label>E-Mail für das Dashboard<input class="zg-in" name="email" type="email" maxlength="120" placeholder="optional"></label>
      </div>
      <label class="pg-check" style="margin-top:10px"><input type="checkbox" name="unbegrenzt"><span>Universalcode: keine Limits, Vollversion gratis</span></label>
      <div class="ad-tools" style="margin:12px 0 0"><button class="btn" type="submit">Code speichern</button><span class="hint" style="margin:0">Gleicher Code überschreibt den vorhandenen. Codes: 3–24 Zeichen, a–z, 0–9, - und _, Groß/Klein egal.</span></div>
    </form>
    <div class="ad-table-wrap">${cs.length ? `<table class="ad"><thead><tr><th>Code</th><th>Creator</th><th class="hide-s">E-Mail</th><th>Art</th><th class="num">Spieler</th><th></th></tr></thead><tbody>
      ${cs.map(c => `<tr><td><b>${esc(c.code)}</b>${c.aktiv ? '' : '<small>deaktiviert</small>'}</td><td>${esc(c.name)}</td><td class="hide-s">${esc(c.email || '–')}</td>
        <td>${c.unbegrenzt ? '<span class="ad-tag">Universal</span>' : 'Creator'}</td><td class="num">${n[c.code] || 0}</td>
        <td class="num"><a class="linkbtn" href="../creator/" target="_blank" rel="noopener">Dashboard</a> · <button type="button" class="linkbtn" data-edit="${esc(c.code)}">Bearbeiten</button> · <button type="button" class="linkbtn" data-akt="${esc(c.code)}">${c.aktiv ? 'Deaktivieren' : 'Aktivieren'}</button></td></tr>`).join('')}
      </tbody></table>` : '<div class="ad-empty">Noch keine Codes.</div>'}</div>`;
  bindNav();
  const f = document.getElementById('cf');
  f.addEventListener('submit', async e => {
    e.preventDefault();
    const code = f.code.value.trim().toLowerCase();
    if (!/^[a-z0-9_-]{3,24}$/.test(code)) return toast('Der Code muss 3–24 Zeichen lang sein (a–z, 0–9, - und _).', true);
    const row = { code, name: f.name.value.trim(), email: f.email.value.trim().toLowerCase() || null, unbegrenzt: f.unbegrenzt.checked, aktiv: true };
    try { await api('creators?on_conflict=code', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify(row) }); toast('Code gespeichert.'); renderZugang(); }
    catch (err) { toast('Speichern fehlgeschlagen: ' + err.message, true); }
  });
  app.querySelectorAll('[data-edit]').forEach(b => b.addEventListener('click', () => {
    const c = cs.find(x => x.code === b.dataset.edit); if (!c) return;
    f.code.value = c.code; f.name.value = c.name; f.email.value = c.email || ''; f.unbegrenzt.checked = !!c.unbegrenzt; f.scrollIntoView({ behavior: 'smooth' }); f.name.focus();
  }));
  app.querySelectorAll('[data-akt]').forEach(b => b.addEventListener('click', async () => {
    const c = cs.find(x => x.code === b.dataset.akt); if (!c) return;
    try { await api('creators?code=eq.' + encodeURIComponent(c.code), { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ aktiv: !c.aktiv }) }); renderZugang(); }
    catch (err) { toast('Ändern fehlgeschlagen: ' + err.message, true); }
  }));
}

/* ---------- Spieler und Käufe ---------- */
async function viewSpieler(){
  const [sp, dg, kf] = await Promise.all([api('spieler?select=*&order=erstellt.desc&limit=5000'), api('durchgaenge?select=user_id,test&limit=50000'), api('kaeufe?select=*&order=erstellt.desc&limit=1000')]);
  const zaehl = {}; dg.forEach(d => { const z = zaehl[d.user_id] = zaehl[d.user_id] || {}; z[d.test] = (z[d.test] || 0) + 1; });
  const bezahlt = kf.filter(k => k.status === 'bezahlt');
  const summe = bezahlt.reduce((s, k) => s + (k.betrag_cent || 0), 0);
  let q = '';
  const zeichnen = () => {
    const list = sp.filter(s => !q || [s.name, s.email, s.creator_code].some(v => String(v || '').toLowerCase().includes(q)));
    document.getElementById('sp-tab').innerHTML = list.length ? `<table class="ad"><thead><tr><th>Spieler</th><th class="hide-s">Code</th><th>Vollversion</th><th class="hide-s">Durchgänge</th><th class="num">Seit</th><th></th></tr></thead><tbody>
      ${list.map(s => { const z = zaehl[s.user_id] || {}; return `<tr><td><b>${esc(s.name || 'ohne Namen')}</b><small>${esc(s.email || 'ohne E-Mail (Gerät)')}</small></td><td class="hide-s">${esc(s.creator_code || '–')}</td>
        <td>${s.voll ? `<span class="ad-tag fs">ja</span><small>${esc(s.voll_quelle === 'admin' ? 'geschenkt' : s.voll_quelle === 'stripe' ? 'gekauft' : s.voll_quelle || '')}</small>` : 'nein'}</td>
        <td class="hide-s"><div class="ad-weitere">${Object.entries(z).map(([t, n]) => `<span>${esc(tName(t))} <b>${n}</b></span>`).join('') || '–'}</div></td>
        <td class="num">${esc(fmtD(s.erstellt))}</td>
        <td class="num"><button type="button" class="linkbtn" data-voll="${esc(s.user_id)}">${s.voll ? 'Vollversion entziehen' : 'Vollversion schenken'}</button><br><button type="button" class="linkbtn" data-reset="${esc(s.user_id)}">Durchgänge zurücksetzen</button></td></tr>`; }).join('')}
      </tbody></table>` : '<div class="ad-empty">Keine Spieler.</div>';
    document.querySelectorAll('[data-voll]').forEach(b => b.addEventListener('click', async () => {
      const s = sp.find(x => x.user_id === b.dataset.voll); if (!s) return;
      const neu = !s.voll;
      try { await api('spieler?user_id=eq.' + s.user_id, { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ voll: neu, voll_quelle: neu ? 'admin' : s.voll_quelle, voll_seit: neu ? new Date().toISOString() : s.voll_seit }) });
        s.voll = neu; if (neu) s.voll_quelle = 'admin'; toast(neu ? 'Vollversion freigeschaltet.' : 'Vollversion entzogen.'); zeichnen(); }
      catch (err) { toast('Ändern fehlgeschlagen: ' + err.message, true); }
    }));
    document.querySelectorAll('[data-reset]').forEach(b => b.addEventListener('click', async () => {
      if (!b.dataset.armed) { b.dataset.armed = '1'; b.textContent = 'Wirklich? Erneut klicken'; setTimeout(() => { if (b.isConnected) { delete b.dataset.armed; b.textContent = 'Durchgänge zurücksetzen'; } }, 4000); return; }
      try { await api('durchgaenge?user_id=eq.' + b.dataset.reset, { method: 'DELETE', headers: { Prefer: 'return=minimal' } }); delete zaehl[b.dataset.reset]; toast('Durchgänge zurückgesetzt. Die Ergebnisse bleiben erhalten.'); zeichnen(); }
      catch (err) { toast('Zurücksetzen fehlgeschlagen: ' + err.message, true); }
    }));
  };
  app.innerHTML = nav() + `
    <p class="section-title">Spieler &amp; Käufe</p>
    <p class="section-sub">Alle angemeldeten Spieler. Durchgänge zählen beim Start eines Tests. „Zurücksetzen“ erlaubt einem Spieler, alle Tests erneut zu machen.</p>
    <div class="ad-kpis">
      <div class="ad-kpi"><b>${sp.length}</b><span>Spieler</span></div>
      <div class="ad-kpi"><b>${sp.filter(s => s.voll).length}</b><span>mit Vollversion</span></div>
      <div class="ad-kpi"><b>${bezahlt.length}</b><span>Käufe</span></div>
      <div class="ad-kpi"><b>${esc(geld(summe, 'eur'))}</b><span>Umsatz (brutto)</span></div>
    </div>
    <div class="ad-tools"><input type="search" id="sp-q" placeholder="Name, E-Mail oder Code suchen"></div>
    <div class="ad-table-wrap" id="sp-tab"></div>
    <p class="section-title sm" style="margin-top:26px">Käufe</p>
    <div class="ad-table-wrap">${kf.length ? `<table class="ad"><thead><tr><th>Datum</th><th>E-Mail</th><th class="num">Betrag</th><th>Status</th><th class="hide-s">Stripe</th></tr></thead><tbody>
      ${kf.map(k => `<tr><td>${esc(fmtDT(k.erstellt))}</td><td>${esc(k.email || '–')}</td><td class="num">${esc(geld(k.betrag_cent, k.waehrung))}</td><td>${k.status === 'bezahlt' ? '<span class="ad-tag fs">bezahlt</span>' : '<span class="ad-tag reaktion">' + esc(k.status) + '</span>'}${k.daten && k.daten.livemode === false ? '<small>Testmodus</small>' : ''}</td>
        <td class="hide-s"><a href="https://dashboard.stripe.com/${k.daten && k.daten.livemode === false ? 'test/' : ''}checkout/sessions/${esc(k.id)}" target="_blank" rel="noopener">${esc(k.id.slice(0, 18))}…</a></td></tr>`).join('')}
      </tbody></table>` : '<div class="ad-empty">Noch keine Käufe.</div>'}</div>`;
  bindNav();
  document.getElementById('sp-q').addEventListener('input', e => { q = e.target.value.toLowerCase(); zeichnen(); });
  zeichnen();
}

/* ---------- Limits ---------- */
async function viewLimits(){
  const rows = await api('test_limits?select=*&order=test');
  const ids = ['*', ...TESTS_.map(t => t.id)];
  const get = id => rows.find(r => r.test === id);
  const def = get('*') || { gratis: 1, voll: 1 };
  app.innerHTML = nav() + `
    <p class="section-title">Limits je Test</p>
    <p class="section-sub">Wie oft ein Spieler einen Test machen darf: gratis und mit Vollversion. Leere Felder = Wert aus „Alle übrigen Tests“. Universalcodes haben kein Limit.</p>
    <form class="ad-table-wrap" id="lf"><table class="ad"><thead><tr><th>Test</th><th class="num">Gratis</th><th class="num">Mit Vollversion</th></tr></thead><tbody>
      ${ids.map(id => { const r = get(id); return `<tr><td><b>${esc(tName(id))}</b></td>
        <td class="num"><input class="zg-in zg-num" type="number" min="0" max="1000" name="g:${esc(id)}" value="${r ? r.gratis : ''}" placeholder="${id === '*' ? '1' : def.gratis}"></td>
        <td class="num"><input class="zg-in zg-num" type="number" min="0" max="1000" name="v:${esc(id)}" value="${r ? r.voll : ''}" placeholder="${id === '*' ? '1' : def.voll}"></td></tr>`; }).join('')}
    </tbody></table><div style="padding:12px 14px"><button class="btn" type="submit" style="width:auto;margin:0">Limits speichern</button></div></form>`;
  bindNav();
  document.getElementById('lf').addEventListener('submit', async e => {
    e.preventDefault();
    const f = e.target, up = [], del = [];
    for (const id of ids) {
      const g = f['g:' + id].value.trim(), v = f['v:' + id].value.trim();
      if (g === '' && v === '') { if (id !== '*' && get(id)) del.push(id); continue; }
      up.push({ test: id, gratis: g === '' ? def.gratis : Math.max(0, Math.round(+g)), voll: v === '' ? def.voll : Math.max(0, Math.round(+v)) });
    }
    try {
      if (up.length) await api('test_limits?on_conflict=test', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify(up) });
      for (const id of del) await api('test_limits?test=eq.' + encodeURIComponent(id), { method: 'DELETE', headers: { Prefer: 'return=minimal' } });
      toast('Limits gespeichert.'); renderZugang();
    } catch (err) { toast('Speichern fehlgeschlagen: ' + err.message, true); }
  });
}

// Personen-Ansicht und Zurück-Knopf der Originalansicht führen in die Teilnehmerliste
const st = document.createElement('style');
st.textContent = '.zg-in{width:100%;height:42px;padding:0 11px;font-size:15px;color:var(--text);background:var(--surface);border:1px solid var(--border-strong);border-radius:var(--r);outline:none;margin-top:4px}.zg-in:focus{border-color:var(--primary);box-shadow:0 0 0 3px var(--primary-ring)}.zg-num{width:90px;text-align:right}#cf label{font-size:13px;font-weight:600;color:var(--text-2)}.pg-check{display:flex;gap:10px;align-items:flex-start;font-size:14px;color:var(--text-2);cursor:pointer}.pg-check input{width:18px;height:18px;margin:1px 0 0;accent-color:var(--primary)}';
document.head.appendChild(st);
})();
