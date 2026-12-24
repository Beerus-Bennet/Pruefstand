/* ============================================================
   Prüfstand – Hörtest
   ------------------------------------------------------------
   Erzeugt alle Töne live im Browser (Web Audio), nur mit Kopfhörern sinnvoll.
   1. Einstellen: Lautstärke mit einem 1-kHz-Ton einstellen, dann prüfen, ob links und rechts stimmen.
   2. Hörschwelle je Ohr bei 1, 2, 4, 8 kHz, 0,5 kHz und erneut 1 kHz (Kontrolle):
      ein pulsierender Ton wird stetig leiser (7 dB/s ab −30 dBFS); man drückt, sobald er weg ist.
   3. Obere Hörgrenze: ein Ton gleitet von 8 auf 20 kHz; man drückt, sobald er nicht mehr zu hören ist (2×).
   4. Tonhöhen unterscheiden: zwei kurze Töne, war der zweite höher oder tiefer? Der Abstand wird nach
      zwei richtigen Antworten kleiner und nach einer falschen größer (12 Durchgänge); Ergebnis ist der
      kleinste sicher erkannte Unterschied in Prozent. Fließt nicht in den Hörwert ein.
   Pegel sind relativ (dBFS), weil Gerät und Kopfhörer unbekannt sind. Ausgewertet werden daher
   Unterschiede: zwischen den Ohren, zwischen tiefen und hohen Tönen und die obere Hörgrenze.
   ============================================================ */
(() => {
const START_DB = -30, FLOOR_DB = -100, RATE = 7, SWEEP_DB = -24, SWEEP_F0 = 8000, SWEEP_F1 = 20000, SWEEP_SEK = 24;
const FREQS = [1000, 2000, 4000, 8000, 500];
const N_PITCH = 12, PITCH_START = 6;   // Durchgänge und Startabstand in Prozent
// typische Hörschwelle je Frequenz relativ zu 1 kHz (nach Bezugsschwellen für Kopfhörer, gerundet)
const OFF = { 500: 4.5, 1000: 0, 2000: 2, 4000: 2.5, 8000: 6 };
const EAR = { '-1': 'Linkes Ohr', '1': 'Rechtes Ohr', '0': 'Beide Ohren' };
const khz = f => PT.num(f / 1000, f % 1000 ? 1 : 0) + ' kHz';
const dbA = db => Math.pow(10, db / 20);

let AC = null;
function audio(){
  if (!AC) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; AC = new C(); }
  if (AC.state === 'suspended') AC.resume();
  return AC;
}
// Ton erzeugen. ear: -1 links, 1 rechts, 0 beide. rate: dB pro Sekunde leiser (0 = gleich laut). sweep: [f0, f1, Sekunden]
function tone({ freq, ear = 0, db = START_DB, rate = 0, floor = FLOOR_DB, pulse = true, sweep = null, maxSek = 60 }){
  const ac = audio(); if (!ac) return null;
  const t = ac.currentTime + 0.05;
  const osc = ac.createOscillator(), env = ac.createGain(), lvl = ac.createGain(), mer = ac.createChannelMerger(2);
  osc.type = 'sine';
  if (sweep) { osc.frequency.setValueAtTime(sweep[0], t); osc.frequency.exponentialRampToValueAtTime(sweep[1], t + sweep[2]); }
  else osc.frequency.setValueAtTime(freq, t);
  const span = rate ? (db - floor) / rate : maxSek;
  lvl.gain.setValueAtTime(dbA(db), t);
  if (rate) lvl.gain.exponentialRampToValueAtTime(dbA(floor), t + span);
  env.gain.setValueAtTime(0, t);
  if (pulse) for (let p = t; p < t + span + 1; p += 0.5) { env.gain.setValueAtTime(0, p); env.gain.linearRampToValueAtTime(1, p + 0.025); env.gain.setValueAtTime(1, p + 0.3); env.gain.linearRampToValueAtTime(0, p + 0.325); }
  else env.gain.linearRampToValueAtTime(1, t + 0.08);
  osc.connect(env); env.connect(lvl);
  if (ear <= 0) lvl.connect(mer, 0, 0);
  if (ear >= 0) lvl.connect(mer, 0, 1);
  mer.connect(ac.destination);
  osc.start(t);
  let stopped = false;
  return {
    t0: t, span,
    elapsed: () => Math.max(0, ac.currentTime - t),
    level(){ return rate ? Math.max(floor, db - rate * this.elapsed()) : db; },
    freq(){ if (!sweep) return freq; const e = Math.min(1, this.elapsed() / sweep[2]); return sweep[0] * Math.pow(sweep[1] / sweep[0], e); },
    stop(){
      if (stopped) return; stopped = true;
      const n = ac.currentTime;
      try { env.gain.cancelScheduledValues(n); env.gain.setValueAtTime(env.gain.value, n); env.gain.linearRampToValueAtTime(0, n + 0.03); osc.stop(n + 0.05); } catch (e) {}
      setTimeout(() => { try { mer.disconnect(); } catch (e) {} }, 200);
    }
  };
}

function pitchHint(p){
  if (p == null) return 'nicht gemessen';
  if (p <= 0.6) return 'sehr fein';
  if (p <= 1.5) return 'fein';
  if (p <= 3) return 'üblicher Bereich';
  return 'eher grob';
}
function ageHint(f){
  if (f >= 17000) return 'typisch für junge Menschen unter etwa 25 Jahren';
  if (f >= 16000) return 'typisch bis etwa 30 Jahre';
  if (f >= 15000) return 'typisch bis etwa 40 Jahre';
  if (f >= 14000) return 'typisch bis etwa 45 Jahre';
  if (f >= 12000) return 'typisch bis etwa 50 Jahre';
  if (f >= 10000) return 'typisch bis etwa 60 Jahre';
  return 'typisch für Menschen über 60 Jahre – oder Kopfhörer, die hohe Töne kaum wiedergeben';
}

function chart(L, Rr){
  // L, Rr: { freq: relative Schwelle in dB (0 = bester Wert, größer = schlechter) }
  const fs = [500, 1000, 2000, 4000, 8000], W = 340, H = 210, x0 = 42, x1 = W - 14, y0 = 22, y1 = H - 30, maxDb = 60;
  const X = i => x0 + (x1 - x0) * i / (fs.length - 1), Y = d => y0 + (y1 - y0) * Math.min(maxDb, Math.max(0, d)) / maxDb;
  const grid = [0, 10, 20, 30, 40, 50, 60].map(d => `<line x1="${x0}" x2="${x1}" y1="${Y(d)}" y2="${Y(d)}" class="hr-grid"/><text x="${x0 - 8}" y="${Y(d) + 4}" text-anchor="end" class="hr-ax">${d}</text>`).join('');
  const xs = fs.map((f, i) => `<text x="${X(i)}" y="${H - 10}" text-anchor="middle" class="hr-ax">${f < 1000 ? '0,5' : f / 1000}k</text>`).join('');
  const line = (o, cls, mark) => { const pts = fs.map((f, i) => o[f] == null ? null : [X(i), Y(o[f])]).filter(Boolean);
    return `<polyline points="${pts.map(p => p.join(',')).join(' ')}" class="hr-line ${cls}"/>` + pts.map(([x, y]) => mark === 'o' ? `<circle cx="${x}" cy="${y}" r="5.5" class="hr-mk ${cls}"/>` : `<path d="M${x - 5} ${y - 5}l10 10M${x + 5} ${y - 5}l-10 10" class="hr-mk ${cls}"/>`).join(''); };
  return `<svg viewBox="0 0 ${W} ${H}" class="hr-chart" role="img" aria-label="Hörkurve beider Ohren">
    <text x="${x0}" y="12" class="hr-ax">dB schlechter als dein bester Wert</text>${grid}${xs}${line(Rr, 'r', 'o')}${line(L, 'l', 'x')}</svg>
    <div class="hr-legend"><span><i class="r"></i>Rechtes Ohr</span><span><i class="l"></i>Linkes Ohr</span><span style="margin-left:auto">Frequenz in Hz</span></div>`;
}

TestHub.define('hoeren', {
  mount(panel, ctx){
    const ok = !!(window.AudioContext || window.webkitAudioContext);
    panel.innerHTML = `
<div class="pt-intro" id="hr-intro">${PT.intro({
  titel: ctx.meta.titel,
  sub: 'Wie gut hörst du hohe und tiefe Töne – hören beide Ohren gleich, und wie fein unterscheidest du Tonhöhen? Der Test misst deine Hörschwelle bei fünf Tonhöhen je Ohr, deine obere Hörgrenze und dein Gehör für Tonhöhen.',
  vorher: ok ? '' : '<p class="warnbox">Dein Browser kann keine Töne erzeugen. Bitte nutze einen aktuellen Browser wie Chrome, Firefox, Safari oder Edge.</p>',
  facts: [['4', 'Teile'], ['6 Min.', 'Dauer'], ['26', 'Messungen']],
  steps: [['Einstellen', 'Lautstärke einstellen und prüfen, ob links und rechts stimmen.'], ['Hörschwelle', 'Ein Ton wird immer leiser. Drücke, sobald du ihn nicht mehr hörst.'], ['Hörgrenze', 'Ein Ton wird immer höher. Drücke, sobald er verschwindet.'], ['Tonhöhen', 'Zwei kurze Töne: War der zweite höher oder tiefer?']],
  prep: ['Kopfhörer aufsetzen – ohne Kopfhörer ist der Test nicht aussagekräftig', 'Ruhiger Raum, Geräuschunterdrückung und Klangverbesserer aus', 'Am iPhone: Stummschalter aus, sonst bleibt es still', 'Zu Beginn leise einstellen – bei Unbehagen sofort abbrechen'],
  wie: ['Die Töne werden live auf deinem Gerät erzeugt. Für die Hörschwelle wird ein pulsierender Ton gleichmäßig leiser, bis du ihn nicht mehr hörst. So entsteht für jedes Ohr eine Hörkurve von 500 bis 8000 Hertz.',
    'Weil Gerät und Kopfhörer unbekannt sind, kann der Test keine absoluten Werte in Dezibel Hörverlust angeben. Er vergleicht deshalb: deine Ohren miteinander, hohe mit tiefen Tönen und die höchste Frequenz, die du noch hörst. Die obere Hörgrenze sinkt mit dem Alter ganz natürlich.',
    'Die Messung bei 1000 Hertz wird am Ende wiederholt; weichen beide stark voneinander ab, ist das Ergebnis unsicher.',
    'Zum Schluss hörst du jeweils zwei kurze Töne. Der Unterschied wird kleiner, solange du richtig liegst. So ergibt sich, ab wie viel Prozent Tonhöhenunterschied du sicher hörst – ungeübte Erwachsene meist bei 1 bis 3 %, geübte Musiker deutlich darunter.'],
  fuss: 'Selbsttest zur Orientierung, kein Hörtest beim HNO-Arzt oder Hörakustiker.'
})}</div>
<div id="hr-run" hidden>
  <div class="pt-top"><span id="hr-count"></span><button type="button" class="ab-btn" data-pt="cancel">Abbrechen</button></div>
  <div class="pt-progress"><i id="hr-bar"></i></div>
  <p class="pt-phase" id="hr-phase"></p>
  <p class="pt-q" id="hr-task"></p>
  <div class="hr-stage" id="hr-stage"><div class="hr-ears"><span class="hr-ear" id="hr-el">L</span><div class="hr-wave" id="hr-wave"><i></i><i></i><i></i><i></i><i></i></div><span class="hr-ear" id="hr-er">R</span></div><p class="hr-info" id="hr-info"></p></div>
  <div class="hr-btns" id="hr-btns"></div>
  <p class="pt-msg" id="hr-msg"></p>
</div>
<div class="pt-result" id="hr-result" hidden>
  <div class="card pt-score">
    <div class="pt-idx"><span id="hr-ridx">0</span><small>von 100</small></div><p class="pt-idx-l">Dein Hörwert</p>
    <p class="pt-head" id="hr-rhead"></p><p class="pt-text" id="hr-rtext"></p>
    <p class="warnbox" id="hr-rnote" hidden></p>
  </div>
  <div id="hr-kv"></div>
  <div class="card" id="hr-pcard"><p class="card-title">Tonhöhen unterscheiden</p><div id="hr-pitch"></div></div>
  <div class="card"><p class="card-title">Deine Hörkurve</p><div id="hr-chart"></div><p class="hint">Oben: so gut wie dein bester Wert. Je weiter unten ein Punkt liegt, desto lauter musste der Ton sein. Abweichungen bis etwa 10 dB sind normal.</p></div>
  <div class="btn-row"><button type="button" class="btn" data-pt="again">Nochmal testen</button><button type="button" class="btn secondary" data-pt="copy">Ergebnis kopieren</button></div>
  <p class="hint" id="hr-saved"></p>
  <details class="info" style="margin-top:14px"><summary>Alle Messungen ansehen</summary><div id="hr-rows"></div></details>
  <p class="hint">Orientierung, keine Diagnose. Bei Hörproblemen, Ohrgeräuschen oder auffälligem Ergebnis: Hörtest beim HNO-Arzt oder Hörakustiker.</p>
</div>`;
    const $ = id => panel.querySelector('#hr-' + id);
    const V = PT.views(panel, ctx, { intro: $('intro'), run: $('run'), result: $('result') });
    let run = 0, t0 = 0, cur = null, wake = null, R = null, meas = [], sides = [], pitch = [];
    const alive = my => my === run && V.current === 'run';
    const sleep = async (ms, my) => { await PT.wait(ms); if (!alive(my)) throw new Error('abbruch'); };
    const TOTAL = 3 + FREQS.length * 2 + 2 + 2 + N_PITCH;
    let step = 0;
    function head(phase, task){ step++; $('count').textContent = `Schritt ${Math.min(step, TOTAL)} von ${TOTAL}`; $('bar').style.width = ((step - 1) / TOTAL * 100) + '%'; $('phase').textContent = phase; $('task').textContent = task; $('msg').textContent = ''; }
    function playing(on, ear = 0){ $('stage').classList.toggle('on', !!on); $('el').classList.toggle('on', !!on && ear <= 0); $('er').classList.toggle('on', !!on && ear >= 0); }
    // Knöpfe zeigen und auf einen warten: [[wert, text, klasse], …]
    function ask(btns, my){
      $('btns').innerHTML = btns.map(([v, t, c]) => `<button type="button" class="btn ${c || 'secondary'}" data-v="${PT.esc(v)}">${PT.esc(t)}</button>`).join('');
      return new Promise((res, rej) => { wake = v => { wake = null; $('btns').innerHTML = ''; alive(my) ? res(v) : rej(new Error('abbruch')); }; });
    }
    function stopTone(){ if (cur) { cur.stop(); cur = null; } playing(false); }

    async function setup(my){
      head('Teil 1 von 4 · Einstellen', 'Setze die Kopfhörer auf. Stelle die Lautstärke deines Geräts so ein, dass du den Ton deutlich, aber angenehm leise hörst.');
      $('info').textContent = '1000 Hz · beide Ohren';
      cur = tone({ freq: 1000, ear: 0, db: START_DB, maxSek: 120 }); playing(true, 0);
      await ask([['ok', 'Lautstärke passt', ' '], ['none', 'Ich höre nichts']], my).then(async v => {
        stopTone();
        if (v === 'none') { $('msg').textContent = 'Erhöhe die Lautstärke und prüfe Stummschalter und Bluetooth-Verbindung.'; await sleep(400, my); step--; return setup(my); }
      });
      for (const ear of PT.shuffle([-1, 1])) {
        head('Teil 1 von 4 · Seiten prüfen', 'Auf welcher Seite hörst du den Ton?');
        $('info').textContent = '1000 Hz';
        cur = tone({ freq: 1000, ear, db: START_DB, maxSek: 60 }); playing(true, 0);
        const v = await ask([['-1', 'Links'], ['1', 'Rechts'], ['0', 'Beide gleich']], my);
        stopTone();
        sides.push({ ear, antwort: +v, ok: +v === ear });
        if (+v !== ear) { $('msg').textContent = +v === 0 ? 'Der Ton sollte nur auf einer Seite zu hören sein. Prüfe, ob „Mono-Audio“ in den Bedienungshilfen aus ist.' : 'Die Seiten scheinen vertauscht. Prüfe, ob die Kopfhörer richtig herum sitzen.'; await sleep(2600, my); }
        else { $('msg').textContent = 'Richtig.'; await sleep(500, my); }
      }
    }
    async function threshold(ear, freq, my, idx){
      head('Teil 2 von 4 · Hörschwelle', 'Der Ton wird immer leiser. Drücke, sobald du ihn nicht mehr hörst.');
      $('info').textContent = `${EAR[ear]} · ${PT.num(freq)} Hz`;
      $('btns').innerHTML = ''; await sleep(600 + Math.random() * 900, my);
      cur = tone({ freq, ear, db: START_DB, rate: RATE }); playing(true, ear);
      const h = cur;
      const v = await Promise.race([ask([['gone', 'Ton ist weg', ' ']], my), PT.wait(h.span * 1000 + 300).then(() => 'floor')]);
      const sec = h.elapsed(), lvl = v === 'floor' ? FLOOR_DB : h.level();
      stopTone(); if (wake) wake = null; $('btns').innerHTML = '';
      if (!alive(my)) throw new Error('abbruch');
      const m = { ear, freq, sek: Math.round(sec * 10) / 10, db: Math.round(lvl * 10) / 10, sofort: v !== 'floor' && sec < 0.6, boden: v === 'floor', wiederholung: idx > 0 };
      meas.push(m);
      $('msg').textContent = m.sofort ? 'Sehr schnell gedrückt – war der Ton überhaupt hörbar?' : '';
      await sleep(m.sofort ? 1400 : 350, my);
    }
    async function sweep(k, my){
      head('Teil 3 von 4 · Obere Hörgrenze', 'Der Ton wird immer höher. Drücke, sobald du ihn nicht mehr hörst.');
      $('info').textContent = `Beide Ohren · Durchgang ${k} von 2`;
      $('btns').innerHTML = ''; await sleep(800, my);
      cur = tone({ freq: SWEEP_F0, ear: 0, db: SWEEP_DB, pulse: false, sweep: [SWEEP_F0, SWEEP_F1, SWEEP_SEK], maxSek: SWEEP_SEK + 1 }); playing(true, 0);
      const h = cur;
      const tick = setInterval(() => { if (cur === h) $('info').textContent = `Beide Ohren · ${khz(Math.round(h.freq() / 100) * 100)}`; }, 120);
      const v = await Promise.race([ask([['gone', 'Nicht mehr hörbar', ' ']], my), PT.wait(SWEEP_SEK * 1000 + 300).then(() => 'end')]).finally(() => clearInterval(tick));
      const f = v === 'end' ? SWEEP_F1 : h.freq();
      const sek = h.elapsed();
      stopTone(); if (wake) wake = null; $('btns').innerHTML = '';
      if (!alive(my)) throw new Error('abbruch');
      $('msg').textContent = `Hörgrenze bei etwa ${khz(Math.round(f / 100) * 100)}`;
      await sleep(1100, my);
      return { f: Math.round(f), sek: Math.round(sek * 10) / 10, sofort: v !== 'end' && sek < 1 };
    }
    // ---- Teil 4: Tonhöhen unterscheiden (2-runter-1-hoch-Treppe, Abstand in Prozent)
    async function pitchPart(my){
      let d = PITCH_START, streak = 0;
      for (let k = 1; k <= N_PITCH; k++) {
        head('Teil 4 von 4 · Tonhöhen unterscheiden', 'Du hörst zwei kurze Töne. War der zweite höher oder tiefer als der erste?');
        $('info').textContent = `Durchgang ${k} von ${N_PITCH}`;
        $('btns').innerHTML = ''; await sleep(700, my);
        const base = 700 + Math.random() * 600, up = Math.random() < 0.5, f2 = base * (up ? 1 + d / 100 : 1 / (1 + d / 100));
        for (const f of [base, f2]) {
          cur = tone({ freq: f, ear: 0, db: START_DB + 6, pulse: false, maxSek: 2 }); playing(true, 0);
          await sleep(450, my); stopTone(); await sleep(350, my);
        }
        const tA = Date.now();
        const v = await ask([['up', 'Höher', ' '], ['down', 'Tiefer', ' ']], my);
        const ok = (v === 'up') === up;
        pitch.push({ d: Math.round(d * 100) / 100, up, ok, base: Math.round(base), sek: Math.round((Date.now() - tA) / 100) / 10 });
        $('msg').textContent = ok ? 'Richtig.' : 'Leider nicht.';
        if (ok) { if (++streak >= 2) { d = Math.max(0.1, d * 0.7); streak = 0; } } else { d = Math.min(30, d * 1.5); streak = 0; }
        await sleep(500, my);
      }
    }
    async function start(){
      if (!audio()) { ctx.toast('Dein Browser kann keine Töne erzeugen.', { type: 'error', id: 'hr-err' }); return; }
      const my = ++run; t0 = Date.now(); meas = []; sides = []; pitch = []; step = 0;
      V.show('run');
      try {
        await setup(my);
        for (const ear of PT.shuffle([-1, 1])) {
          for (const f of FREQS) await threshold(ear, f, my, 0);
          await threshold(ear, 1000, my, 1);
        }
        const s1 = await sweep(1, my), s2 = await sweep(2, my);
        await pitchPart(my);
        finish([s1, s2]);
      } catch (e) { stopTone(); if (e.message !== 'abbruch') throw e; }
    }
    function finish(sw){
      const sec = Math.round((Date.now() - t0) / 1000);
      const thr = (ear, f) => { const l = meas.filter(m => m.ear === ear && m.freq === f); return l.length ? PT.mean(l.map(m => m.db)) : null; };
      // korrigierte Schwelle (größer = schlechter hören): Pegel minus typische Frequenzabhängigkeit
      const hl = {}; [-1, 1].forEach(ear => { hl[ear] = {}; FREQS.forEach(f => { hl[ear][f] = thr(ear, f) - OFF[f]; }); });
      const best = Math.min(...[-1, 1].flatMap(e => FREQS.map(f => hl[e][f])));
      const rel = e => Object.fromEntries(FREQS.map(f => [f, Math.round(hl[e][f] - best)]));
      const L = rel(-1), Rr = rel(1);
      const asym = PT.mean([500, 1000, 2000, 4000].map(f => Math.abs(L[f] - Rr[f])));
      const asym8 = Math.abs(L[8000] - Rr[8000]);
      const worse = PT.mean([500, 1000, 2000, 4000].map(f => L[f] - Rr[f])) > 0 ? 'linken' : 'rechten';
      const hf = e => PT.mean([e[4000], e[8000]]) - PT.mean([e[500], e[1000]]);
      const hfMax = Math.max(hf(L), hf(Rr));
      const retest = [-1, 1].map(ear => { const l = meas.filter(m => m.ear === ear && m.freq === 1000); return l.length === 2 ? Math.abs(l[0].db - l[1].db) : 0; });
      const retMax = Math.max(...retest);
      const upper = Math.round(Math.max(sw[0].f, sw[1].f) / 100) * 100;
      const sofort = meas.filter(m => m.sofort).length, boden = meas.filter(m => m.boden).length, seitenOK = sides.every(s => s.ok);
      const u = PT.clamp((upper - SWEEP_F0) / (17000 - SWEEP_F0), 0, 1) * 60, s = PT.clamp(1 - (asym - 5) / 15, 0, 1) * 25, h = PT.clamp(1 - (hfMax - 10) / 25, 0, 1) * 15;
      const idx = Math.round(u + s + h);
      let head, text;
      if (asym >= 15) { head = 'Deutlicher Unterschied zwischen den Ohren'; text = `Dein ${worse} Ohr brauchte im Mittel rund ${Math.round(asym)} dB mehr Lautstärke. Sitzen die Kopfhörer gut, ist das ein Grund, das Gehör beim HNO-Arzt oder Hörakustiker prüfen zu lassen.`; }
      else if (hfMax >= 25) { head = 'Hohe Töne hörst du schwächer'; text = 'Bei 4000 und 8000 Hertz brauchtest du deutlich mehr Lautstärke als bei tiefen Tönen. Das kann am Kopfhörer liegen, ist aber auch ein typisches Zeichen für Lärm- oder Altersschwerhörigkeit. Wiederhole den Test mit anderen Kopfhörern; bleibt es so, lass es prüfen.'; }
      else if (asym >= 10) { head = 'Leichter Seitenunterschied'; text = `Dein ${worse} Ohr war etwas weniger empfindlich. Das liegt oft am Sitz der Kopfhörer; wiederhole den Test und setze sie sorgfältig auf.`; }
      else if (upper >= 15000) { head = 'Unauffälliges, gutes Gehör'; text = 'Beide Ohren hören gleichmäßig und du hörst auch sehr hohe Töne noch. Gute Voraussetzungen – schütze dein Gehör vor Dauerlärm.'; }
      else { head = 'Unauffällige Hörkurve'; text = 'Beide Ohren hören gleichmäßig über alle Tonhöhen. Deine obere Hörgrenze liegt im Bereich, der mit zunehmendem Alter üblich ist.'; }
      const notes = [];
      if (!seitenOK) notes.push('Bei der Seitenprüfung stimmte die Zuordnung nicht. Die Werte je Ohr sind deshalb womöglich vertauscht oder vermischt.');
      if (retMax > 12) notes.push(`Die Kontrollmessung bei 1000 Hz wich um ${Math.round(retMax)} dB ab. Das Ergebnis ist daher unsicher; ein ruhigerer Raum hilft.`);
      if (sofort >= 3) notes.push(`${sofort}-mal hast du direkt zu Beginn gedrückt. Stelle die Lautstärke etwas höher ein.`);
      if (boden >= 3) notes.push(`${boden}-mal war der Ton bis zum Schluss hörbar. Stelle die Lautstärke für den nächsten Versuch etwas leiser ein.`);
      // kleinster sicher erkannter Unterschied: geometrisches Mittel der Abstände in der zweiten Hälfte
      const late = pitch.slice(Math.floor(pitch.length / 2));
      const pThr = late.length ? Math.round(Math.exp(PT.mean(late.map(x => Math.log(x.d)))) * 10) / 10 : null;
      const pOk = pitch.filter(x => x.ok).length;
      R = { idx, head, upper, asym: Math.round(asym), sec, pThr };
      $('ridx').textContent = idx; $('rhead').textContent = head; $('rtext').textContent = text;
      $('rnote').textContent = notes.join(' '); $('rnote').hidden = !notes.length;
      $('kv').innerHTML = PT.kv([['Obere Hörgrenze', khz(upper)], ['Einordnung', ageHint(upper).replace(/^typisch /, '').replace(/ – .*/, '')], ['Seitenunterschied', `${Math.round(asym)} dB`], ['Hohe Töne gegenüber tiefen', hfMax >= 3 ? `${Math.round(hfMax)} dB schwächer` : 'gleich gut']]);
      $('chart').innerHTML = chart(L, Rr);
      $('pitch').innerHTML = PT.kv([['kleinster erkannter Unterschied', pThr == null ? '–' : PT.num(pThr, 1) + ' %'], ['richtig beantwortet', `${pOk} von ${pitch.length}`]]) +
        PT.bars([{ name: 'Tonhöhengehör', wert: pThr == null ? 0 : PT.clamp((Math.log(8) - Math.log(pThr)) / (Math.log(8) - Math.log(0.3)) * 100, 0, 100), text: pitchHint(pThr) }]) +
        '<p class="hint">Ungeübte Erwachsene hören meist Unterschiede ab 1 bis 3 %, geübte Musiker oft schon unter 0,5 %. Ein Halbton entspricht etwa 6 %. Übung, ein ruhiger Raum und gute Kopfhörer verbessern den Wert. Dieser Teil fließt nicht in den Hörwert ein.</p>';
      const EK = { '-1': 'Links', '1': 'Rechts' };
      const rows = meas.map(m => [EK[m.ear], PT.num(m.freq) + ' Hz' + (m.wiederholung ? ' (Kontrolle)' : ''), PT.num(m.db, 1) + ' dBFS', PT.num(m.sek, 1) + ' s', m.boden ? 'bis zum Ende hörbar' : m.sofort ? 'sofort gedrückt' : '']);
      sw.forEach((x, k) => rows.push(['Beide', 'Hörgrenze ' + (k + 1), khz(Math.round(x.f / 100) * 100), PT.num(x.sek, 1) + ' s', x.sofort ? 'sofort gedrückt' : '']));
      pitch.forEach((x, k) => rows.push(['Beide', `Tonhöhe ${k + 1} (${PT.num(x.base)} Hz)`, `${PT.num(x.d, 1)} % ${x.up ? 'höher' : 'tiefer'}`, x.sek != null ? PT.num(x.sek, 1) + ' s' : '–', x.ok ? 'richtig' : 'falsch']));
      $('rows').innerHTML = PT.table(['Ohr', 'Ton', 'Schwelle', 'Zeit', 'Hinweis'], rows, ['', '', 'n', 'n', '']) + '<p class="hint" style="margin-top:10px">dBFS: Pegel relativ zur höchsten Lautstärke des Geräts. Je kleiner (negativer) die Zahl, desto leiser war der Ton noch hörbar.</p>';
      const saved = ctx.saveResult({ ansicht: $('result'), score: idx, headline: head, parts: [['Hörgrenze', khz(upper)], ['Seitenunterschied', `${Math.round(asym)} dB`], ['Tonhöhe', pThr == null ? '–' : PT.num(pThr, 1) + ' %']],
        details: { dauerSek: sec, hoergrenzeHz: upper, seitenunterschiedDb: Math.round(asym), seitenunterschied8kDb: Math.round(asym8), hochtonDb: Math.round(hfMax), links: L, rechts: Rr, seitenOK, kontrolleDb: Math.round(retMax), tonhoeheProzent: pThr, tonhoeheRichtig: pOk,
          kennwerte: [['Obere Hörgrenze', khz(upper)], ['Seitenunterschied (0,5–4 kHz)', `${Math.round(asym)} dB`], ['Hohe vs. tiefe Töne', `${Math.round(hfMax)} dB`], ['Kontrollmessung 1 kHz', `±${Math.round(retMax)} dB`], ['Seitenprüfung', seitenOK ? 'richtig' : 'falsch'], ['Einordnung', ageHint(upper)], ['Tonhöhenunterschied', pThr == null ? '–' : PT.num(pThr, 1) + ' % (' + pitchHint(pThr) + ')']],
          balken: FREQS.slice().sort((a, b) => a - b).flatMap(f => [{ name: `Links ${PT.num(f)} Hz`, wert: Math.round(100 - L[f] / 60 * 100), text: `${L[f]} dB unter Bestwert` }, { name: `Rechts ${PT.num(f)} Hz`, wert: Math.round(100 - Rr[f] / 60 * 100), text: `${Rr[f]} dB unter Bestwert` }]),
          tabelle: { kopf: ['Ohr', 'Ton', 'Schwelle', 'Zeit', 'Hinweis'], zeilen: rows } } });
      $('saved').textContent = PT.savedText(saved); $('saved').hidden = !PT.savedText(saved);
      V.show('result');
    }

    $('btns').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b && wake) wake(b.dataset.v); });
    document.addEventListener('keydown', e => {
      if (V.current !== 'run' || !ctx.isActive() || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === ' ' && wake && $('btns').querySelector('[data-v="gone"]')) { e.preventDefault(); wake('gone'); }
    });
    const cancel = msg => { run++; stopTone(); if (wake) wake('x'); V.show('intro'); if (msg) ctx.toast(msg, { id: 'hr-cancel', timeout: 3000 }); };
    document.addEventListener('visibilitychange', () => { if (document.hidden && V.current === 'run') cancel('Hörtest abgebrochen, weil die Seite in den Hintergrund ging.'); });
    panel.addEventListener('click', e => {
      const b = e.target.closest('[data-pt]'); if (!b) return;
      const a = b.dataset.pt;
      if (a === 'go' || a === 'again') start();
      else if (a === 'cancel') ctx.abbrechen(b, () => cancel());
      else if (a === 'copy' && R) PT.copy(ctx, `Hörtest: Hörwert ${R.idx}/100 · obere Hörgrenze ${khz(R.upper)} · Seitenunterschied ${R.asym} dB · Tonhöhen ab ${R.pThr == null ? '–' : PT.num(R.pThr, 1) + ' %'} · ${R.head}`);
    });
    this._v = V; this._cancel = () => { if (V.current === 'run') cancel('Hörtest abgebrochen.'); };
    V.show('intro');
  },
  show(){ if (this._v) this._v.resume(); },
  hide(){ if (this._cancel) this._cancel(); }
});
})();
