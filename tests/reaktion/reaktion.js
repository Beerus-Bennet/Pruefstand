/* ============================================================
   Prüfstand – Reaktionstest
   ------------------------------------------------------------
   20 Aktionen in vier Teilen, jeder Teil beginnt erst nach einem Tipp („Bereit?“):
   1. Einfache Reaktion (5×): Fläche wird nach zufälliger Wartezeit grün – sofort tippen.
   2. Wahlreaktion (5×): Pfeil in eine von 8 Richtungen – passende Taste im 8-Richtungen-Feld drücken.
   3. Farbregeln (6×): Kreise in wechselnder Größe, Farbmischung und Reihenfolge je Versuch neu. Grün = einmal tippen, Rot = nicht tippen,
      Blau = doppelt tippen, Gelb = gedrückt halten, bis „Stopp“ erscheint, dann loslassen.
   4. Ablenkung (4×): fünf Pfeile, nur der mittlere zählt; die äußeren zeigen meist in eine andere Richtung (1× gleich, 3× quer oder entgegengesetzt).
   Jede Aktion bekommt 0–100 Punkte (richtig: 20 + bis zu 80 für Tempo, falsch: 0, Rot richtig gebremst: 100).
   Der Reaktionswert ist der Mittelwert der 20 Aktionen, minus 2 Punkte je Frühstart.
   Zu frühes Drücken zählt als Frühstart; die Aktion wird wiederholt.
   Nach jeder Aktion zeigt die ganze Fläche „Richtig“ (grün, Haken) oder „Falsch“ (rot, Kreuz, mit Grund), dazu eine Vibration (ctx.vibrieren).
   Zeiten über performance.now() bzw. event.timeStamp, Reizbeginn im requestAnimationFrame.
   Richtungen: 0 = oben, dann im Uhrzeigersinn in 45°-Schritten bis 7 = oben links.
   ============================================================ */
(() => {
const N1 = 5, N2 = 5, N4 = 4, GO_WIN = 900, NOGO_WIN = 1100, DOUBLE_WIN = 450, RELEASE_WIN = 1500;
// Teil 3: Farben und Gesamtzahl (N3); je Versuch kommt jede Farbe mind. einmal vor, der Rest wird zufällig verteilt
const F3 = { gruen: 2, rot: 2, blau: 1, gelb: 1 };
const N3 = Object.values(F3).reduce((a, b) => a + b, 0);
const FARBE = {
  gruen: { name: 'Grün', regel: 'einmal tippen' },
  rot: { name: 'Rot', regel: 'nicht tippen' },
  blau: { name: 'Blau', regel: 'doppelt tippen' },
  gelb: { name: 'Gelb', regel: 'halten bis „Stopp“' }
};
const RICHTUNG = ['oben', 'oben rechts', 'rechts', 'unten rechts', 'unten', 'unten links', 'links', 'oben links'];
const now = () => performance.now();
const evT = e => (e && e.timeStamp > 1e3 && e.timeStamp < now() + 50) ? e.timeStamp : now();
// Pfeil nach oben, gedreht um k × 45°
const ARROW = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g transform="rotate(${k * 45} 12 12)"><path d="M12 20V4M6 10l6-6 6 6"/></g></svg>`;
const FLANK = tr => `<span class="rt-fl">${[0, 1, 2, 3, 4].map(k => `<i class="${k === 2 ? 'mid' : ''}">${ARROW(k === 2 ? tr.dir : tr.aussen ?? (tr.gleich ? tr.dir : (tr.dir + 4) % 8))}</i>`).join('')}</span>`;
// Rückmeldung nach jeder Aktion: Symbol, Überschrift, Vibrationsmuster in ms (richtig: einmal kurz, sonst zweimal lang)
const ZEICHEN = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const RUECK = {
  done: { titel: 'Richtig', icon: ZEICHEN('M4.5 12.5l5 5 10-11'), vib: 45, ms: 1000 },
  miss: { titel: 'Falsch', icon: ZEICHEN('M6 6l12 12M18 6L6 18'), vib: [130, 80, 130], ms: 1600 },
  early: { titel: 'Zu früh', icon: ZEICHEN('M12 4.5v9M12 19v.01'), vib: [130, 80, 130], ms: 1600 }
};
// 8-Richtungen-Feld (3 × 3, Mitte leer) wie ein Steuerkreuz mit Diagonalen
const PAD_ORDER = [7, 0, 1, 6, null, 2, 5, 4, 3];
const isChoice = tr => tr.teil === 2 || tr.teil === 4;
// Tempo-Anteil 0–100: best ms (oder schneller) = 100, worst ms (oder langsamer) = 0
const speed = (ms, best, worst) => ms == null ? 0 : Math.max(0, Math.min(100, (worst - ms) / (worst - best) * 100));
const fromSpeed = v => 20 + 0.8 * v;
// Punkte einer Aktion (0–100)
function punkte(rec){
  if (!rec.ok) return 0;
  if (rec.teil === 1) return fromSpeed(speed(rec.ms, 200, 500));
  if (rec.teil === 2 || rec.teil === 4) return fromSpeed(speed(rec.ms, 400, 1000));
  if (rec.farbe === 'rot') return 100;
  if (rec.farbe === 'gelb') return fromSpeed(speed(rec.loslassenMs, 150, 650));
  return fromSpeed(speed(rec.ms, 250, 700));   // Grün, Blau (erster Tipp)
}
function band(w){
  if (w >= 85) return ['Blitzschnell und sicher', 'Du reagierst sehr schnell und machst dabei kaum Fehler. Das schaffen nur wenige.'];
  if (w >= 72) return ['Schnelle Reaktion', 'Du reagierst schneller als die meisten und behältst die Regeln im Griff. Ein sehr guter Wert.'];
  if (w >= 55) return ['Gute, durchschnittliche Reaktion', 'Dein Wert liegt im typischen Bereich Erwachsener am Bildschirm.'];
  if (w >= 40) return ['Etwas langsamere Reaktion', 'Etwas unter dem Durchschnitt. Müdigkeit, Ablenkung und das Gerät spielen oft mit hinein.'];
  return ['Da geht noch mehr', 'Diesmal lief es nicht rund – zu langsam oder mehrere Fehler. Versuche es ausgeruht noch einmal.'];
}

TestHub.define('reaktion', {
  mount(panel, ctx){
    panel.innerHTML = `
<div class="pt-intro" id="rt-intro">${PT.intro({
  titel: ctx.meta.titel,
  sub: 'Wie schnell reagierst du – und behältst du auch bei wechselnden Regeln und Ablenkung den Überblick? In vier kurzen Teilen mit insgesamt 20 Aktionen misst er Tempo, Wahlreaktion, Regelsicherheit und Konzentration – daraus entsteht ein Reaktionswert von 0 bis 100.',
  vorher: `<div class="card rt-legend"><p class="card-title">Die Farbregeln für Teil 3</p>
    <ul>${Object.entries(FARBE).map(([k, f]) => `<li><i class="rt-dotmini ${k}"></i><b>${f.name}</b><span>${f.regel}</span></li>`).join('')}</ul>
    <p class="hint">Die Kreise sind unterschiedlich groß – die Größe spielt keine Rolle, nur die Farbe.</p></div>`,
  facts: [['4', 'Teile'], ['ca. 2 Min.', 'Dauer'], [String(N1 + N2 + N3 + N4), 'Aktionen']],
  steps: [['Einfache Reaktion', 'Sobald die Fläche grün wird, so schnell wie möglich tippen.'], ['Wahlreaktion', 'Ein Pfeil zeigt in eine von acht Richtungen – drücke dieselbe Richtung im Pfeilfeld.'],
    ['Farbregeln', 'Grün: einmal tippen. Rot: nicht tippen. Blau: doppelt tippen. Gelb: gedrückt halten, bis „Stopp“ erscheint.'], ['Ablenkung', 'Fünf Pfeile – nur der mittlere zählt. Drücke seine Richtung.']],
  prep: ['Ruhige Umgebung, Benachrichtigungen aus', 'Am Handy: tippen. Am Computer: Leertaste und Pfeiltasten oder Ziffernblock (8 = oben, 9 = oben rechts …)', 'Vor jedem Teil kurz lesen, dann auf die Fläche tippen, um zu starten', 'Nicht raten – wer zu früh drückt, muss die Aktion wiederholen und verliert 2 Punkte'],
  wie: ['Gemessen wird die Zeit vom Erscheinen des Reizes bis zu deinem Tastendruck oder Tippen, auf die Millisekunde genau. Jede der 20 Aktionen bekommt bis zu 100 Punkte: Eine richtige Reaktion bringt 20 Punkte plus bis zu 80 für das Tempo, eine falsche 0. Wer bei Rot richtig bremst, bekommt die vollen 100. Dein Reaktionswert ist der Durchschnitt aller 20 Aktionen, je Frühstart werden 2 Punkte abgezogen.',
    'Die Wahlreaktion mit acht Richtungen dauert länger als ein einfacher Tipp, weil du erst erkennen und dann die richtige Taste wählen musst. In Teil 3 zählt, ob du die Farbregel richtig anwendest; bei Gelb wird zusätzlich gemessen, wie schnell du nach „Stopp“ loslässt.',
    'Im letzten Teil zeigen die äußeren Pfeile meist in eine andere Richtung als der mittlere. Hier zählt, ob du dich davon nicht ablenken lässt.',
    'Bildschirm, Touchscreen und Browser fügen meist 20 bis 80 Millisekunden hinzu. Ergebnisse vom Handy sind deshalb oft etwas langsamer als am Computer mit Tastatur.'],
  fuss: 'Selbsttest zur Unterhaltung, keine medizinische oder verkehrspsychologische Untersuchung.'
})}</div>
<div id="rt-run" hidden>
  <div class="pt-top"><span id="rt-count"></span><button type="button" class="ab-btn" data-pt="cancel">Abbrechen</button></div>
  <div class="rt-verlauf" id="rt-verlauf" aria-hidden="true"></div>
  <p class="pt-phase" id="rt-phase"></p>
  <p class="pt-q" id="rt-task"></p>
  <div class="rt-stage" id="rt-stage" role="button" tabindex="0" aria-live="assertive"><div class="rt-stim" id="rt-stim"></div><p class="rt-label" id="rt-label"></p><div class="rt-fb" id="rt-fb" hidden></div></div>
  <div class="rt-pad8" id="rt-choice" hidden>${PAD_ORDER.map(k => k == null ? '<span class="rt-mid" aria-hidden="true"></span>' : `<button type="button" class="rt-dir" data-side="${k}" aria-label="${RICHTUNG[k]}">${ARROW(k)}</button>`).join('')}</div>
</div>
<div class="pt-result" id="rt-result" hidden>
  <div class="card pt-score">
    <div class="pt-idx"><span id="rt-ridx">0</span><small>von 100</small></div><p class="pt-idx-l">Dein Reaktionswert aus 20 Aktionen</p>
    <p class="pt-head" id="rt-rhead"></p><p class="pt-text" id="rt-rtext"></p>
    <p class="warnbox" id="rt-rnote" hidden></p>
  </div>
  <div id="rt-kv"></div>
  <div class="card"><p class="card-title">Punkte je Teil</p><div id="rt-bars"></div><p class="hint">Durchschnittliche Punkte je Aktion in diesem Teil. Je länger der Balken, desto besser.</p></div>
  <div class="card"><p class="card-title">Farbregeln im Einzelnen</p><div id="rt-rules"></div></div>
  <div class="btn-row"><button type="button" class="btn" data-pt="again">Nochmal testen</button><button type="button" class="btn secondary" data-pt="copy">Ergebnis kopieren</button></div>
  <p class="hint" id="rt-saved"></p>
  <details class="info" style="margin-top:14px"><summary>Alle Aktionen ansehen</summary><div id="rt-rows"></div></details>
</div>`;
    const $ = id => panel.querySelector('#rt-' + id);
    const V = PT.views(panel, ctx, { intro: $('intro'), run: $('run'), result: $('result') });
    const stage = $('stage'), stim = $('stim'), label = $('label');
    let run = 0, t0 = 0, trials = [], cur = null, R = null;
    const TOTAL = N1 + N2 + N3 + N4;

    // Plan der Durchgänge – bei jedem Versuch neu gemischt und nie genau wie der letzte Versuch
    const LAST_KEY = 'pruefstand-reaktion-letzter-ablauf';
    const rnd = n => Math.floor(Math.random() * n);
    // Folge der Länge n aus 0..k-1: nie zweimal hintereinander dasselbe, kein Wert öfter als max
    function folge(n, k, max){
      for (let tries = 0; tries < 50; tries++) {
        const out = [], cnt = Array(k).fill(0);
        for (let i = 0; i < n; i++) {
          const opts = [...Array(k).keys()].filter(v => v !== out[i - 1] && cnt[v] < max);
          if (!opts.length) break;
          const v = opts[rnd(opts.length)]; out.push(v); cnt[v]++;
        }
        if (out.length === n) return out;
      }
      return PT.shuffle([...Array(k).keys()]).slice(0, n);
    }
    function farben(){
      // Anzahl je Farbe schwankt: jede Farbe mindestens einmal, der Rest zufällig
      const keys = Object.keys(F3), cols = keys.slice();
      while (cols.length < N3) cols.push(keys[rnd(keys.length)]);
      for (let tries = 0; tries < 50; tries++) {
        const c = PT.shuffle(cols);
        // nicht mit Rot beginnen und keine Farbe dreimal hintereinander
        if (c[0] !== 'rot' && !c.some((f, i) => i > 1 && f === c[i - 1] && f === c[i - 2])) return c;
      }
      return PT.shuffle(cols);
    }
    function entwurf(){
      const p = [];
      for (let k = 0; k < N1; k++) p.push({ teil: 1 });
      folge(N2, 8, 2).forEach(d => p.push({ teil: 2, dir: d }));
      farben().forEach(f => p.push({ teil: 3, farbe: f, groesse: Math.round(56 + Math.random() * 124) }));
      // Ablenkung: genau einmal gleich, sonst zeigen die äußeren Pfeile quer oder entgegengesetzt (90°, 135° oder 180° gedreht)
      const gl = PT.shuffle([true].concat(Array(N4 - 1).fill(false)));
      folge(N4, 8, 1).forEach((d, k) => p.push({ teil: 4, dir: d, gleich: gl[k], aussen: gl[k] ? d : (d + [2, 3, 4, 5, 6][Math.floor(Math.random() * 5)]) % 8 }));
      return p;
    }
    const merkmal = q => q.map(t => t.teil === 3 ? t.farbe[0] : t.dir + (t.teil === 4 ? '>' + t.aussen : '')).join('');
    function plan(){
      let last = '';
      try { last = localStorage.getItem(LAST_KEY) || ''; } catch (e) {}
      let p = entwurf();
      // Teile 2–4 sollen sich jeweils vom letzten Versuch unterscheiden
      const teilSig = (sig, k) => sig.split('|')[k] || '';
      const sigTeile = q => [2, 3, 4].map(k => merkmal(q.filter(t => t.teil === k))).join('|');
      for (let tries = 0; tries < 50; tries++) {
        const s = sigTeile(p), l = last.includes('|') ? last : '';
        if (!l || [0, 1, 2].every(k => teilSig(s, k) !== teilSig(l, k))) break;
        p = entwurf();
      }
      try { localStorage.setItem(LAST_KEY, sigTeile(p)); } catch (e) {}
      return p;
    }
    const PH = { 1: ['Teil 1 von 4 · Einfache Reaktion', 'Tippe, sobald die Fläche grün wird.'], 2: ['Teil 2 von 4 · Wahlreaktion', 'Drücke im Pfeilfeld die Richtung, in die der Pfeil zeigt.'],
      3: ['Teil 3 von 4 · Farbregeln', 'Grün: einmal tippen · Rot: nicht tippen · Blau: doppelt tippen · Gelb: halten bis „Stopp“'], 4: ['Teil 4 von 4 · Ablenkung', 'Nur der mittlere Pfeil zählt: Drücke seine Richtung.'] };
    const READY = { 1: 'Bereit? Hier tippen zum Starten', 2: 'Bereit? Hier tippen – dann im Pfeilfeld antworten', 3: 'Bereit? Hier tippen zum Starten', 4: 'Bereit? Hier tippen – dann im Pfeilfeld antworten' };
    let queue = [], idx = 0, done = 0, lastTeil = 0;

    function setStage(state, text){ stage.dataset.s = state; label.textContent = text || ''; }
    // Verlauf oben: ein Feld je Aktion, grün mit Haken oder rot mit Kreuz (Frühstarts werden wiederholt und zählen hier nicht)
    function zeigeVerlauf(laeuft){
      const erg = trials.filter(t => t.art !== 'Frühstart');
      $('verlauf').innerHTML = Array.from({ length: TOTAL }, (_, k) => erg[k] ? `<i class="${erg[k].ok ? 'gut' : 'schlecht'}">${RUECK[erg[k].ok ? 'done' : 'miss'].icon}</i>` : `<i class="${laeuft && k === erg.length ? 'jetzt' : ''}"></i>`).join('');
    }
    // Ganze Fläche einfärben: Symbol, „Richtig“/„Falsch“/„Zu früh“ und darunter Zeit oder Grund
    function rueckmeldung(art, text){
      setStage(art, '');
      stim.innerHTML = ''; stim.className = 'rt-stim';
      $('fb').innerHTML = `${RUECK[art].icon}<b>${RUECK[art].titel}</b><span>${text}</span>`;
      $('fb').hidden = false;
      ctx.vibrieren(RUECK[art].vib);
    }
    function next(){
      if (idx >= queue.length) return finish();
      const tr = queue[idx], my = run;
      $('count').textContent = `Aktion ${Math.min(done + 1, TOTAL)} von ${TOTAL}`;
      zeigeVerlauf(true);
      $('fb').hidden = true; $('fb').innerHTML = '';
      $('choice').querySelectorAll('.rt-dir').forEach(b => b.classList.remove('gut', 'schlecht'));
      $('phase').textContent = PH[tr.teil][0]; $('task').textContent = PH[tr.teil][1];
      $('choice').hidden = !isChoice(tr); stage.classList.toggle('small', isChoice(tr));
      stim.innerHTML = ''; stim.className = 'rt-stim'; stim.style.removeProperty('--sz');
      // Neuer Teil: erst die Aufgabe lesen lassen, Start per Tipp
      if (tr.teil !== lastTeil) {
        lastTeil = tr.teil;
        cur = { tr, state: 'ready', onset: 0 };
        setStage('ready', READY[tr.teil]);
        return;
      }
      cur = { tr, state: 'wait', onset: 0 };
      setStage('wait', tr.teil === 1 ? 'Warte auf Grün …' : '+');
      const delay = tr.teil === 1 ? 1300 + Math.random() * 2400 : 700 + Math.random() * 1300;
      cur.timer = setTimeout(() => {
        if (my !== run || !cur || cur.state !== 'wait') return;
        requestAnimationFrame(() => {
          if (my !== run || !cur || cur.state !== 'wait') return;
          if (tr.teil === 1) setStage('go', 'Jetzt!');
          else if (tr.teil === 2) { setStage('stim', ''); stim.innerHTML = ARROW(tr.dir); stim.className = 'rt-stim arrow'; }
          else if (tr.teil === 4) { setStage('stim', ''); stim.innerHTML = FLANK(tr); stim.className = 'rt-stim flank'; }
          else { setStage('stim', ''); stim.className = 'rt-stim dot ' + tr.farbe; stim.style.setProperty('--sz', tr.groesse + 'px'); }
          cur.state = 'live'; cur.onset = now();
          if (tr.teil === 3) { const c = cur; c.timer = setTimeout(() => { if (my === run && cur === c && c.state === 'live') noPress3(c); }, tr.farbe === 'rot' ? NOGO_WIN : GO_WIN); }
        });
      }, delay);
    }
    // Durchgang abschließen und den nächsten planen
    function after(rec, msg){
      const tr = cur.tr, my = run, again = rec.art === 'Frühstart', art = again ? 'early' : rec.ok ? 'done' : 'miss';
      clearTimeout(cur.timer);
      trials.push(rec);
      cur = null;
      rueckmeldung(art, msg); zeigeVerlauf(false);
      if (again) queue.splice(idx + 1, 0, Object.assign({}, tr)); else done++;
      idx++;
      setTimeout(() => { if (my === run && V.current === 'run') next(); }, RUECK[art].ms);
    }
    // ---- Teil 3: Farbregeln
    const art3 = tr => `${FARBE[tr.farbe].name} (${FARBE[tr.farbe].regel})`;
    function end3(ok, msg, ms, extra){
      const tr = cur.tr;
      after(Object.assign({ teil: 3, art: art3(tr), farbe: tr.farbe, groesse: tr.groesse, ms: ms == null ? null : Math.round(ms), ok }, extra || {}), msg);
    }
    function noPress3(c){
      if (c.tr.farbe === 'rot') end3(true, 'Gut gebremst.', null);
      else end3(false, 'Zu langsam.', null);
    }
    function down3(t){
      const c = cur, tr = c.tr, ms = t - c.onset;
      if (tr.farbe === 'rot') return end3(false, 'Bei Rot nicht tippen.', ms);
      if (tr.farbe === 'gruen') return end3(true, `${Math.round(ms)} ms`, ms);
      if (tr.farbe === 'blau') {
        if (c.first == null) { c.first = ms; clearTimeout(c.timer); c.timer = setTimeout(() => { if (cur === c) end3(false, 'Bei Blau doppelt tippen.', c.first); }, DOUBLE_WIN); return; }
        return end3(true, `${Math.round(c.first)} ms`, c.first);
      }
      // Gelb: gedrückt halten, bis „Stopp“ erscheint
      if (c.held) return;
      c.held = true; c.first = ms; clearTimeout(c.timer);
      stim.classList.add('hold'); label.textContent = 'Halten …';
      c.timer = setTimeout(() => {
        if (cur !== c) return;
        c.stopAt = now(); stim.classList.remove('hold'); stim.classList.add('halt'); label.textContent = 'Stopp!';
        c.timer = setTimeout(() => { if (cur === c) end3(false, 'Nach „Stopp“ sofort loslassen.', c.first, { loslassenMs: null }); }, RELEASE_WIN);
      }, 900 + Math.random() * 900);
    }
    function up3(t){
      const c = cur; if (!c || c.tr.teil !== 3 || c.tr.farbe !== 'gelb' || !c.held) return;
      if (c.stopAt == null) return end3(false, 'Zu früh losgelassen – halten, bis „Stopp“ erscheint.', c.first, { loslassenMs: null });
      const rel = Math.max(0, Math.round(t - c.stopAt));
      end3(true, `Losgelassen nach ${rel} ms`, c.first, { loslassenMs: rel });
    }
    // Antwort (side: Richtung 0–7 bei Wahl/Ablenkung, sonst 'tap'; t: Zeitstempel)
    function resolve(side, t){
      const c = cur; if (!c) return;
      const tr = c.tr;
      if (c.state === 'wait') {
        clearTimeout(c.timer);
        return after({ teil: tr.teil, art: 'Frühstart', ms: null, ok: false }, 'Die Aktion wird wiederholt.');
      }
      if (tr.teil === 3) return down3(t);
      const ms = t == null ? null : Math.max(0, Math.round(t - c.onset));
      let rec, msg;
      if (tr.teil === 1) { rec = { teil: 1, art: 'Grün', ms, ok: true }; msg = `${ms} ms`; }
      else {
        const ok = side === tr.dir;
        rec = { teil: tr.teil, art: (tr.teil === 4 ? (tr.gleich ? 'Gleiche Richtung, ' : `Außen ${RICHTUNG[tr.aussen ?? (tr.dir + 4) % 8]}, Mitte `) : 'Pfeil ') + RICHTUNG[tr.dir], gleich: tr.teil === 4 ? tr.gleich : undefined, ms, ok, gewaehlt: RICHTUNG[side] };
        msg = ok ? `${ms} ms` : `Richtig war: ${RICHTUNG[tr.dir]}`;
        // Im Pfeilfeld zeigen: gedrückte Taste grün/rot, bei einem Fehler zusätzlich die richtige grün
        const taste = k => $('choice').querySelector(`[data-side="${k}"]`);
        if (!ok) taste(side).classList.add('schlecht');
        taste(tr.dir).classList.add('gut');
      }
      after(rec, msg);
    }
    function input(side, e){
      if (V.current !== 'run' || !cur) return;
      const tr = cur.tr;
      if (cur.state === 'ready') { if (side === 'tap') { cur = null; next(); } return; }
      if (isChoice(tr) && side === 'tap') { if (cur.state === 'wait') resolve('tap', evT(e)); return; }  // Tippen auf Fläche zählt bei Pfeilen nur als Frühstart
      if (!isChoice(tr) && side !== 'tap') return;
      resolve(side, evT(e));
    }
    function release(e){ if (V.current === 'run' && cur && cur.state === 'live') up3(evT(e)); }
    function start(){
      run++; queue = plan(); idx = 0; done = 0; lastTeil = 0; trials = []; t0 = Date.now();
      V.show('run'); next();
    }
    function finish(){
      const sec = Math.round((Date.now() - t0) / 1000);
      const r = v => v == null ? null : Math.round(v);
      const T = (teil, f) => trials.filter(t => t.teil === teil && t.art !== 'Frühstart' && (!f || f(t)));
      const t1 = T(1).map(t => t.ms);
      const t2 = T(2, t => t.ok).map(t => t.ms);
      const fehl2 = T(2, t => !t.ok).length;
      const fruh = trials.filter(t => t.art === 'Frühstart').length;
      const per = Object.fromEntries(Object.keys(F3).map(f => { const l = T(3, t => t.farbe === f); return [f, { ok: l.filter(t => t.ok).length, n: l.length }]; }));
      const ok3 = T(3, t => t.ok).length, n3 = T(3).length;
      const mGruen = PT.median(T(3, t => t.farbe === 'gruen' && t.ok).map(t => t.ms));
      const mLos = PT.median(T(3, t => t.farbe === 'gelb' && t.ok && t.loslassenMs != null).map(t => t.loslassenMs));
      const t4g = T(4, t => t.gleich && t.ok).map(t => t.ms), t4u = T(4, t => t.gleich === false && t.ok).map(t => t.ms);
      const fehl4 = T(4, t => !t.ok).length;
      const m1 = PT.median(t1), m2 = PT.median(t2), m4g = PT.median(t4g), m4u = PT.median(t4u);
      const stoer = m4g != null && m4u != null ? Math.round(m4u - m4g) : null;
      // Reaktionswert: Mittel der Punkte aller gewerteten Aktionen, minus 2 je Frühstart
      const wertbar = trials.filter(t => t.art !== 'Frühstart');
      wertbar.forEach(t => { t.punkte = Math.round(punkte(t)); });
      const mean = l => l.length ? l.reduce((x, t) => x + t.punkte, 0) / l.length : 0;
      const wert = Math.round(PT.clamp(mean(wertbar) - 2 * fruh, 0, 100));
      const teilP = k => Math.round(mean(wertbar.filter(t => t.teil === k)));
      const [head, text] = band(wert);
      R = { wert, m1: r(m1), m2: r(m2), head, sec, ok3, n3 };
      $('ridx').textContent = wert;
      $('rhead').textContent = head; $('rtext').textContent = text;
      const notes = [];
      if (fruh >= 2) notes.push(`Du hattest ${fruh} Frühstarts (−${2 * fruh} Punkte). Warte auf den Reiz, statt den Zeitpunkt zu erraten.`);
      const rotFehl = per.rot.n - per.rot.ok;
      if (rotFehl >= 1) notes.push(`Bei Rot hast du ${rotFehl === 1 ? 'einmal' : rotFehl + '-mal'} getippt. Schnell sein ist gut, aber Bremsen gehört dazu.`);
      if (fehl4 >= 2) notes.push(`Im Ablenkungsteil hast du ${fehl4}-mal die falsche Richtung gewählt. Achte nur auf den mittleren Pfeil.`);
      $('rnote').textContent = notes.join(' '); $('rnote').hidden = !notes.length;
      const fehler = wertbar.filter(t => !t.ok).length;
      const kw = [['Richtige Aktionen', `${wertbar.length - fehler} von ${wertbar.length}`], ['Einfache Reaktion (Median)', m1 == null ? '–' : r(m1) + ' ms'],
        ['Bester Wert (einfach)', t1.length ? Math.min(...t1) + ' ms' : '–'], ['Wahlreaktion (Median)', m2 == null ? '–' : r(m2) + ' ms'], ['Fehler Wahlreaktion', `${fehl2} von ${N2}`],
        ['Farbregeln richtig', `${ok3} von ${n3}`], ['Loslassen nach „Stopp“', mLos == null ? '–' : r(mLos) + ' ms'],
        ['Fehler Ablenkung', `${fehl4} von ${N4}`], ['Frühstarts', String(fruh)], ['Dauer', PT.dur(sec)]];
      $('kv').innerHTML = PT.kv(kw);
      const balken = [
        { name: 'Einfache Reaktion', wert: teilP(1), text: `${teilP(1)} Punkte · ${m1 == null ? '–' : r(m1) + ' ms'}` },
        { name: 'Wahlreaktion', wert: teilP(2), text: `${teilP(2)} Punkte` + (m2 == null ? '' : ` · ${r(m2)} ms`) + (fehl2 ? ` · ${fehl2} Fehler` : '') },
        { name: 'Farbregeln', wert: teilP(3), text: `${teilP(3)} Punkte · ${ok3} von ${n3} richtig` },
        { name: 'Ablenkung', wert: teilP(4), text: `${teilP(4)} Punkte` + (fehl4 ? ` · ${fehl4} Fehler` : ' · keine Fehler') }];
      $('bars').innerHTML = PT.bars(balken);
      const regeln = Object.entries(FARBE).map(([k, f]) => ({ name: `${f.name}: ${f.regel}`, wert: per[k].n ? per[k].ok / per[k].n * 100 : 0, text: `${per[k].ok} von ${per[k].n}` }));
      $('rules').innerHTML = PT.bars(regeln) + '<p class="hint">Die Kreise waren absichtlich unterschiedlich groß. Gezählt hat nur die Farbe.</p>';
      const TN = { 1: 'Einfach', 2: 'Wahl', 3: 'Farbregeln', 4: 'Ablenkung' };
      const detail = t => t.teil === 3 && t.groesse ? `${t.art} · ${t.groesse} px` : t.gewaehlt && !t.ok ? `${t.art} · gewählt: ${t.gewaehlt}` : t.art;
      const zeit = t => (t.ms == null ? '–' : t.ms + ' ms') + (t.loslassenMs != null ? ` · los ${t.loslassenMs} ms` : '');
      const pk = t => t.punkte == null ? '–' : String(t.punkte);
      const rows = trials.map((t, k) => [k + 1, TN[t.teil], detail(t), zeit(t), pk(t), { html: t.ok ? '<span class="ok">✓</span>' : '<span class="no">✗</span>' }]);
      $('rows').innerHTML = PT.table(['#', 'Teil', 'Reiz', 'Zeit', 'Pkt.', ''], rows, ['n', '', '', 'n', 'n', '']);
      const saved = ctx.saveResult({ ansicht: $('result'), score: wert, headline: head,
        parts: [['Einfach', m1 == null ? '–' : r(m1) + ' ms'], ['Wahl', m2 == null ? '–' : r(m2) + ' ms'], ['Farbregeln', `${ok3}/${n3}`], ['Ablenkung', `${N4 - fehl4}/${N4}`]],
        details: { dauerSek: sec, wert, aktionen: wertbar.length, einfachMs: r(m1), wahlMs: r(m2), gruenMs: r(mGruen), loslassenMs: r(mLos), farbregeln: per, gleichMs: r(m4g), gegenMs: r(m4u), stoerMs: stoer, fehlerAblenkung: fehl4, fehlerWahl: fehl2, fruehstarts: fruh,
          kennwerte: kw,
          balken: balken.concat(regeln).map(b => Object.assign({}, b, { wert: Math.round(b.wert) })),
          tabelle: { kopf: ['Teil', 'Reiz', 'Zeit', 'Punkte', 'Ergebnis'], zeilen: trials.map(t => [TN[t.teil], detail(t), zeit(t), pk(t), t.ok ? '✓' : '✗']) } } });
      $('saved').textContent = PT.savedText(saved); $('saved').hidden = !PT.savedText(saved);
      V.show('result');
    }

    stage.addEventListener('pointerdown', e => { if (e.button > 0) return; e.preventDefault(); try { stage.setPointerCapture(e.pointerId); } catch (err) { /* egal */ } input('tap', e); });
    stage.addEventListener('pointerup', release);
    stage.addEventListener('pointercancel', release);
    stage.addEventListener('contextmenu', e => { if (V.current === 'run') e.preventDefault(); });
    $('choice').addEventListener('pointerdown', e => { const b = e.target.closest('[data-side]'); if (!b || e.button > 0) return; e.preventDefault(); input(+b.dataset.side, e); });
    // Tastatur: Pfeiltasten (auch zwei gleichzeitig für Diagonalen nicht nötig: Ziffernblock 1–9 bzw. Q/W/E/A/D/Y/Z/X/C)
    const KEYDIR = { ArrowUp: 0, ArrowRight: 2, ArrowDown: 4, ArrowLeft: 6, 8: 0, 9: 1, 6: 2, 3: 3, 2: 4, 1: 5, 4: 6, 7: 7, w: 0, e: 1, d: 2, c: 3, x: 4, y: 5, z: 5, a: 6, q: 7 };
    document.addEventListener('keydown', e => {
      if (V.current !== 'run' || !ctx.isActive() || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      const k = KEYDIR[e.key.length === 1 ? e.key.toLowerCase() : e.key];
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); input('tap', e); }
      else if (k != null) { e.preventDefault(); if (cur && isChoice(cur.tr) && cur.state !== 'ready') input(k, e); else input('tap', e); }
    });
    document.addEventListener('keyup', e => { if ((e.key === ' ' || e.key === 'Enter') && V.current === 'run') release(e); });
    panel.addEventListener('click', e => {
      const b = e.target.closest('[data-pt]'); if (!b) return;
      const a = b.dataset.pt;
      if (a === 'go' || a === 'again') start();
      else if (a === 'cancel') ctx.abbrechen(b, () => { run++; if (cur) clearTimeout(cur.timer); cur = null; V.show('intro'); });
      else if (a === 'copy' && R) PT.copy(ctx, `Reaktionstest: ${R.wert} von 100 Punkten (${R.head}) · einfach ${R.m1 ?? '–'} ms · Wahlreaktion ${R.m2 ?? '–'} ms · Farbregeln ${R.ok3}/${R.n3}`);
    });
    this._v = V;
    V.show('intro');
  },
  show(){ if (this._v) this._v.resume(); },
  hide(){ /* laufender Durchgang bleibt stehen; Timer prüfen selbst, ob der Test noch sichtbar ist */ }
});
})();
