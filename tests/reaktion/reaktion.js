/* ============================================================
   Prüfstand – Reaktionstest
   ------------------------------------------------------------
   Drei Teile:
   1. Einfache Reaktion (8×): Fläche wird nach zufälliger Wartezeit grün – sofort tippen.
   2. Wahlreaktion (12×): Pfeil nach links oder rechts – passende Seite drücken.
   3. Hemmung, Go/No-Go (20×): grüner Kreis = drücken, roter Kreis = nicht drücken.
   Zu frühes Drücken zählt als Frühstart; der Durchgang wird wiederholt.
   Zeiten über performance.now() bzw. event.timeStamp, Reizbeginn im requestAnimationFrame.
   ============================================================ */
(() => {
const N1 = 8, N2 = 12, N3 = 20, GO_WIN = 900;
const now = () => performance.now();
const evT = e => (e && e.timeStamp > 1e3 && e.timeStamp < now() + 50) ? e.timeStamp : now();
const ARROW = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d < 0 ? '<path d="M19 12H5M11 6l-6 6 6 6"/>' : '<path d="M5 12h14M13 6l6 6-6 6"/>'}</svg>`;
function band(ms){
  if (ms == null) return ['Nicht auswertbar', 'Es liegen zu wenige gültige Reaktionen vor.'];
  if (ms < 230) return ['Sehr schnelle Reaktion', 'Deine Reaktionszeit liegt deutlich unter dem üblichen Bereich. Das schaffen nur wenige.'];
  if (ms < 280) return ['Schnelle Reaktion', 'Du reagierst schneller als die meisten. Ein sehr guter Wert.'];
  if (ms < 340) return ['Durchschnittliche Reaktion', 'Deine Reaktionszeit liegt im typischen Bereich Erwachsener am Bildschirm.'];
  if (ms < 420) return ['Etwas langsamere Reaktion', 'Etwas langsamer als der Durchschnitt. Müdigkeit, Ablenkung und das Gerät spielen oft mit hinein.'];
  return ['Langsamere Reaktion', 'Deine Reaktionen waren diesmal recht langsam. Versuche es ausgeruht, am Computer mit Maus oder Tastatur noch einmal.'];
}

TestHub.define('reaktion', {
  mount(panel, ctx){
    panel.innerHTML = `
<div class="pt-intro" id="rt-intro">${PT.intro({
  titel: ctx.meta.titel,
  sub: 'Wie schnell reagierst du – und wie gut kannst du dich bremsen? Drei kurze Teile messen deine einfache Reaktionszeit, deine Wahlreaktion und deine Hemmung.',
  facts: [['3', 'Teile'], ['2 Min.', 'Dauer'], [String(N1 + N2 + N3), 'Durchgänge']],
  steps: [['Einfache Reaktion', 'Sobald die Fläche grün wird, so schnell wie möglich tippen.'], ['Wahlreaktion', 'Ein Pfeil zeigt nach links oder rechts – drücke die passende Seite.'], ['Hemmung', 'Grüner Kreis: drücken. Roter Kreis: nicht drücken.']],
  prep: ['Ruhige Umgebung, Benachrichtigungen aus', 'Am Computer: Leertaste und Pfeiltasten, am Handy: tippen', 'Nicht raten – wer zu früh drückt, muss den Durchgang wiederholen'],
  wie: ['Gemessen wird die Zeit vom Erscheinen des Reizes bis zu deinem Tastendruck oder Tippen, auf die Millisekunde genau. Als Hauptwert zählt der Median der einfachen Reaktion, also der mittlere Wert – einzelne Ausreißer verfälschen ihn kaum.',
    'Bildschirm, Touchscreen und Browser fügen meist 20 bis 80 Millisekunden hinzu. Ergebnisse vom Handy sind deshalb oft etwas langsamer als am Computer mit Tastatur.'],
  fuss: 'Selbsttest zur Unterhaltung, keine medizinische oder verkehrspsychologische Untersuchung.'
})}</div>
<div id="rt-run" hidden>
  <div class="pt-top"><span id="rt-count"></span><button type="button" class="linkbtn" data-pt="cancel">Abbrechen</button></div>
  <div class="pt-progress"><i id="rt-bar"></i></div>
  <p class="pt-phase" id="rt-phase"></p>
  <p class="pt-q" id="rt-task"></p>
  <div class="rt-stage" id="rt-stage" role="button" tabindex="0" aria-live="assertive"><div class="rt-stim" id="rt-stim"></div><p class="rt-label" id="rt-label"></p></div>
  <div class="rt-choice" id="rt-choice" hidden><button type="button" class="rt-side" data-side="-1" aria-label="Links">${ARROW(-1)}<span>Links</span></button><button type="button" class="rt-side" data-side="1" aria-label="Rechts">${ARROW(1)}<span>Rechts</span></button></div>
  <p class="pt-msg" id="rt-msg"></p>
</div>
<div class="pt-result" id="rt-result" hidden>
  <div class="card pt-score">
    <div class="pt-idx"><span id="rt-ridx">0</span><small>ms</small></div><p class="pt-idx-l">Deine Reaktionszeit (Median, einfache Reaktion)</p>
    <p class="pt-head" id="rt-rhead"></p><p class="pt-text" id="rt-rtext"></p>
    <p class="warnbox" id="rt-rnote" hidden></p>
  </div>
  <div id="rt-kv"></div>
  <div class="card"><p class="card-title">Einordnung</p><div id="rt-bars"></div><p class="hint">Je länger der Balken, desto besser. Verglichen mit typischen Werten Erwachsener am Bildschirm.</p></div>
  <div class="btn-row"><button type="button" class="btn" data-pt="again">Nochmal testen</button><button type="button" class="btn secondary" data-pt="copy">Ergebnis kopieren</button></div>
  <p class="hint" id="rt-saved"></p>
  <details class="info" style="margin-top:14px"><summary>Alle Durchgänge ansehen</summary><div id="rt-rows"></div></details>
</div>`;
    const $ = id => panel.querySelector('#rt-' + id);
    const V = PT.views(panel, ctx, { intro: $('intro'), run: $('run'), result: $('result') });
    const stage = $('stage'), stim = $('stim'), label = $('label');
    let run = 0, t0 = 0, trials = [], cur = null, R = null;
    const TOTAL = N1 + N2 + N3;

    // Plan der Durchgänge
    function plan(){
      const p = [];
      for (let k = 0; k < N1; k++) p.push({ teil: 1 });
      const dirs = PT.shuffle([...Array(N2 / 2).fill(-1), ...Array(N2 / 2).fill(1)]);
      dirs.forEach(d => p.push({ teil: 2, dir: d }));
      let gos = PT.shuffle([...Array(15).fill(true), ...Array(N3 - 15).fill(false)]);
      if (!gos[0]) gos = [true, ...gos.filter((x, i) => i !== gos.indexOf(true))];   // erster Reiz immer „drücken“
      gos.forEach(g => p.push({ teil: 3, go: g }));
      return p;
    }
    const PH = { 1: ['Teil 1 von 3 · Einfache Reaktion', 'Tippe, sobald die Fläche grün wird.'], 2: ['Teil 2 von 3 · Wahlreaktion', 'Drücke die Seite, in die der Pfeil zeigt.'], 3: ['Teil 3 von 3 · Hemmung', 'Grün: drücken. Rot: nicht drücken.'] };
    let queue = [], idx = 0, done = 0;

    function setStage(state, text){ stage.dataset.s = state; label.textContent = text || ''; }
    function next(){
      if (idx >= queue.length) return finish();
      const tr = queue[idx], my = run;
      $('count').textContent = `Durchgang ${Math.min(done + 1, TOTAL)} von ${TOTAL}`;
      $('bar').style.width = (done / TOTAL * 100) + '%';
      $('phase').textContent = PH[tr.teil][0]; $('task').textContent = PH[tr.teil][1];
      $('choice').hidden = tr.teil !== 2;
      stim.innerHTML = ''; stim.className = 'rt-stim';
      cur = { tr, state: 'wait', onset: 0 };
      setStage('wait', tr.teil === 1 ? 'Warte auf Grün …' : '+');
      const delay = tr.teil === 1 ? 1300 + Math.random() * 2400 : 700 + Math.random() * 1300;
      cur.timer = setTimeout(() => {
        if (my !== run || !cur || cur.state !== 'wait') return;
        requestAnimationFrame(() => {
          if (my !== run || !cur || cur.state !== 'wait') return;
          if (tr.teil === 1) setStage('go', 'Jetzt!');
          else if (tr.teil === 2) { setStage('stim', ''); stim.innerHTML = ARROW(tr.dir); stim.className = 'rt-stim arrow'; }
          else { setStage('stim', ''); stim.className = 'rt-stim dot ' + (tr.go ? 'go' : 'stop'); }
          cur.state = 'live'; cur.onset = now();
          if (tr.teil === 3) cur.timer = setTimeout(() => { if (my === run && cur && cur.state === 'live') resolve(null, null); }, GO_WIN);
        });
      }, delay);
    }
    // Antwort (side: -1/1 bei Wahlreaktion, sonst 0; t: Zeitstempel) oder null = keine Antwort (nur Teil 3)
    function resolve(side, t){
      const c = cur; if (!c) return;
      clearTimeout(c.timer);
      const tr = c.tr, my = run;
      let rec, msg, again = false;
      if (c.state === 'wait') {
        if (side === null) return;
        rec = { teil: tr.teil, art: 'Frühstart', ms: null, ok: false }; msg = 'Zu früh! Der Durchgang wird wiederholt.'; again = true;
        setStage('early', 'Zu früh');
      } else {
        const ms = t == null ? null : Math.max(0, Math.round(t - c.onset));
        if (tr.teil === 1) { rec = { teil: 1, art: 'Grün', ms, ok: true }; msg = `${ms} ms`; }
        else if (tr.teil === 2) { const ok = side === tr.dir; rec = { teil: 2, art: tr.dir < 0 ? 'Pfeil links' : 'Pfeil rechts', ms, ok }; msg = ok ? `${ms} ms` : `Falsche Seite (${ms} ms)`; }
        else {
          if (tr.go) { const ok = side !== null; rec = { teil: 3, art: 'Grün (drücken)', ms: ok ? ms : null, ok }; msg = ok ? `${ms} ms` : 'Zu langsam – bei Grün drücken.'; }
          else { const ok = side === null; rec = { teil: 3, art: 'Rot (nicht drücken)', ms: ok ? null : ms, ok }; msg = ok ? 'Gut gebremst.' : 'Bei Rot nicht drücken.'; }
        }
        setStage(rec.ok ? 'done' : 'miss', tr.teil === 1 ? msg : '');
      }
      trials.push(rec);
      cur = null;
      $('msg').textContent = msg;
      if (again) queue.splice(idx + 1, 0, Object.assign({}, tr)); else done++;
      idx++;
      setTimeout(() => { if (my === run && V.current === 'run') { $('msg').textContent = ''; next(); } }, again ? 1300 : tr.teil === 1 ? 900 : 650);
    }
    function input(side, e){
      if (V.current !== 'run' || !cur) return;
      const tr = cur.tr;
      if (tr.teil === 2 && side === 0) { if (cur.state === 'wait') resolve(0, evT(e)); return; }  // Tippen auf Fläche zählt bei Wahl nur als Frühstart
      resolve(tr.teil === 2 ? side : 0, evT(e));
    }
    function start(){
      run++; queue = plan(); idx = 0; done = 0; trials = []; t0 = Date.now();
      V.show('run'); next();
    }
    function finish(){
      const sec = Math.round((Date.now() - t0) / 1000);
      const t1 = trials.filter(t => t.teil === 1 && t.ms != null).map(t => t.ms);
      const t2 = trials.filter(t => t.teil === 2 && t.ok).map(t => t.ms);
      const t3 = trials.filter(t => t.teil === 3 && t.art.startsWith('Grün') && t.ok).map(t => t.ms);
      const fehl2 = trials.filter(t => t.teil === 2 && t.ms != null && !t.ok).length;
      const fa = trials.filter(t => t.teil === 3 && t.art.startsWith('Rot') && !t.ok).length, nRot = trials.filter(t => t.teil === 3 && t.art.startsWith('Rot')).length;
      const miss = trials.filter(t => t.teil === 3 && t.art.startsWith('Grün') && !t.ok).length;
      const fruh = trials.filter(t => t.art === 'Frühstart').length;
      const m1 = PT.median(t1), m2 = PT.median(t2), m3 = PT.median(t3);
      const r = v => v == null ? null : Math.round(v);
      const [head, text] = band(m1);
      const sc = (v, best, worst) => v == null ? 0 : PT.clamp((worst - v) / (worst - best) * 100, 0, 100);
      const hem = nRot ? Math.round((1 - fa / nRot) * 100) : null;
      R = { m1: r(m1), m2: r(m2), m3: r(m3), head, sec, fa, nRot };
      $('ridx').textContent = m1 == null ? '–' : r(m1);
      $('rhead').textContent = head; $('rtext').textContent = text;
      const notes = [];
      if (fruh >= 3) notes.push(`Du hattest ${fruh} Frühstarts. Warte auf den Reiz, statt den Zeitpunkt zu erraten.`);
      if (fa >= 2) notes.push(`Bei Rot hast du ${fa}-mal gedrückt. Schnell sein ist gut, aber die Hemmung gehört dazu.`);
      $('rnote').textContent = notes.join(' '); $('rnote').hidden = !notes.length;
      $('kv').innerHTML = PT.kv([['Einfache Reaktion', m1 == null ? '–' : r(m1) + ' ms'], ['Wahlreaktion', m2 == null ? '–' : r(m2) + ' ms'], ['Fehler Wahlreaktion', `${fehl2} von ${N2}`], ['Bei Rot gebremst', `${nRot - fa} von ${nRot}`], ['Reaktion bei Grün (Teil 3)', m3 == null ? '–' : r(m3) + ' ms'], ['Frühstarts', String(fruh)]]);
      const balken = [
        { name: 'Einfache Reaktion', wert: sc(m1, 200, 450), text: m1 == null ? '–' : r(m1) + ' ms' },
        { name: 'Wahlreaktion', wert: sc(m2, 300, 650) * (1 - fehl2 / N2), text: (m2 == null ? '–' : r(m2) + ' ms') + (fehl2 ? `, ${fehl2} Fehler` : '') },
        { name: 'Hemmung', wert: hem ?? 0, text: `${nRot - fa} von ${nRot} gebremst` }];
      $('bars').innerHTML = PT.bars(balken);
      const TN = { 1: 'Einfach', 2: 'Wahl', 3: 'Hemmung' };
      const rows = trials.map((t, k) => [k + 1, TN[t.teil], t.art, t.ms == null ? '–' : t.ms + ' ms', { html: t.ok ? '<span class="ok">✓</span>' : '<span class="no">✗</span>' }]);
      $('rows').innerHTML = PT.table(['#', 'Teil', 'Reiz', 'Zeit', ''], rows, ['n', '', '', 'n', '']);
      const saved = m1 != null && ctx.saveResult({ score: r(m1), unit: 'ms', display: String(r(m1)), headline: head,
        parts: [['Einfach', r(m1) + ' ms'], ['Wahl', m2 == null ? '–' : r(m2) + ' ms'], ['Hemmung', `${nRot - fa}/${nRot}`]],
        details: { dauerSek: sec, einfachMs: r(m1), wahlMs: r(m2), goMs: r(m3), fehlerWahl: fehl2, fehlalarme: fa, auslasser: miss, fruehstarts: fruh,
          kennwerte: [['Einfache Reaktion', r(m1) + ' ms'], ['Wahlreaktion', m2 == null ? '–' : r(m2) + ' ms'], ['Fehler Wahlreaktion', `${fehl2}/${N2}`], ['Bei Rot gebremst', `${nRot - fa}/${nRot}`], ['Verpasst bei Grün', String(miss)], ['Frühstarts', String(fruh)], ['Bester Wert', t1.length ? Math.min(...t1) + ' ms' : '–']],
          balken: balken.map(b => Object.assign({}, b, { wert: Math.round(b.wert) })),
          tabelle: { kopf: ['Teil', 'Reiz', 'Zeit', 'Ergebnis'], zeilen: trials.map(t => [TN[t.teil], t.art, t.ms == null ? '–' : t.ms + ' ms', t.ok ? '✓' : '✗']) } } });
      $('saved').textContent = PT.savedText(saved); $('saved').hidden = !PT.savedText(saved);
      V.show('result');
    }

    stage.addEventListener('pointerdown', e => { if (e.button > 0) return; e.preventDefault(); input(0, e); });
    $('choice').addEventListener('pointerdown', e => { const b = e.target.closest('[data-side]'); if (!b || e.button > 0) return; e.preventDefault(); input(+b.dataset.side, e); });
    document.addEventListener('keydown', e => {
      if (V.current !== 'run' || !ctx.isActive() || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (cur && cur.tr.teil !== 2) input(0, e); else if (cur && cur.state === 'wait') input(0, e); }
      else if (e.key === 'ArrowLeft' || e.key === 'f' || e.key === 'F') { e.preventDefault(); input(cur && cur.tr.teil === 2 ? -1 : 0, e); }
      else if (e.key === 'ArrowRight' || e.key === 'j' || e.key === 'J') { e.preventDefault(); input(cur && cur.tr.teil === 2 ? 1 : 0, e); }
    });
    panel.addEventListener('click', e => {
      const b = e.target.closest('[data-pt]'); if (!b) return;
      const a = b.dataset.pt;
      if (a === 'go' || a === 'again') start();
      else if (a === 'cancel') { run++; if (cur) clearTimeout(cur.timer); cur = null; V.show('intro'); ctx.toast('Test abgebrochen.', { id: 'rt-cancel', timeout: 2500 }); }
      else if (a === 'copy' && R) PT.copy(ctx, `Reaktionstest: ${R.m1} ms einfach · ${R.m2 ?? '–'} ms Wahlreaktion · ${R.nRot - R.fa}/${R.nRot} bei Rot gebremst · ${R.head}`);
    });
    this._v = V;
    V.show('intro');
  },
  show(){ if (this._v) this._v.resume(); },
  hide(){ /* laufender Durchgang bleibt stehen; Timer prüfen selbst, ob der Test noch sichtbar ist */ }
});
})();
