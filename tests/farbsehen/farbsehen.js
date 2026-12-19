/* ============================================================
   Prüfstand – Farbsehtest
   ------------------------------------------------------------
   Pseudoisochromatische Punkttafeln, bei jedem Durchlauf neu berechnet.
   Jede Achsentafel verändert die Zahl gegenüber dem Hintergrund nur in der
   Erregung EINES Zapfentyps (L = Protan/Rot, M = Deutan/Grün, S = Tritan/Blau-Gelb).
   Fehlt dieser Zapfentyp, ist die Zahl exakt unsichtbar. Die Stufen sind als
   Farbabstand im CIE-u′v′-Raum festgelegt; zufälliges Helligkeitsrauschen
   verhindert, dass die Zahl über hell/dunkel erkannt wird.
   Ablauf: 2 Einstiegstafeln, 5 Rot-, 5 Grün-, 4 Blau-Gelb-Stufen, 1 Leertafel.
   Danach Teil 2 „Farbabstufungen“: 10 Raster aus 16 Feldern, eines weicht im Farbton ab (immer feiner).
   Teil 2 fließt nicht in den Farbsehen-Index ein, sondern wird getrennt ausgewiesen.
   ============================================================ */
(() => {
// lineares sRGB -> LMS (Smith-Pokorny-Grundlagen, Matrix nach Viénot, Brettel und Mollon 1999)
const M = [[17.8824, 43.5161, 4.11935], [3.45565, 27.1554, 3.86714], [0.0299566, 0.184309, 1.46709]];
const inv3 = m => { const [a, b, c] = m[0], [d, e, f] = m[1], [g, h, i] = m[2], A = e * i - f * h, B = f * g - d * i, C = d * h - e * g, D = a * A + b * B + c * C;
  return [[A / D, (c * h - b * i) / D, (b * f - c * e) / D], [B / D, (a * i - c * g) / D, (c * d - a * f) / D], [C / D, (b * g - a * h) / D, (a * e - b * d) / D]]; };
const Mi = inv3(M);
const mul = (m, v) => m.map(r => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);
const toLin = c => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
const toS = c => c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
const hex2lin = h => [1, 3, 5].map(i => toLin(parseInt(h.slice(i, i + 2), 16) / 255));
const XYZ = [[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]];
const uv = lin => { const [X, Y, Z] = mul(XYZ, lin), d = X + 15 * Y + 3 * Z; return [4 * X / d, 9 * Y / d]; };
const shift = (lms, ax, d) => { const o = lms.slice(); o[ax] *= 1 + d; return o; };
const uvDist = (lin, ax, d) => { const a = uv(lin), b = uv(mul(Mi, shift(mul(M, lin), ax, d))); return Math.hypot(a[0] - b[0], a[1] - b[1]); };
const deltaFor = (lin, ax, t, sg) => { let lo = 0, hi = sg * 1.5; for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (uvDist(lin, ax, m) < t) lo = m; else hi = m; } return (lo + hi) / 2; };
const rng = seed => { let s = seed % 2147483647; if (s <= 0) s += 2147483646; return () => (s = s * 16807 % 2147483647) / 2147483647; };

// Grundfarben mit geprüfter Reserve im sRGB-Farbraum: [Farbe, Richtung]; Achse 0 = L, 1 = M, 2 = S
const POOL = [
  [['#8fa27a', 1], ['#c49a6c', -1], ['#b99a5e', -1], ['#87a0a8', 1]],
  [['#b99a5e', 1], ['#b5a48a', -1], ['#a8a070', -1], ['#c49a6c', 1]],
  [['#8fa0a0', 1], ['#8f9cac', -1], ['#9a98ac', -1]]
];
const DEMO = [['#dcc27c', '#34506e'], ['#a9c4b4', '#5b3f6e']];
const LV = [[0.09, 0.05, 0.03, 0.02, 0.013], [0.09, 0.05, 0.03, 0.02, 0.013], [0.1, 0.06, 0.035, 0.022]];
// Helligkeitsrauschen je Stufe: grobe Stufen ruhiger, damit Dichromaten der jeweils anderen Achse die Zahl dort sehen
const KS = [[0.94, 0.97, 1, 1.03, 1.06], [0.9, 0.95, 1, 1.05, 1.1], [0.85, 0.92, 1, 1.08, 1.15]];
const AX = [{ n: 'Rot-Achse', k: 'Rot', s: 'Protan', h: '#c8553d' }, { n: 'Grün-Achse', k: 'Grün', s: 'Deutan', h: '#4f8a3a' }, { n: 'Blau-Gelb-Achse', k: 'Blau-Gelb', s: 'Tritan', h: '#3d6fc8' }];
const NUMS = [12, 15, 16, 26, 29, 35, 42, 45, 57, 58, 64, 73, 74, 83, 86, 92, 96, 3, 5, 6, 7, 8, 9];
const STATE = ['im üblichen Bereich', 'Grenzbereich', 'auffällig'];
// Farbabstufungen: Farbtonabstand in Grad (HSL) je Stufe, von grob nach fein
const HUE_STEPS = [14, 9, 6, 4.5, 3.5, 2.5, 2, 1.5, 1.2, 1], HUE_N = 16;
// Feld k (0–15, zeilenweise) als Koordinate: Spalten A–D, Zeilen 1–4, z. B. B3
const koord = k => 'ABCD'[k % 4] + (Math.floor(k / 4) + 1);
function hueTrials(){
  return HUE_STEPS.map(d => { const h = Math.random() * 360, s = 45 + Math.random() * 20, l = 50 + Math.random() * 12;
    return { d, h, s, l, odd: Math.floor(Math.random() * HUE_N), sign: Math.random() < 0.5 ? -1 : 1 }; });
}
function hueBand(fine){
  if (fine == null) return 'Auch die groben Abstufungen fielen schwer – prüfe Helligkeit und Farbfilter.';
  if (fine <= 1.5) return 'Sehr feine Farbunterscheidung';
  if (fine <= 3) return 'Feine Farbunterscheidung';
  if (fine <= 6) return 'Übliche Farbunterscheidung';
  return 'Eher grobe Farbunterscheidung';
}

function makeTest(seed){
  const r = rng(seed), pick = a => a[Math.floor(r() * a.length)], nums = NUMS.slice();
  for (let i = nums.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [nums[i], nums[j]] = [nums[j], nums[i]]; }
  const body = [];
  LV.forEach((lvs, ax) => lvs.forEach((_, lv) => body.push({ kind: 'axis', ax, lv, pal: pick(POOL[ax]), o: lv / (lvs.length - 1) + r() * 0.35 })));
  body.push({ kind: 'catch', pal: pick(POOL[0]), o: 0.45 + r() * 0.2 });
  body.sort((a, b) => a.o - b.o);
  const list = [{ kind: 'demo', d: 0 }, { kind: 'demo', d: 1 }, ...body];
  list.forEach((p, i) => { p.num = p.kind === 'catch' ? null : nums[i]; p.seed = 1 + Math.floor(r() * 2e9); });
  return list;
}

const masks = new Map();
function maskFor(num){
  if (masks.has(num)) return masks.get(num);
  const c = document.createElement('canvas'); c.width = c.height = 200;
  const x = c.getContext('2d', { willReadFrequently: true }), s = String(num), fs = 164;
  x.font = `bold ${fs}px Arial, Helvetica, sans-serif`;
  const m = x.measureText(s), sx = Math.min(1, 140 / m.width), y = 100 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
  x.textAlign = 'center'; x.lineJoin = 'round'; x.lineWidth = fs * 0.035; x.fillStyle = x.strokeStyle = '#000';
  x.translate(100, 0); x.scale(sx, 1); x.fillText(s, 0, y); x.strokeText(s, 0, y);
  const d = x.getImageData(0, 0, 200, 200).data;
  const f = (px, py) => { const X = Math.round((px + 1) * 100), Y = Math.round((py + 1) * 100); return X >= 0 && Y >= 0 && X < 200 && Y < 200 && d[(Y * 200 + X) * 4 + 3] > 128; };
  masks.set(num, f); return f;
}

function genDots(seed){
  const r = rng(seed), G = 19, cell = 2 / G, grid = Array.from({ length: G * G }, () => []), out = [];
  for (const [s, t] of [[0.040, 300], [0.032, 700], [0.025, 1500], [0.019, 2800], [0.014, 4800], [0.010, 7000]]) {
    for (let i = 0; i < t; i++) {
      const rad = s * (0.85 + 0.3 * r()), a = r() * 6.2832, q = Math.sqrt(r()) * (0.985 - rad), x = q * Math.cos(a), y = q * Math.sin(a);
      const gx = Math.min(G - 1, Math.floor((x + 1) / cell)), gy = Math.min(G - 1, Math.floor((y + 1) / cell));
      let ok = true;
      for (let u = Math.max(0, gx - 1); u <= Math.min(G - 1, gx + 1) && ok; u++)
        for (let v = Math.max(0, gy - 1); v <= Math.min(G - 1, gy + 1) && ok; v++)
          for (const o of grid[v * G + u]) if (Math.hypot(o.x - x, o.y - y) < o.r + rad + 0.007) { ok = false; break; }
      if (ok) { const d = { x, y, r: rad }; out.push(d); grid[gy * G + gx].push(d); }
    }
  }
  return out;
}

function buildPlate(p){
  if (p.dots) return p;
  const inside = p.num == null ? () => false : maskFor(p.num);
  let bg, fg, jA = 2, J = 0.06;
  if (p.kind === 'demo') { bg = mul(M, hex2lin(DEMO[p.d][0])); fg = mul(M, hex2lin(DEMO[p.d][1])); }
  else {
    const lin = hex2lin(p.pal[0]); bg = mul(M, lin); fg = bg.slice();
    if (p.kind === 'axis') { fg = shift(bg, p.ax, deltaFor(lin, p.ax, LV[p.ax][p.lv], p.pal[1])); if (p.ax === 2) { jA = 1; J = 0.02; } }
  }
  const cr = rng(p.seed + 101), K = KS[p.kind === 'axis' ? Math.min(p.lv, 2) : p.kind === 'demo' ? 1 : 2];
  p.dots = genDots(p.seed).map(d => {
    const k = K[Math.floor(cr() * K.length)], l = (inside(d.x, d.y) ? fg : bg).map(v => v * k);
    l[jA] *= 1 + J * (2 * cr() - 1);
    const c = mul(Mi, l).map(v => Math.round(255 * toS(Math.min(1, Math.max(0, v)))));
    return { x: d.x, y: d.y, r: d.r, c: `rgb(${c.join(',')})` };
  });
  return p;
}

function draw(cv, p){
  const w = cv.clientWidth; if (!w || !p || !p.dots) return;
  const n = Math.round(w * Math.min(window.devicePixelRatio || 1, 3));
  if (cv.width !== n) { cv.width = n; cv.height = n; }
  const x = cv.getContext('2d'), h = n / 2;
  x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, n, n); x.setTransform(h, 0, 0, h, h, h);
  for (const d of p.dots) { x.fillStyle = d.c; x.beginPath(); x.arc(d.x, d.y, d.r, 0, 6.2832); x.fill(); }
}

function score(plates, ans){
  const c = [0, 0, 0], n = LV.map(l => l.length), lv = LV.map(l => l.map(() => false));
  let demoOK = true, catchOK = true;
  plates.forEach((p, i) => {
    const a = ans[i] ?? null, ok = p.kind === 'catch' ? a === null : a === p.num; p.ok = ok;
    if (p.kind === 'demo' && !ok) demoOK = false;
    if (p.kind === 'catch' && !ok) catchOK = false;
    if (p.kind === 'axis') { lv[p.ax][p.lv] = ok; if (ok) c[p.ax]++; }
  });
  const idx = Math.round((c[0] + c[1]) / 10 * 70 + c[2] / 4 * 30);
  const stA = c.map((v, ax) => ax < 2 ? (v >= 4 ? 0 : v === 3 ? 1 : 2) : (v >= 3 ? 0 : v === 2 ? 1 : 2));
  return { c, n, lv, demoOK, catchOK, idx, stA };
}
function verdict(R){
  if (!R.demoOK) return ['Nicht auswertbar', 'Du hast mindestens eine der beiden Einstiegstafeln nicht erkannt. Diese sind für fast alle Menschen gut lesbar. Prüfe Helligkeit, Farbfilter wie Night Shift und den Abstand und starte den Test neu.'];
  const rg = Math.max(R.stA[0], R.stA[1]), t = R.stA[2];
  const P = ' Das Muster passt eher zur Rot-Achse (Protan-Typ).', D = ' Das Muster passt eher zur Grün-Achse (Deutan-Typ).';
  let type = '';
  if (rg > 0) { const l1 = R.lv[0][0], m1 = R.lv[1][0]; if (!l1 && m1) type = P; else if (l1 && !m1) type = D; else if (Math.abs(R.c[0] - R.c[1]) >= 2) type = R.c[0] < R.c[1] ? P : D; }
  if (rg === 2) return ['Deutliche Auffälligkeit bei Rot und Grün', 'Mehrere Tafeln mit Rot-Grün-Unterschieden hast du nicht erkannt.' + type + ' Lass dein Farbsehen bei einer Augenärztin, einem Augenarzt oder beim Optiker prüfen; dort gibt es genormte Tests.'];
  if (rg === 1) return ['Grenzbereich bei Rot und Grün', 'Die feineren Rot-Grün-Stufen hast du nicht alle erkannt.' + type + ' Das kann auch an Bildschirm oder Licht liegen. Wiederhole den Test bei Tageslicht und voller Helligkeit. Bleibt das Ergebnis so, lass es augenärztlich prüfen.'];
  if (t === 2) return ['Auffälligkeit bei Blau und Gelb', 'Rot und Grün unterscheidest du unauffällig, bei den Blau-Gelb-Tafeln hattest du Schwierigkeiten. Bildschirme zeigen diese Farben recht ungenau und Blaulichtfilter verfälschen sie stark. Prüfe die Einstellungen und lass es bei Bedarf augenärztlich abklären.'];
  if (t === 1) return ['Unauffällig, Blau-Gelb im Grenzbereich', 'Rot und Grün unterscheidest du unauffällig. Bei den feinen Blau-Gelb-Stufen lagst du knapp darunter; das liegt oft an Bildschirm oder Farbfilter.'];
  if (R.idx >= 90) return ['Sehr feines Farbsehen', 'Du hast auch sehr feine Stufen erkannt. Auf keiner der drei Farbachsen zeigt sich eine Auffälligkeit.'];
  return ['Unauffälliges Farbsehen', 'Auf keiner der drei Farbachsen zeigt sich eine Auffälligkeit. Die feinsten Stufen sind auch für Normalsichtige knifflig.'];
}

const BACK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 5H9l-6 7 6 7h12a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1z"/><path d="M17 9.5l-5 5M12 9.5l5 5"/></svg>';

TestHub.define('farbsehen', {
  mount(panel, ctx){
    const total = 2 + LV.reduce((s, l) => s + l.length, 0) + 1;
    panel.innerHTML = `
<div class="fs-intro" id="fs-intro">
  <p class="section-title">${ctx.escHtml(ctx.meta.titel)}</p>
  <p class="section-sub">In jeder Punkttafel steckt eine Zahl, die sich nur durch ihren Farbton vom Hintergrund abhebt. Tippe ein, was du siehst. Danach suchst du in Farbrastern das eine Feld, das minimal anders aussieht. Am Ende bekommst du deinen Farbsehen-Index, eine Auswertung für drei Farbachsen und deine feinste erkannte Farbabstufung.</p>
  <figure class="fs-paper fs-demo"><div class="fs-cap"><span>Beispieltafel</span><span>hier steht 12</span></div><canvas id="fs-demo" role="img" aria-label="Beispieltafel aus farbigen Punkten mit der Zahl 12"></canvas></figure>
  <ul class="fs-facts"><li><b>${total}</b>Tafeln</li><li><b>${HUE_STEPS.length}</b>Farbraster</li><li><b>4 Min.</b>Dauer</li></ul>
  <div class="card fs-prep"><p class="card-title">Vor dem Start</p><ul class="checklist">
    <li>Bildschirmhelligkeit hoch, Night Shift, True Tone und Blaulichtfilter aus</li>
    <li>Brille oder Kontaktlinsen tragen, keine getönten Gläser</li>
    <li>Etwa 50 cm Abstand, möglichst bei Tageslicht</li>
    <li>Zügig antworten: 3 bis 5 Sekunden pro Tafel</li></ul></div>
  <button type="button" class="btn fs-go" id="fs-go">Test starten</button>
  <details class="info"><summary>Wie funktioniert der Test?</summary>
    <p>Unser Auge hat drei Zapfentypen für langes, mittleres und kurzes Licht. Jede Testtafel verändert die Zahl gegenüber dem Hintergrund nur für einen dieser Zapfentypen. Fehlt er oder arbeitet er abgeschwächt, verschwindet die Zahl.</p>
    <p>Die Helligkeit der Punkte schwankt zufällig, damit die Zahl nicht über hell und dunkel zu erkennen ist. Jede Farbachse hat Stufen von grob bis sehr fein; eine Leertafel ohne Zahl zeigt, ob geraten wurde.</p>
    <p>Im zweiten Teil zeigt ein Raster 16 gleich wirkende Farbfelder. Eines weicht im Farbton ab, von Raster zu Raster feiner. Das misst, wie fein du Farbtöne unterscheidest; in den Farbsehen-Index fließt es nicht ein.</p>
    <p>Alle Tafeln werden bei jedem Durchlauf neu auf deinem Gerät berechnet. Grundlage ist ein Zapfenmodell nach Smith und Pokorny; die Stufen sind als Farbabstände im CIE-u′v′-Farbraum festgelegt.</p></details>
  <p class="hint">Selbsttest zur Orientierung, keine ärztliche Untersuchung. <button type="button" class="linkbtn" data-info="tests">Hinweise zum Test</button></p>
</div>
<div id="fs-run" hidden>
  <div class="fs-top"><span id="fs-count">Tafel 1 von ${total}</span><button type="button" class="linkbtn" id="fs-cancel">Abbrechen</button></div>
  <div class="fs-progress"><i id="fs-bar"></i></div>
  <div id="fs-pl">
  <figure class="fs-paper fs-plate"><canvas id="fs-plate" role="img" aria-label="Farbtafel aus Punkten, in der eine Zahl versteckt sein kann"></canvas></figure>
  <div class="fs-ans"><label for="fs-entry">Welche Zahl siehst du?</label><output id="fs-entry" class="fs-entry" aria-live="polite">–</output></div>
  <div class="fs-pad" id="fs-pad">
    ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button type="button" data-k="${n}">${n}</button>`).join('')}
    <button type="button" data-k="del" aria-label="Löschen">${BACK}</button><button type="button" data-k="0">0</button><button type="button" class="fs-ok" id="fs-ok" data-k="ok" disabled>Weiter</button>
  </div>
  <button type="button" class="btn secondary fs-none" id="fs-none">Ich sehe keine Zahl</button>
  </div>
  <div id="fs-hue" hidden><p class="fs-hq">Welches Feld sieht anders aus? Tippe es an.</p><div class="fs-hgrid" id="fs-hgrid"></div></div>
</div>
<div class="fs-result" id="fs-result" hidden>
  <div class="card fs-score">
    <div id="fs-rbox"><div class="fs-idx"><span id="fs-ridx">0</span><small>von 100</small></div><p class="fs-idx-l">Dein Farbsehen-Index</p></div>
    <p class="fs-head" id="fs-rhead"></p>
    <p class="fs-text" id="fs-rtext"></p>
    <p class="warnbox" id="fs-rnote" hidden>Auf der Leertafel ohne Zahl hast du eine Zahl angegeben. Raten verfälscht das Ergebnis; antworte lieber mit „Ich sehe keine Zahl“.</p>
  </div>
  <div class="card"><p class="card-title">Erkannte Stufen je Farbachse</p><div id="fs-axes"></div>
    <p class="hint">Gefüllter Kreis: erkannt. Leerer Kreis: nicht erkannt. Links grobe, rechts feine Farbunterschiede.</p></div>
  <div class="card"><p class="card-title">Feine Farbabstufungen</p><div id="fs-hres"></div>
    <p class="hint">Gefüllter Kreis: abweichendes Feld gefunden. Links grobe, rechts sehr feine Farbtonunterschiede. Fließt nicht in den Index ein.</p></div>
  <div class="btn-row"><button type="button" class="btn" id="fs-again">Nochmal testen</button><button type="button" class="btn secondary" id="fs-copy">Ergebnis kopieren</button></div>
  <p class="hint" id="fs-saved"></p>
  <details class="info" style="margin-top:14px"><summary>Alle Antworten ansehen</summary><div class="fs-scroll"><table class="fs-table">
    <thead><tr><th>Tafel</th><th>Art</th><th>Zahl / Feld</th><th>Antwort</th><th>Ergebnis</th></tr></thead><tbody id="fs-rows"></tbody></table></div></details>
  <p class="hint">Orientierung, keine Diagnose. Für Führerschein, Beruf oder Eignungsprüfungen gelten nur genormte Tests beim Augenarzt oder Optiker.</p>
</div>`;
    const $ = id => panel.querySelector('#' + id);
    const views = { intro: $('fs-intro'), run: $('fs-run'), result: $('fs-result') };
    let view = 'intro', plates = [], ans = [], sek = [], i = 0, entry = '', R = null, this_t0 = 0, tTafel = 0, mode = 'plate', hues = [], hi = 0, hueAns = [];
    const steps = () => plates.length + HUE_STEPS.length;
    const demoP = buildPlate({ kind: 'demo', d: 0, num: 12, seed: 424242 });

    function show(v){
      view = v;
      Object.entries(views).forEach(([k, el]) => { el.hidden = k !== v; });
      ctx.running(v === 'run');
      window.scrollTo(0, 0);
      if (v === 'intro') draw($('fs-demo'), demoP);
    }
    function upd(){ $('fs-entry').textContent = entry || '–'; $('fs-ok').disabled = !entry; }
    function renderPlate(){
      const p = buildPlate(plates[i]); entry = ''; upd();
      $('fs-count').textContent = `Tafel ${i + 1} von ${plates.length}`;
      $('fs-bar').style.width = (i / steps() * 100) + '%';
      draw($('fs-plate'), p); tTafel = Date.now();
    }
    function start(){
      plates = makeTest(1 + Math.floor(Math.random() * 2e9)); ans = []; sek = []; i = 0; this_t0 = Date.now();
      mode = 'plate'; hues = hueTrials(); hi = 0; hueAns = []; $('fs-pl').hidden = false; $('fs-hue').hidden = true;
      show('run'); renderPlate();
    }
    function submit(a){
      ans[i] = a; sek[i] = Math.round((Date.now() - tTafel) / 100) / 10; i++;
      if (i >= plates.length) { mode = 'hue'; $('fs-pl').hidden = true; $('fs-hue').hidden = false; renderHue(); } else renderPlate();
    }
    // ---- Teil 2: Farbabstufungen
    function renderHue(){
      const t = hues[hi], col = dh => `hsl(${((t.h + dh) % 360 + 360) % 360} ${t.s.toFixed(1)}% ${t.l.toFixed(1)}%)`;
      $('fs-count').textContent = `Farbraster ${hi + 1} von ${hues.length}`;
      $('fs-bar').style.width = ((plates.length + hi) / steps() * 100) + '%';
      $('fs-hgrid').innerHTML = '<span></span>' + 'ABCD'.split('').map(c => `<span class="fs-hl">${c}</span>`).join('') +
        Array.from({ length: HUE_N }, (_, k) => (k % 4 ? '' : `<span class="fs-hl">${k / 4 + 1}</span>`) + `<button type="button" data-h="${k}" style="background:${k === t.odd ? col(t.sign * t.d) : col(0)}" aria-label="Feld ${koord(k)}"></button>`).join('');
      tTafel = Date.now();
    }
    function pickHue(k){
      const t = hues[hi]; hueAns.push({ d: t.d, ok: k === t.odd, feld: koord(t.odd), wahl: koord(k), sek: Math.round((Date.now() - tTafel) / 100) / 10 });
      hi++;
      if (hi >= hues.length) finish(); else renderHue();
    }
    function finish(){
      R = score(plates, ans);
      const [head, text] = verdict(R);
      $('fs-rbox').hidden = !R.demoOK;
      $('fs-ridx').textContent = R.idx;
      $('fs-rhead').textContent = head; $('fs-rtext').textContent = text;
      $('fs-rnote').hidden = R.catchOK;
      $('fs-axes').innerHTML = AX.map((a, ax) => `<div class="fs-ax"><div class="fs-axh"><b>${a.n}</b><span>${a.s} · ${R.c[ax]} von ${R.n[ax]}</span></div>
        <div class="fs-dots">${R.lv[ax].map((ok, l) => `<i class="${ok ? 'on' : ''}" style="--h:${a.h}" title="Stufe ${l + 1}: ${ok ? 'erkannt' : 'nicht erkannt'}"></i>`).join('')}</div>
        <div class="fs-axs">${STATE[R.stA[ax]]}</div></div>`).join('');
      const hueOk = hueAns.filter(x => x.ok).length, fine = hueAns.filter(x => x.ok).reduce((m, x) => Math.min(m, x.d), Infinity), fineV = isFinite(fine) ? fine : null;
      $('fs-hres').innerHTML = `<div class="fs-ax"><div class="fs-axh"><b>${hueBand(fineV)}</b><span>${hueOk} von ${hueAns.length} gefunden</span></div>
        <div class="fs-dots fs-hdots">${hueAns.map(x => `<i class="${x.ok ? 'on' : ''}" style="--h:var(--primary)" title="Feld ${x.feld}: ${x.ok ? 'gefunden' : 'nicht gefunden'}"></i>`).join('')}</div>
        <div class="fs-axs">Feinstes gefundenes Raster: ${fineV == null ? '–' : `${HUE_STEPS.indexOf(fineV) + 1} von ${HUE_STEPS.length}`}</div></div>`;
      $('fs-rows').innerHTML = plates.map((p, k) => {
        const a = ans[k] ?? null, art = p.kind === 'demo' ? 'Einstieg' : p.kind === 'catch' ? 'Leertafel' : `${AX[p.ax].k}, Stufe ${p.lv + 1}`;
        return `<tr><td class="n">${k + 1}</td><td>${ctx.escHtml(art)}</td><td class="n">${p.num ?? 'keine'}</td><td class="n">${a === null ? 'keine' : ctx.escHtml(a)}</td><td>${p.ok ? '✓ richtig' : '✗ falsch'}</td></tr>`;
      }).join('') + hueAns.map((x, k) => `<tr><td class="n">${plates.length + k + 1}</td><td>Farbraster ${k + 1}</td><td class="n">${x.feld}</td><td class="n">${x.wahl}</td><td>${x.ok ? '✓ gefunden' : '✗ nicht gefunden'}</td></tr>`).join('');
      const saved = R.demoOK && ctx.saveResult({ ansicht: $('fs-result'), score: R.idx, headline: head, parts: [...AX.map((a, ax) => [a.k, `${R.c[ax]}/${R.n[ax]}`]), ['Abstufungen', `${hueOk}/${hueAns.length}`]],
        details: { idx: R.idx, dauerSek: this_t0 ? Math.round((Date.now() - this_t0) / 1000) : null, achsen: AX.map((a, ax) => ({ achse: a.k, richtig: R.c[ax], von: R.n[ax], befund: STATE[R.stA[ax]] })), leertafelOK: !!R.catchOK, farbabstufungen: { gefunden: hueOk, von: hueAns.length, feinsteGrad: fineV, stufen: hueAns },
          tafeln: plates.map((p, k) => ({ art: p.kind === 'demo' ? 'Einstieg' : p.kind === 'catch' ? 'Leertafel' : `${AX[p.ax].k} ${p.lv + 1}`, zahl: p.num ?? null, antwort: ans[k] ?? null, ok: !!p.ok, sek: sek[k] ?? null })) } });
      $('fs-saved').textContent = !saved ? '' : saved.remote ? 'Ergebnis gespeichert und an den Betreiber übermittelt.' : saved.local ? 'Gespeichert in der Übersicht auf diesem Gerät.' : '';
      $('fs-saved').hidden = !saved || (!saved.remote && !saved.local);
      show('result');
    }

    $('fs-go').addEventListener('click', start);
    $('fs-again').addEventListener('click', start);
    $('fs-cancel').addEventListener('click', () => { show('intro'); ctx.toast('Test abgebrochen.', { id: 'fs-cancel', timeout: 2500 }); });
    $('fs-none').addEventListener('click', () => submit(null));
    $('fs-hgrid').addEventListener('click', e => { const b = e.target.closest('[data-h]'); if (b && view === 'run' && mode === 'hue') pickHue(+b.dataset.h); });
    $('fs-pad').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      const k = b.dataset.k;
      if (k === 'del') entry = entry.slice(0, -1);
      else if (k === 'ok') { if (entry) submit(parseInt(entry, 10)); return; }
      else if (entry.length < 2) entry += k;
      upd();
    });
    document.addEventListener('keydown', e => {
      if (view !== 'run' || mode !== 'plate' || !ctx.isActive() || e.metaKey || e.ctrlKey || e.altKey) return;
      if (/^[0-9]$/.test(e.key)) { if (entry.length < 2) entry += e.key; upd(); e.preventDefault(); }
      else if (e.key === 'Backspace') { entry = entry.slice(0, -1); upd(); e.preventDefault(); }
      else if (e.key === 'Enter') { if (entry) submit(parseInt(entry, 10)); e.preventDefault(); }
      else if (e.key === 'n' || e.key === 'N') { submit(null); e.preventDefault(); }
    });
    $('fs-copy').addEventListener('click', async () => {
      if (!R) return;
      const txt = `Farbsehtest: Farbsehen-Index ${R.demoOK ? R.idx : '–'}/100 · Rot ${R.c[0]}/5 · Grün ${R.c[1]}/5 · Blau-Gelb ${R.c[2]}/4 · Abstufungen ${hueAns.filter(x => x.ok).length}/${hueAns.length} · ${$('fs-rhead').textContent}`;
      try { await navigator.clipboard.writeText(txt); ctx.toast('Ergebnis kopiert.', { id: 'fs-copy', timeout: 2500 }); }
      catch (err) { ctx.toast('Kopieren ist hier nicht möglich.', { id: 'fs-copy', type: 'error', timeout: 3000 }); }
    });
    const ro = new ResizeObserver(() => { if (view === 'intro') draw($('fs-demo'), demoP); else if (view === 'run') draw($('fs-plate'), plates[i]); });
    ro.observe($('fs-demo')); ro.observe($('fs-plate'));
    this._resume = () => ctx.running(view === 'run');
    show('intro');
  },
  // Beim Zurückkehren in den Bereich: Testmodus wiederherstellen, falls ein Test läuft
  show(){ if (this._resume) this._resume(); }
});
})();
