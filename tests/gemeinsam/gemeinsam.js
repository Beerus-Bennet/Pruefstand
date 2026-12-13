/* ============================================================
   Prüfstand – gemeinsame Bausteine für mehrere Tests
   ------------------------------------------------------------
   Wird von Reaktion, Gedächtnis, Hören, Biologie und Allgemeinwissen geladen
   (steht in tests/tests.js jeweils vor der eigenen Datei). Stellt window.PT bereit:
   kleine Helfer und eine Quiz-Maschine für Wissenstests.

   Ergebnisse für den Betreiber (details in ctx.saveResult) haben bei allen
   diesen Tests dieselbe Form, damit die Admin-Ansicht sie einheitlich zeigt:
     dauerSek   benötigte Zeit in Sekunden
     kennwerte  [[Bezeichnung, Wert], …]       – wichtigste Zahlen
     balken     [{ name, wert (0–100), text }]  – Teilbereiche als Balken
     tabelle    { kopf: [...], zeilen: [[...], …] } – jede Aufgabe einzeln
   ============================================================ */
(() => {
if (window.PT) return;

const BACK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 5H9l-6 7 6 7h12a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1z"/><path d="M17 9.5l-5 5M12 9.5l5 5"/></svg>';
const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const median = a => { if (!a.length) return null; const s = a.slice().sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const dur = sec => sec == null ? '–' : sec < 60 ? `${Math.round(sec)} s` : `${Math.floor(sec / 60)}:${String(Math.round(sec % 60)).padStart(2, '0')} min`;
const num = (v, d = 0) => v == null || !isFinite(v) ? '–' : Number(v).toLocaleString('de-DE', { minimumFractionDigits: d, maximumFractionDigits: d });
const wait = ms => new Promise(r => setTimeout(r, ms));

// Einheitlicher Kopf der Startseite eines Tests
function intro(o){
  return `<p class="section-title">${esc(o.titel)}</p>
  <p class="section-sub">${o.sub}</p>
  ${o.vorher || ''}
  <ul class="pt-facts">${o.facts.map(f => `<li><b>${esc(f[0])}</b>${esc(f[1])}</li>`).join('')}</ul>
  ${o.steps ? `<ol class="pt-steps">${o.steps.map((s, i) => `<li><span class="pt-num">${i + 1}</span><span><b>${esc(s[0])}</b>${esc(s[1])}</span></li>`).join('')}</ol>` : ''}
  ${o.prep ? `<div class="card pt-prep"><p class="card-title">Vor dem Start</p><ul class="checklist">${o.prep.map(p => `<li>${esc(p)}</li>`).join('')}</ul></div>` : ''}
  <button type="button" class="btn" data-pt="go">${esc(o.go || 'Test starten')}</button>
  ${o.wie ? `<details class="info"><summary>Wie funktioniert der Test?</summary>${o.wie.map(p => `<p>${esc(p)}</p>`).join('')}</details>` : ''}
  <p class="hint">${esc(o.fuss || 'Selbsttest zur Orientierung und Unterhaltung.')} <button type="button" class="linkbtn" data-info="tests">Hinweise zum Test</button></p>`;
}
const kv = items => `<div class="pt-kv">${items.map(([k, v]) => `<div><b>${esc(v)}</b><span>${esc(k)}</span></div>`).join('')}</div>`;
const bars = items => items.map(b => `<div class="pt-bar"><div class="l"><b>${esc(b.name)}</b><span>${esc(b.text || '')}</span></div><div class="t"><i style="width:${clamp(b.wert, 2, 100).toFixed(0)}%"></i></div></div>`).join('');
const table = (head, rows, cls = []) => `<div class="pt-scroll"><table class="pt-table"><thead><tr>${head.map((h, i) => `<th${cls[i] === 'n' ? ' style="text-align:right"' : ''}>${esc(h)}</th>`).join('')}</tr></thead><tbody>
  ${rows.map(r => `<tr>${r.map((c, i) => `<td class="${cls[i] || ''}">${c && c.html ? c.html : esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const savedText = saved => !saved ? '' : saved.remote ? 'Ergebnis gespeichert und an den Betreiber übermittelt.' : saved.local ? 'Gespeichert in der Übersicht auf diesem Gerät.' : '';
async function copy(ctx, text){
  try { await navigator.clipboard.writeText(text); ctx.toast('Ergebnis kopiert.', { id: 'pt-copy', timeout: 2500 }); }
  catch (e) { ctx.toast('Kopieren ist hier nicht möglich.', { id: 'pt-copy', type: 'error', timeout: 3000 }); }
}
// Ansichten umschalten: { intro, run, result } – Testmodus (Tab-Leiste aus) nur während „run“
function views(panel, ctx, map){
  let cur = null;
  const api = {
    get current(){ return cur; },
    show(v){ cur = v; Object.entries(map).forEach(([k, el]) => { el.hidden = k !== v; }); ctx.running(v === 'run'); window.scrollTo(0, 0); },
    resume(){ ctx.running(cur === 'run'); }
  };
  return api;
}
// Ziffernblock wie beim Farbsehtest
const pad = (id, okLabel = 'Weiter') => `<div class="pt-pad" id="${id}">
  ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button type="button" data-k="${n}">${n}</button>`).join('')}
  <button type="button" data-k="del" aria-label="Löschen">${BACK}</button><button type="button" data-k="0">0</button><button type="button" class="pt-ok" data-k="ok" disabled>${esc(okLabel)}</button></div>`;

/* ---------- Quiz-Maschine für Wissenstests ----------
   cfg = {
     key: 'biologie',                         Kurzname (Speicher, Klassen)
     bereiche: { k: 'Name', … },              Themenbereiche
     fragen: [[bereich, stufe 1–3, 'Frage', 'richtige Antwort', 'falsch', 'falsch', 'falsch'], …],
     proRunde: 20, zeit: 25 (Sekunden je Frage),
     intro: { sub, wie, … }                   Texte für die Startseite
   } */
const STUFE = ['', 'leicht', 'mittel', 'schwer'];
const GEWICHT = [0, 1, 1.5, 2];
function quizBand(p){
  if (p >= 90) return ['Herausragend', 'Du hast fast alles gewusst, auch die schweren Fragen. Das ist ein sehr breites und sicheres Wissen.'];
  if (p >= 75) return ['Sehr gut', 'Du hast den Großteil der Fragen sicher beantwortet, auch viele der schweren.'];
  if (p >= 55) return ['Gut', 'Ein solides Wissen mit einzelnen Lücken. In der Aufschlüsselung siehst du, in welchen Bereichen du punkten konntest.'];
  if (p >= 35) return ['Solide Grundlagen', 'Die Grundlagen sitzen, bei den schwereren Fragen wird es dünner. Mit jedem Durchgang kommen neue Fragen.'];
  return ['Ausbaufähig', 'Diesmal waren viele Fragen ungewohnt. Schau dir unten die richtigen Antworten an und versuche es später noch einmal; jeder Durchgang stellt neue Fragen.'];
}
function pickQuestions(cfg){
  const SEEN = 'pruefstand:' + cfg.key + ':gesehen';
  let seen = [];
  try { seen = JSON.parse(localStorage.getItem(SEEN) || '[]'); } catch (e) {}
  const all = cfg.fragen.map((f, i) => ({ i, b: f[0], s: f[1], q: f[2], ok: f[3], wrong: f.slice(4) }));
  const keys = Object.keys(cfg.bereiche), per = Math.floor(cfg.proRunde / keys.length);
  let extra = cfg.proRunde - per * keys.length;
  const out = [];
  for (const k of shuffle(keys)) {
    const n = per + (extra-- > 0 ? 1 : 0);
    // ungesehene Fragen zuerst, innerhalb davon Stufen gemischt (je Bereich möglichst leicht, mittel und schwer)
    const pool = shuffle(all.filter(f => f.b === k)).sort((a, b) => (seen.includes(a.i) ? 1 : 0) - (seen.includes(b.i) ? 1 : 0));
    const chosen = [];
    for (const s of shuffle([1, 2, 3])) { const f = pool.find(x => x.s === s && !chosen.includes(x)); if (f && chosen.length < n) chosen.push(f); }
    for (const f of pool) if (chosen.length < n && !chosen.includes(f)) chosen.push(f);
    out.push(...chosen);
  }
  let nextSeen = seen.concat(out.map(f => f.i));
  if (all.length - new Set(nextSeen).size < cfg.proRunde) nextSeen = out.map(f => f.i);   // alles gesehen: von vorn
  try { localStorage.setItem(SEEN, JSON.stringify([...new Set(nextSeen)])); } catch (e) {}
  // leichte Fragen eher vorne, aber nicht streng sortiert
  return out.map(f => Object.assign(f, { o: f.s + Math.random() * 1.6, opts: shuffle([f.ok, ...f.wrong]) })).sort((a, b) => a.o - b.o);
}
function quiz(panel, ctx, cfg){
  const K = cfg.key, total = cfg.proRunde, T = cfg.zeit;
  const nB = Object.keys(cfg.bereiche).length;
  panel.innerHTML = `
<div class="pt-intro" id="${K}-intro">${intro(Object.assign({
    titel: ctx.meta.titel || ctx.meta.name,
    facts: [[String(total), 'Fragen'], [`${T} s`, 'je Frage'], [String(nB), 'Themenbereiche']],
    prep: ['Für jede Frage hast du ' + T + ' Sekunden. Läuft die Zeit ab, zählt sie als nicht gewusst.', 'Antippen oder Tasten 1 bis 4 drücken', 'Bitte ohne Suchmaschine – es geht um dein eigenes Wissen'],
    fuss: 'Wissensquiz zur Unterhaltung und Selbsteinschätzung.'
  }, cfg.intro))}</div>
<div id="${K}-run" hidden>
  <div class="pt-top"><span id="${K}-count"></span><button type="button" class="linkbtn" data-pt="cancel">Abbrechen</button></div>
  <div class="pt-progress"><i id="${K}-bar"></i></div>
  <div class="pt-timer" aria-hidden="true"><i id="${K}-timer"></i></div>
  <p class="pt-phase" id="${K}-cat"></p>
  <p class="pt-q" id="${K}-q" aria-live="polite"></p>
  <div class="pt-opts" id="${K}-opts"></div>
  <p class="pt-msg" id="${K}-msg"></p>
</div>
<div class="pt-result" id="${K}-result" hidden>
  <div class="card pt-score">
    <div class="pt-idx"><span id="${K}-ridx">0</span><small>von 100</small></div><p class="pt-idx-l">Dein Wissenswert (schwere Fragen zählen mehr)</p>
    <p class="pt-head" id="${K}-rhead"></p><p class="pt-text" id="${K}-rtext"></p>
  </div>
  <div id="${K}-kv"></div>
  <div class="card"><p class="card-title">Themenbereiche</p><div id="${K}-bars"></div></div>
  <div class="btn-row"><button type="button" class="btn" data-pt="again">Neue Fragen</button><button type="button" class="btn secondary" data-pt="copy">Ergebnis kopieren</button></div>
  <p class="hint" id="${K}-saved"></p>
  <details class="info" style="margin-top:14px"><summary>Alle Fragen mit Lösung</summary><div id="${K}-rows"></div></details>
</div>`;
  const $ = id => panel.querySelector('#' + K + '-' + id);
  const V = views(panel, ctx, { intro: $('intro'), run: $('run'), result: $('result') });
  let Q = [], i = 0, ans = [], t0 = 0, qStart = 0, timer = null, locked = false, R = null, run = 0;

  function start(){
    Q = pickQuestions(cfg); i = 0; ans = []; t0 = Date.now(); run++;
    V.show('run'); render();
  }
  function render(){
    const f = Q[i]; locked = false;
    $('count').textContent = `Frage ${i + 1} von ${Q.length}`;
    $('bar').style.width = (i / Q.length * 100) + '%';
    $('cat').textContent = cfg.bereiche[f.b] + ' · ' + STUFE[f.s];
    $('q').textContent = f.q;
    $('msg').textContent = '';
    $('opts').innerHTML = f.opts.map((o, k) => `<button type="button" class="pt-opt" data-o="${k}"><span class="k">${k + 1}</span><span>${esc(o)}</span></button>`).join('');
    const bar = $('timer'); bar.style.transition = 'none'; bar.style.transform = 'scaleX(1)';
    void bar.offsetWidth; bar.style.transition = `transform ${T}s linear`; bar.style.transform = 'scaleX(0)';
    qStart = performance.now();
    clearTimeout(timer); const my = run;
    timer = setTimeout(() => { if (my === run && V.current === 'run') answer(null); }, T * 1000);
  }
  function answer(k){
    if (locked) return; locked = true; clearTimeout(timer);
    const f = Q[i], sec = Math.min(T, (performance.now() - qStart) / 1000), pick = k == null ? null : f.opts[k], ok = pick === f.ok;
    ans.push({ f, pick, ok, sec });
    const bar = $('timer'); bar.style.transition = 'none'; bar.style.transform = getComputedStyle(bar).transform;
    panel.querySelectorAll('.pt-opt').forEach((b, j) => { b.disabled = true; if (f.opts[j] === f.ok) b.classList.add('right'); else if (j === k) b.classList.add('wrong'); });
    $('msg').textContent = k == null ? 'Zeit abgelaufen.' : ok ? 'Richtig!' : 'Leider falsch.';
    const my = run;
    setTimeout(() => { if (my !== run || V.current !== 'run') return; i++; if (i >= Q.length) finish(); else render(); }, ok ? 650 : 1500);
  }
  function finish(){
    const sec = Math.round((Date.now() - t0) / 1000);
    const w = ans.reduce((s, a) => s + GEWICHT[a.f.s], 0), got = ans.reduce((s, a) => s + (a.ok ? GEWICHT[a.f.s] : 0), 0);
    const idx = Math.round(got / w * 100), right = ans.filter(a => a.ok).length;
    const [head, text] = quizBand(idx);
    const byB = Object.entries(cfg.bereiche).map(([k, name]) => { const l = ans.filter(a => a.f.b === k), ok = l.filter(a => a.ok).length; return { name, ok, n: l.length, wert: l.length ? ok / l.length * 100 : 0, text: `${ok} von ${l.length}` }; }).filter(b => b.n);
    const byS = [1, 2, 3].map(s => { const l = ans.filter(a => a.f.s === s); return [STUFE[s], l.length ? `${l.filter(a => a.ok).length}/${l.length}` : '–']; });
    const avg = mean(ans.map(a => a.sec));
    R = { idx, right, head, sec };
    $('ridx').textContent = idx; $('rhead').textContent = head; $('rtext').textContent = text;
    $('kv').innerHTML = kv([['richtig beantwortet', `${right} von ${ans.length}`], ['benötigte Zeit', dur(sec)], ['Ø Zeit je Frage', num(avg, 1) + ' s'], ['schwere Fragen', byS[2][1]]]);
    $('bars').innerHTML = bars(byB.sort((a, b) => b.wert - a.wert));
    const rows = ans.map((a, k) => [k + 1, { html: `${esc(a.f.q)}<br><small style="color:var(--text-3)">${esc(cfg.bereiche[a.f.b])} · ${STUFE[a.f.s]}</small>` }, a.pick == null ? '–' : a.pick, a.f.ok,
      { html: a.ok ? '<span class="ok">✓</span>' : '<span class="no">✗</span>' }, num(a.sec, 1) + ' s']);
    $('rows').innerHTML = table(['#', 'Frage', 'Deine Antwort', 'Richtig', '', 'Zeit'], rows, ['n', 'w', '', '', '', 'n']);
    const saved = ctx.saveResult({ ansicht: $('result'), score: idx, headline: head, parts: [['Richtig', `${right}/${ans.length}`], ['Zeit', dur(sec)]],
      details: { dauerSek: sec, prozent: idx, richtig: right, fragenAnzahl: ans.length,
        kennwerte: [['Richtig', `${right} / ${ans.length}`], ['Wissenswert', `${idx} / 100`], ['Ø Zeit je Frage', num(avg, 1) + ' s'], ...byS.map(([n, v]) => ['Stufe ' + n, v])],
        balken: byB.map(b => ({ name: b.name, wert: Math.round(b.wert), text: b.text })),
        tabelle: { kopf: ['Bereich', 'Stufe', 'Frage', 'Antwort', 'Richtig', 'Ergebnis', 'Zeit'],
          zeilen: ans.map(a => [cfg.bereiche[a.f.b], STUFE[a.f.s], a.f.q, a.pick == null ? 'Zeit abgelaufen' : a.pick, a.f.ok, a.ok ? '✓' : '✗', num(a.sec, 1) + ' s']) } } });
    $('saved').textContent = savedText(saved); $('saved').hidden = !savedText(saved);
    V.show('result');
  }
  panel.addEventListener('click', e => {
    const o = e.target.closest('[data-o]'); if (o && V.current === 'run') return answer(+o.dataset.o);
    const b = e.target.closest('[data-pt]'); if (!b) return;
    const a = b.dataset.pt;
    if (a === 'go' || a === 'again') start();
    else if (a === 'cancel') { run++; clearTimeout(timer); V.show('intro'); ctx.toast('Test abgebrochen.', { id: K + '-cancel', timeout: 2500 }); }
    else if (a === 'copy' && R) copy(ctx, `${ctx.meta.titel}: ${R.idx}/100 · ${R.right} von ${total} richtig · ${R.head} · ${dur(R.sec)}`);
  });
  document.addEventListener('keydown', e => {
    if (V.current !== 'run' || !ctx.isActive() || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = '1234'.indexOf(e.key); if (k >= 0 && Q[i] && k < Q[i].opts.length) { answer(k); e.preventDefault(); }
  });
  V.show('intro');
  return V;
}

window.PT = { esc, shuffle, median, mean, clamp, dur, num, wait, intro, kv, bars, table, savedText, copy, views, pad, quiz, BACK };
})();
