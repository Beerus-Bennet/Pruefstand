/* ============================================================
   Prüfstand – Gedächtnistest
   ------------------------------------------------------------
   1. Wörter einprägen: 12 Wörter, 30 Sekunden (wird erst am Ende abgefragt).
   2. Zahlenspanne: Ziffern erscheinen nacheinander und werden in derselben Reihenfolge eingegeben.
   3. Zahlen rückwärts: wie Teil 2, aber in umgekehrter Reihenfolge eingeben (Arbeitsgedächtnis).
   4. Blockspanne: Felder in einem 4×4-Raster leuchten nacheinander auf und werden nachgetippt.
   5. Wiedererkennen: aus 24 Wörtern die 12 gelernten auswählen.
   Spannen: Start bei 3 (rückwärts bei 2), je Länge zwei Versuche. Ein richtiger Versuch → nächste Länge,
   zwei Fehler → Teil endet. Spanne = längste richtig wiedergegebene Folge.
   ============================================================ */
(() => {
// Wortpaare aus denselben Themen, damit gelernte und neue Wörter gleich vertraut wirken
const WORTE = [
  'Anker', 'Birne', 'Brücke', 'Dackel', 'Eimer', 'Feder', 'Gabel', 'Geige', 'Hafen', 'Hammer', 'Insel', 'Jacke', 'Kerze', 'Kiste', 'Kompass',
  'Krone', 'Laterne', 'Leiter', 'Löwe', 'Mantel', 'Mühle', 'Nadel', 'Orgel', 'Palme', 'Pinsel', 'Quelle', 'Rakete', 'Sattel', 'Schal', 'Spiegel',
  'Stiefel', 'Tasse', 'Teppich', 'Tunnel', 'Uhr', 'Vase', 'Wolke', 'Zange', 'Zelt', 'Ziege', 'Apfel', 'Besen', 'Dose', 'Fenster', 'Glocke', 'Helm',
  'Igel', 'Koffer', 'Ballon', 'Brille', 'Dampfer', 'Drachen', 'Eule', 'Fackel', 'Flöte', 'Garten', 'Gürtel', 'Hase', 'Hütte', 'Kamel', 'Kanne',
  'Kissen', 'Korb', 'Leuchtturm', 'Muschel', 'Nest', 'Paddel', 'Pfeife', 'Pilz', 'Pinguin', 'Rabe', 'Regal', 'Ring', 'Rose', 'Säge', 'Schaukel',
  'Schlitten', 'Schloss', 'Schraube', 'Seil', 'Sessel', 'Socke', 'Sonne', 'Stempel', 'Tanne', 'Teller', 'Trommel', 'Turm', 'Waage', 'Wagen',
  'Würfel', 'Zitrone', 'Adler', 'Ameise', 'Bagger', 'Banane', 'Becher', 'Bett', 'Bleistift', 'Blume', 'Boot', 'Brief', 'Brunnen', 'Bürste', 'Dach',
  'Daumen', 'Decke', 'Delfin', 'Eichel', 'Elefant', 'Ente', 'Erdbeere', 'Fahne', 'Fass', 'Fisch', 'Flasche', 'Frosch', 'Fuchs', 'Gans', 'Gitarre',
  'Gurke', 'Handschuh', 'Harfe', 'Hecke', 'Heft', 'Herd', 'Hirsch', 'Honig', 'Hose', 'Hummer', 'Hund', 'Hut', 'Kaktus', 'Kamm', 'Kanu',
  'Karotte', 'Katze', 'Kessel', 'Kette', 'Kirsche', 'Knopf', 'Kran', 'Krug', 'Kuchen', 'Lampe', 'Lineal', 'Löffel', 'Mauer', 'Maus',
  'Messer', 'Mond', 'Motorrad', 'Mütze', 'Nuss', 'Ofen', 'Pfanne', 'Pferd', 'Pflaume', 'Pinzette', 'Pyramide', 'Rad', 'Radio', 'Robbe', 'Rucksack',
  'Sack', 'Schaf', 'Schere', 'Schild', 'Schirm', 'Schlüssel', 'Schnecke', 'Schrank', 'Schwamm', 'Segel', 'Sofa', 'Spinne', 'Stern', 'Stuhl', 'Tafel',
  'Tiger', 'Tisch', 'Tomate', 'Traktor', 'Traube', 'Treppe', 'Tulpe', 'Vogel', 'Wal', 'Wecker', 'Wiege', 'Zebra', 'Ziegel', 'Zug', 'Zwiebel'];
const LERN_SEK = 30, N_WORT = 12, START = 3, START_R = 2, MAX_Z = 12, MAX_R = 10, MAX_B = 10, GRID = 16, TEILE = 5;
function band(v){
  if (v >= 85) return ['Hervorragendes Gedächtnis', 'Lange Folgen und fast alle Wörter: Dein Arbeits- und Wiedererkennungsgedächtnis arbeitet auf sehr hohem Niveau.'];
  if (v >= 65) return ['Gutes Gedächtnis', 'Du hast dir deutlich mehr gemerkt als die meisten. Besonders die Spannen zeigen ein starkes Arbeitsgedächtnis.'];
  if (v >= 40) return ['Durchschnittliches Gedächtnis', 'Deine Werte liegen im typischen Bereich Erwachsener. Die meisten Menschen können sich etwa sieben Ziffern merken.'];
  return ['Ausbaufähig', 'Heute blieb weniger hängen. Konzentration, Müdigkeit und Ablenkung wirken sich stark auf Gedächtnistests aus – ein zweiter Versuch lohnt sich.'];
}

TestHub.define('gedaechtnis', {
  mount(panel, ctx){
    panel.innerHTML = `
<div class="pt-intro" id="gd-intro">${PT.intro({
  titel: ctx.meta.titel,
  sub: 'Wie viel kannst du dir merken? Der Test prüft dein Kurzzeitgedächtnis für Zahlen und Orte, dein Arbeitsgedächtnis beim Rückwärts-Wiedergeben und, ob du gelernte Wörter später wiedererkennst.',
  facts: [['5', 'Teile'], ['8 Min.', 'Dauer'], ['4', 'Gedächtnisleistungen']],
  steps: [['Wörter einprägen', `${N_WORT} Wörter, ${LERN_SEK} Sekunden Zeit. Abgefragt wird erst am Ende.`], ['Zahlenspanne', 'Ziffern erscheinen nacheinander. Gib sie danach in derselben Reihenfolge ein.'], ['Zahlen rückwärts', 'Wieder erscheinen Ziffern – gib sie diesmal von hinten nach vorn ein.'],
    ['Blockspanne', 'Felder leuchten nacheinander auf. Tippe sie danach in derselben Reihenfolge an.'], ['Wiedererkennen', 'Wähle aus 24 Wörtern die 12 gelernten aus.']],
  prep: ['Ungestört sein – eine Unterbrechung kostet viele Punkte', 'Keine Notizen und keine Bildschirmfotos', 'Die Folgen werden länger, bis zwei Versuche derselben Länge misslingen'],
  wie: ['Zahlen- und Blockspanne messen das Arbeitsgedächtnis: wie viele Elemente du kurz behalten und in der richtigen Reihenfolge wiedergeben kannst. Erwachsene schaffen bei Ziffern meist 6 bis 8, rückwärts 4 bis 6 und bei Orten im Raster 5 bis 7. Rückwärts ist schwerer, weil du die Folge im Kopf umordnen musst.',
    'Das Wiedererkennen der Wörter prüft, was nach einigen Minuten noch im Gedächtnis ist. Fälschlich gewählte neue Wörter werden von den Treffern abgezogen, damit Raten nichts bringt.',
    'Aus den vier Messwerten entsteht ein Gedächtniswert von 0 bis 100.'],
  fuss: 'Selbsttest zur Unterhaltung, keine neuropsychologische Diagnostik.'
})}</div>
<div id="gd-run" hidden>
  <div class="pt-top"><span id="gd-count"></span><button type="button" class="linkbtn" data-pt="cancel">Abbrechen</button></div>
  <div class="pt-progress"><i id="gd-bar"></i></div>
  <p class="pt-phase" id="gd-phase"></p>
  <p class="pt-q" id="gd-task"></p>
  <div id="gd-words" class="gd-words" hidden></div>
  <div id="gd-digit" class="gd-digit" hidden aria-live="assertive"></div>
  <div id="gd-entry" hidden><div class="pt-entry"><label>Deine Eingabe</label><output id="gd-out">–</output></div>${PT.pad('gd-pad', 'Fertig')}</div>
  <div id="gd-grid" class="gd-grid" hidden>${Array.from({ length: GRID }, (_, k) => `<button type="button" data-b="${k}" aria-label="Feld ${k + 1}"></button>`).join('')}</div>
  <div id="gd-pick" class="gd-pick" hidden></div>
  <div class="btn-row" id="gd-act" hidden><button type="button" class="btn" id="gd-actbtn"></button></div>
  <p class="pt-msg" id="gd-msg"></p>
</div>
<div class="pt-result" id="gd-result" hidden>
  <div class="card pt-score">
    <div class="pt-idx"><span id="gd-ridx">0</span><small>von 100</small></div><p class="pt-idx-l">Dein Gedächtniswert</p>
    <p class="pt-head" id="gd-rhead"></p><p class="pt-text" id="gd-rtext"></p>
  </div>
  <div id="gd-kv"></div>
  <div class="card"><p class="card-title">Deine Gedächtnisleistungen</p><div id="gd-bars"></div><p class="hint">Balken im Vergleich zu typischen Werten Erwachsener: Mitte entspricht etwa dem Durchschnitt.</p></div>
  <div class="btn-row"><button type="button" class="btn" data-pt="again">Nochmal testen</button><button type="button" class="btn secondary" data-pt="copy">Ergebnis kopieren</button></div>
  <p class="hint" id="gd-saved"></p>
  <details class="info" style="margin-top:14px"><summary>Alle Folgen und Wörter ansehen</summary><div id="gd-rows"></div></details>
</div>`;
    const $ = id => panel.querySelector('#gd-' + id);
    const V = PT.views(panel, ctx, { intro: $('intro'), run: $('run'), result: $('result') });
    const blocks = [...panel.querySelectorAll('[data-b]')];
    let run = 0, t0 = 0, R = null, log = [], words = [], pickSet = new Set(), entry = '', want = null, tapSeq = [], mode = '', onAct = null, resolveInput = null;
    const alive = my => my === run && V.current === 'run';
    const sleep = async (ms, my) => { await PT.wait(ms); if (!alive(my)) throw new Error('abbruch'); };
    function only(...ids){ ['words', 'digit', 'entry', 'grid', 'pick', 'act'].forEach(k => { $(k).hidden = !ids.includes(k); }); }
    function head(step, phase, task){ $('count').textContent = `Teil ${step} von ${TEILE}`; $('bar').style.width = ((step - 1) / TEILE * 100) + '%'; $('phase').textContent = phase; $('task').textContent = task; $('msg').textContent = ''; }
    function action(label, fn){ $('actbtn').textContent = label; onAct = fn; }
    const waitAct = (label, my) => new Promise((res, rej) => { action(label, () => { onAct = null; alive(my) ? res() : rej(new Error('abbruch')); }); });

    // ---- Teil 1: Wörter einprägen
    async function learn(my){
      head(1, `Teil 1 von ${TEILE} · Wörter einprägen`, `Präge dir diese ${N_WORT} Wörter ein. Abgefragt wird erst am Ende.`);
      only('words', 'act');
      $('words').innerHTML = words.map(w => `<span>${PT.esc(w)}</span>`).join('');
      const end = Date.now() + LERN_SEK * 1000; let skip = false;
      action('', () => { skip = true; });
      for (;;) {
        const left = Math.ceil((end - Date.now()) / 1000);
        if (skip || left <= 0) break;
        const locked = left > LERN_SEK - 10;     // die ersten 10 Sekunden nicht überspringbar
        $('actbtn').disabled = locked; $('actbtn').textContent = locked ? `Noch ${left} s` : `Fertig (noch ${left} s)`;
        await sleep(200, my);
      }
      if (!alive(my)) throw new Error('abbruch');
      onAct = null; $('actbtn').disabled = false;
    }
    // ---- Spannen (Ziffern oder Felder)
    async function span(kind, my){
      const rev = kind === 'r', isZ = kind === 'z' || rev, max = rev ? MAX_R : isZ ? MAX_Z : MAX_B;
      const step = kind === 'z' ? 2 : rev ? 3 : 4, name = kind === 'z' ? 'Zahlenspanne' : rev ? 'Zahlen rückwärts' : 'Blockspanne';
      head(step, `Teil ${step} von ${TEILE} · ${name}`, kind === 'z' ? 'Merke dir die Ziffern in ihrer Reihenfolge.' : rev ? 'Merke dir die Ziffern und gib sie danach rückwärts ein – die letzte zuerst.' : 'Merke dir, in welcher Reihenfolge die Felder aufleuchten.');
      only(isZ ? 'digit' : 'grid', 'act'); $('digit').textContent = '';
      blocks.forEach(b => { b.className = ''; b.disabled = true; });
      await waitAct('Bereit', my);
      let len = rev ? START_R : START, best = 0, fails = 0, tries = 0;
      while (len <= max) {
        tries++;
        let seq;
        if (isZ) { seq = []; while (seq.length < len) { const d = Math.floor(Math.random() * 10); if (d !== seq[seq.length - 1]) seq.push(d); } }
        else seq = PT.shuffle([...Array(GRID).keys()]).slice(0, len);
        $('task').textContent = `Folge mit ${len} ${isZ ? 'Ziffern' : 'Feldern'} · Versuch ${fails + 1}`;
        only(isZ ? 'digit' : 'grid'); $('msg').textContent = 'Gut aufpassen …';
        await sleep(700, my);
        for (const x of seq) {
          if (isZ) { $('digit').textContent = x; await sleep(800, my); $('digit').textContent = ''; await sleep(220, my); }
          else { blocks[x].classList.add('lit'); await sleep(650, my); blocks[x].classList.remove('lit'); await sleep(250, my); }
        }
        const t = performance.now();
        $('msg').textContent = rev ? 'Jetzt rückwärts eingeben – die letzte Ziffer zuerst.' : isZ ? 'Jetzt eingeben.' : 'Jetzt antippen.';
        const got = await new Promise(res => {
          resolveInput = res; want = len;
          if (isZ) { entry = ''; updEntry(); only('entry'); mode = 'z'; }
          else { tapSeq = []; blocks.forEach(b => { b.disabled = false; }); mode = 'b'; }
        });
        resolveInput = null; mode = '';
        if (!alive(my)) throw new Error('abbruch');
        blocks.forEach(b => { b.disabled = true; });
        const soll = rev ? seq.slice().reverse() : seq;
        const ok = got.length === soll.length && got.every((v, k) => v === soll[k]);
        log.push({ teil: name, len, folge: isZ ? seq.join('') : seq.map(v => v + 1).join('-'), eingabe: isZ ? got.join('') : got.map(v => v + 1).join('-'), ok, sek: Math.round((performance.now() - t) / 100) / 10 });
        only(isZ ? 'digit' : 'grid');
        $('msg').textContent = ok ? 'Richtig!' : 'Leider nicht ganz.';
        if (!isZ) { blocks.forEach(b => b.classList.remove('tap')); seq.forEach((x, k) => { blocks[x].classList.add(ok ? 'right' : 'show'); blocks[x].dataset.n = k + 1; }); }
        await sleep(ok ? 800 : 1500, my);
        blocks.forEach(b => { b.className = ''; delete b.dataset.n; });
        if (ok) { best = len; len++; fails = 0; } else if (++fails >= 2) break;
      }
      return { best, tries };
    }
    function updEntry(){ $('out').textContent = entry ? entry.split('').join(' ') : '–'; panel.querySelector('#gd-pad .pt-ok').disabled = !entry; }
    // ---- Teil 4: Wiedererkennen
    async function recog(my){
      head(5, `Teil 5 von ${TEILE} · Wiedererkennen`, `Welche Wörter waren am Anfang dabei? Wähle genau die, an die du dich erinnerst (${N_WORT} sind richtig).`);
      const neu = PT.shuffle(WORTE.filter(w => !words.includes(w))).slice(0, N_WORT);
      const list = PT.shuffle([...words, ...neu]); pickSet = new Set();
      $('pick').innerHTML = list.map(w => `<button type="button" data-w="${PT.esc(w)}" aria-pressed="false">${PT.esc(w)}</button>`).join('');
      only('pick', 'act'); updPick();
      const t = performance.now();
      await waitAct('Auswahl abschließen', my);
      const hits = [...pickSet].filter(w => words.includes(w)).length, fa = pickSet.size - hits;
      return { hits, fa, sek: Math.round((performance.now() - t) / 1000), list, neu };
    }
    function updPick(){ $('msg').textContent = `${pickSet.size} ausgewählt`; }

    async function start(){
      const my = ++run; t0 = Date.now(); log = []; words = PT.shuffle(WORTE).slice(0, N_WORT);
      V.show('run');
      try {
        await learn(my);
        const z = await span('z', my);
        const r = await span('r', my);
        const b = await span('b', my);
        const w = await recog(my);
        finish(z, r, b, w);
      } catch (e) { if (e.message !== 'abbruch') throw e; }
    }
    function finish(z, rv, b, w){
      const sec = Math.round((Date.now() - t0) / 1000);
      // Normierung grob an typischen Erwachsenenwerten: Ziffern Ø ≈ 6,5, Raster Ø ≈ 5,5, Wörter Ø ≈ 8 von 12 netto
      const sZ = PT.clamp((z.best - 3) / (10 - 3) * 100, 0, 100), sR = PT.clamp((rv.best - 2) / (8 - 2) * 100, 0, 100), sB = PT.clamp((b.best - 2) / (9 - 2) * 100, 0, 100), net = Math.max(0, w.hits - w.fa), sW = net / N_WORT * 100;
      const idx = Math.round((sZ + sR + sB + sW) / 4);
      const [head, text] = band(idx);
      R = { idx, z: z.best, r: rv.best, b: b.best, hits: w.hits, fa: w.fa, head, sec };
      $('ridx').textContent = idx; $('rhead').textContent = head; $('rtext').textContent = text;
      $('kv').innerHTML = PT.kv([['Zahlenspanne', `${z.best} Ziffern`], ['Zahlen rückwärts', `${rv.best} Ziffern`], ['Blockspanne', `${b.best} Felder`], ['Wörter erkannt', `${w.hits} von ${N_WORT}`], ['Falsch gewählt', String(w.fa)], ['Benötigte Zeit', PT.dur(sec)]]);
      const balken = [{ name: 'Zahlen (verbal)', wert: sZ, text: `${z.best} Ziffern` }, { name: 'Zahlen rückwärts (Arbeitsgedächtnis)', wert: sR, text: `${rv.best} Ziffern` }, { name: 'Orte (räumlich)', wert: sB, text: `${b.best} Felder` }, { name: 'Wörter wiedererkennen', wert: sW, text: `${w.hits} Treffer, ${w.fa} falsch` }];
      $('bars').innerHTML = PT.bars(balken);
      const ok = v => ({ html: v ? '<span class="ok">✓</span>' : '<span class="no">✗</span>' });
      $('rows').innerHTML = PT.table(['Teil', 'Länge', 'Folge', 'Deine Eingabe', ''], log.map(l => [l.teil, l.len, l.folge, l.eingabe || '–', ok(l.ok)]), ['', 'n', '', '', '']) +
        `<p class="hint" style="margin-top:12px">Gelernte Wörter: ${PT.esc(words.join(', '))}</p><p class="hint">Deine Auswahl: ${PT.esc([...pickSet].join(', ') || 'keine')}</p>`;
      const saved = ctx.saveResult({ ansicht: $('result'), score: idx, headline: head, parts: [['Ziffern', String(z.best)], ['Rückwärts', String(rv.best)], ['Felder', String(b.best)], ['Wörter', `${w.hits}/${N_WORT}`]],
        details: { dauerSek: sec, zahlenspanne: z.best, rueckwaerts: rv.best, blockspanne: b.best, woerterTreffer: w.hits, woerterFalsch: w.fa,
          kennwerte: [['Zahlenspanne', `${z.best} Ziffern`], ['Zahlen rückwärts', `${rv.best} Ziffern`], ['Blockspanne', `${b.best} Felder`], ['Wörter erkannt', `${w.hits}/${N_WORT}`], ['Falsch gewählt', String(w.fa)], ['Zeit Wiedererkennen', w.sek + ' s']],
          balken: balken.map(x => Object.assign({}, x, { wert: Math.round(x.wert) })),
          tabelle: { kopf: ['Teil', 'Länge', 'Folge', 'Eingabe', 'Ergebnis', 'Zeit'], zeilen: [...log.map(l => [l.teil, l.len, l.folge, l.eingabe || '–', l.ok ? '✓' : '✗', String(l.sek).replace('.', ',') + ' s']),
            ['Wörter', N_WORT, words.join(', '), [...pickSet].join(', ') || '–', `${w.hits} Treffer, ${w.fa} falsch`, w.sek + ' s']] } } });
      $('saved').textContent = PT.savedText(saved); $('saved').hidden = !PT.savedText(saved);
      V.show('result');
    }

    $('pad').addEventListener('click', e => {
      const bt = e.target.closest('button'); if (!bt || mode !== 'z') return;
      const k = bt.dataset.k;
      if (k === 'del') entry = entry.slice(0, -1);
      else if (k === 'ok') { if (entry && resolveInput) resolveInput(entry.split('').map(Number)); return; }
      else if (entry.length < want + 2) entry += k;
      updEntry();
    });
    $('grid').addEventListener('click', e => {
      const bt = e.target.closest('[data-b]'); if (!bt || mode !== 'b' || bt.disabled) return;
      const k = +bt.dataset.b; tapSeq.push(k);
      bt.classList.remove('tap'); void bt.offsetWidth; bt.classList.add('tap');
      if (tapSeq.length >= want && resolveInput) { mode = ''; setTimeout(() => resolveInput && resolveInput(tapSeq.slice()), 250); }
    });
    $('pick').addEventListener('click', e => {
      const bt = e.target.closest('[data-w]'); if (!bt) return;
      const w = bt.dataset.w; if (pickSet.has(w)) pickSet.delete(w); else pickSet.add(w);
      bt.classList.toggle('on', pickSet.has(w)); bt.setAttribute('aria-pressed', pickSet.has(w)); updPick();
    });
    $('actbtn').addEventListener('click', () => { if (onAct) onAct(); });
    document.addEventListener('keydown', e => {
      if (V.current !== 'run' || !ctx.isActive() || mode !== 'z' || e.metaKey || e.ctrlKey || e.altKey) return;
      if (/^[0-9]$/.test(e.key)) { if (entry.length < want + 2) entry += e.key; updEntry(); e.preventDefault(); }
      else if (e.key === 'Backspace') { entry = entry.slice(0, -1); updEntry(); e.preventDefault(); }
      else if (e.key === 'Enter') { if (entry && resolveInput) resolveInput(entry.split('').map(Number)); e.preventDefault(); }
    });
    panel.addEventListener('click', e => {
      const bt = e.target.closest('[data-pt]'); if (!bt) return;
      const a = bt.dataset.pt;
      if (a === 'go' || a === 'again') start();
      else if (a === 'cancel') { run++; if (resolveInput) resolveInput([]); if (onAct) onAct(); mode = ''; V.show('intro'); ctx.toast('Test abgebrochen.', { id: 'gd-cancel', timeout: 2500 }); }
      else if (a === 'copy' && R) PT.copy(ctx, `Gedächtnistest: ${R.idx}/100 · Zahlenspanne ${R.z} · rückwärts ${R.r} · Blockspanne ${R.b} · ${R.hits}/${N_WORT} Wörter erkannt · ${R.head}`);
    });
    this._v = V;
    V.show('intro');
  },
  show(){ if (this._v) this._v.resume(); }
});
})();
